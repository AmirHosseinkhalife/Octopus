# طراحی ساختار JSON برای Rules

## JSON Schema Definitions

### 1. Project Configuration

```typescript
interface ProjectConfiguration {
  baseUrl: string;
  selectors: SelectorRule[];
  pagination?: PaginationRule;
  detailPages?: DetailPageRule;
  options?: CrawlOptions;
}
```

**JSON Schema:**
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["baseUrl", "selectors"],
  "properties": {
    "baseUrl": {
      "type": "string",
      "format": "uri",
      "description": "Base URL for crawling"
    },
    "selectors": {
      "type": "array",
      "items": { "$ref": "#/definitions/SelectorRule" },
      "minItems": 1
    },
    "pagination": { "$ref": "#/definitions/PaginationRule" },
    "detailPages": { "$ref": "#/definitions/DetailPageRule" },
    "options": { "$ref": "#/definitions/CrawlOptions" }
  }
}
```

### 2. Selector Rule

```typescript
interface SelectorRule {
  id?: string;
  fieldName: string;
  selector: string; // CSS selector or XPath
  selectorType?: 'css' | 'xpath'; // default: 'css'
  isRepeating?: boolean; // default: false
  isDetailPage?: boolean; // default: false
  parentSelector?: string; // برای repeated items
  dataType?: 'text' | 'image' | 'link' | 'attribute'; // default: 'text'
  attributeName?: string; // برای dataType='attribute'
  extractionMethod?: 'text' | 'html' | 'outerHTML' | 'innerHTML'; // default: 'text'
  orderIndex?: number; // default: 0
  validation?: {
    required?: boolean;
    minLength?: number;
    maxLength?: number;
    pattern?: string; // regex
  };
}
```

**JSON Schema:**
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["fieldName", "selector"],
  "properties": {
    "id": { "type": "string" },
    "fieldName": {
      "type": "string",
      "minLength": 1,
      "pattern": "^[a-zA-Z_][a-zA-Z0-9_]*$"
    },
    "selector": {
      "type": "string",
      "minLength": 1
    },
    "selectorType": {
      "type": "string",
      "enum": ["css", "xpath"],
      "default": "css"
    },
    "isRepeating": {
      "type": "boolean",
      "default": false
    },
    "isDetailPage": {
      "type": "boolean",
      "default": false
    },
    "parentSelector": { "type": "string" },
    "dataType": {
      "type": "string",
      "enum": ["text", "image", "link", "attribute"],
      "default": "text"
    },
    "attributeName": { "type": "string" },
    "extractionMethod": {
      "type": "string",
      "enum": ["text", "html", "outerHTML", "innerHTML"],
      "default": "text"
    },
    "orderIndex": {
      "type": "integer",
      "minimum": 0,
      "default": 0
    },
    "validation": {
      "type": "object",
      "properties": {
        "required": { "type": "boolean" },
        "minLength": { "type": "integer", "minimum": 0 },
        "maxLength": { "type": "integer", "minimum": 1 },
        "pattern": { "type": "string" }
      }
    }
  }
}
```

**Example:**
```json
{
  "fieldName": "productTitle",
  "selector": ".product-title",
  "selectorType": "css",
  "isRepeating": false,
  "dataType": "text",
  "extractionMethod": "text",
  "validation": {
    "required": true,
    "minLength": 3
  }
}
```

### 3. Pagination Rule

```typescript
interface PaginationRule {
  type: 'next-button' | 'page-number' | 'infinite-scroll';
  selector: string; // selector برای next button یا page numbers
  maxPages?: number; // محدودیت تعداد صفحات
  currentPage?: number; // default: 1
  pageParameter?: string; // برای page-number type (مثلاً 'page' یا 'p')
  delay?: number; // delay بین صفحات (میلی‌ثانیه) - default: 1000
  waitSelector?: string; // selector برای انتظار لود شدن
  scrollDelay?: number; // برای infinite-scroll (میلی‌ثانیه) - default: 2000
  action?: 'click' | 'wait' | 'scroll'; // action type
}
```

**JSON Schema:**
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["type", "selector"],
  "properties": {
    "type": {
      "type": "string",
      "enum": ["next-button", "page-number", "infinite-scroll"]
    },
    "selector": {
      "type": "string",
      "minLength": 1
    },
    "maxPages": {
      "type": "integer",
      "minimum": 1
    },
    "currentPage": {
      "type": "integer",
      "minimum": 1,
      "default": 1
    },
    "pageParameter": { "type": "string" },
    "delay": {
      "type": "integer",
      "minimum": 0,
      "default": 1000
    },
    "waitSelector": { "type": "string" },
    "scrollDelay": {
      "type": "integer",
      "minimum": 0,
      "default": 2000
    },
    "action": {
      "type": "string",
      "enum": ["click", "wait", "scroll"]
    }
  }
}
```

**Examples:**

Next Button:
```json
{
  "type": "next-button",
  "selector": ".pagination .next",
  "maxPages": 10,
  "delay": 2000,
  "waitSelector": ".product-list"
}
```

Page Number:
```json
{
  "type": "page-number",
  "selector": ".pagination a[href*='page=']",
  "pageParameter": "page",
  "maxPages": 50,
  "delay": 1500
}
```

Infinite Scroll:
```json
{
  "type": "infinite-scroll",
  "selector": "body",
  "maxPages": 20,
  "scrollDelay": 3000,
  "waitSelector": ".loading-indicator"
}
```

### 4. Detail Page Rule

```typescript
interface DetailPageRule {
  linkSelector: string; // selector برای لینک‌های detail page
  fields: DetailField[]; // array of selectors برای fields در detail page
  mergeStrategy?: 'merge' | 'replace' | 'append'; // default: 'merge'
  waitConditions?: WaitCondition[]; // conditions برای انتظار لود شدن
  concurrency?: number; // تعداد همزمان detail pages - default: 1
  backNavigation?: boolean; // برگشت به لیست بعد از استخراج - default: true
}

interface DetailField {
  fieldName: string;
  selector: string;
  dataType?: 'text' | 'image' | 'link' | 'attribute';
  attributeName?: string;
  isRequired?: boolean;
  extractionMethod?: 'text' | 'html' | 'outerHTML' | 'innerHTML';
}

interface WaitCondition {
  type: 'selector' | 'network-idle' | 'timeout' | 'xpath';
  selector?: string; // برای type='selector' یا 'xpath'
  timeout?: number; // برای type='timeout' (میلی‌ثانیه)
  networkIdleTime?: number; // برای type='network-idle' (میلی‌ثانیه)
}
```

**JSON Schema:**
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["linkSelector", "fields"],
  "properties": {
    "linkSelector": {
      "type": "string",
      "minLength": 1
    },
    "fields": {
      "type": "array",
      "items": { "$ref": "#/definitions/DetailField" },
      "minItems": 1
    },
    "mergeStrategy": {
      "type": "string",
      "enum": ["merge", "replace", "append"],
      "default": "merge"
    },
    "waitConditions": {
      "type": "array",
      "items": { "$ref": "#/definitions/WaitCondition" }
    },
    "concurrency": {
      "type": "integer",
      "minimum": 1,
      "default": 1
    },
    "backNavigation": {
      "type": "boolean",
      "default": true
    }
  },
  "definitions": {
    "DetailField": {
      "type": "object",
      "required": ["fieldName", "selector"],
      "properties": {
        "fieldName": { "type": "string" },
        "selector": { "type": "string" },
        "dataType": {
          "type": "string",
          "enum": ["text", "image", "link", "attribute"]
        },
        "attributeName": { "type": "string" },
        "isRequired": { "type": "boolean" },
        "extractionMethod": {
          "type": "string",
          "enum": ["text", "html", "outerHTML", "innerHTML"]
        }
      }
    },
    "WaitCondition": {
      "type": "object",
      "required": ["type"],
      "properties": {
        "type": {
          "type": "string",
          "enum": ["selector", "network-idle", "timeout", "xpath"]
        },
        "selector": { "type": "string" },
        "timeout": { "type": "integer", "minimum": 0 },
        "networkIdleTime": { "type": "integer", "minimum": 0 }
      }
    }
  }
}
```

**Example:**
```json
{
  "linkSelector": ".product-list a.product-link",
  "fields": [
    {
      "fieldName": "description",
      "selector": ".product-description",
      "dataType": "text",
      "isRequired": true
    },
    {
      "fieldName": "price",
      "selector": ".price",
      "dataType": "text",
      "isRequired": false
    },
    {
      "fieldName": "image",
      "selector": ".product-image img",
      "dataType": "image",
      "isRequired": false
    }
  ],
  "mergeStrategy": "merge",
  "waitConditions": [
    {
      "type": "selector",
      "selector": ".product-details",
      "timeout": 5000
    }
  ],
  "concurrency": 3,
  "backNavigation": true
}
```

### 5. Crawl Job Configuration

```typescript
interface CrawlJobConfiguration {
  projectId: string;
  rules: ProjectConfiguration;
  options?: CrawlOptions;
}

interface CrawlOptions {
  delay?: {
    min: number; // minimum delay in milliseconds
    max: number; // maximum delay in milliseconds
  };
  retry?: {
    maxAttempts: number; // default: 3
    backoff: 'linear' | 'exponential'; // default: 'exponential'
    baseDelay?: number; // base delay for backoff (ms) - default: 1000
  };
  concurrency?: number; // تعداد همزمان requests - default: 1
  timeout?: number; // timeout برای هر request (ms) - default: 30000
  userAgent?: string | 'random' | 'custom'; // default: 'random'
  customUserAgent?: string; // برای userAgent='custom'
  proxy?: {
    type: 'http' | 'https' | 'socks4' | 'socks5';
    host: string;
    port: number;
    username?: string;
    password?: string;
  };
  proxyRotation?: boolean; // چرخش بین proxies - default: false
  proxyList?: Array<{
    type: 'http' | 'https' | 'socks4' | 'socks5';
    host: string;
    port: number;
    username?: string;
    password?: string;
  }>;
  headers?: Record<string, string>; // custom headers
  cookies?: Array<{
    name: string;
    value: string;
    domain?: string;
    path?: string;
  }>;
  screenshot?: boolean; // capture screenshots - default: false
  screenshotFormat?: 'png' | 'jpeg'; // default: 'png'
  maxPages?: number; // override pagination maxPages
  stopOnError?: boolean; // توقف در صورت خطا - default: false
  errorThreshold?: number; // تعداد خطاهای مجاز - default: 10
}
```

**JSON Schema:**
```json
{
  "$schema": "http://json-schema.org/draft-07/schema#",
  "type": "object",
  "required": ["projectId", "rules"],
  "properties": {
    "projectId": { "type": "string" },
    "rules": { "$ref": "#/definitions/ProjectConfiguration" },
    "options": { "$ref": "#/definitions/CrawlOptions" }
  }
}
```

**Example:**
```json
{
  "projectId": "123e4567-e89b-12d3-a456-426614174000",
  "rules": {
    "baseUrl": "https://example.com/products",
    "selectors": [
      {
        "fieldName": "title",
        "selector": ".product-title",
        "dataType": "text"
      }
    ],
    "pagination": {
      "type": "next-button",
      "selector": ".next-page",
      "maxPages": 10
    }
  },
  "options": {
    "delay": {
      "min": 1000,
      "max": 3000
    },
    "retry": {
      "maxAttempts": 3,
      "backoff": "exponential",
      "baseDelay": 1000
    },
    "concurrency": 2,
    "timeout": 30000,
    "userAgent": "random",
    "screenshot": true,
    "errorThreshold": 5
  }
}
```

## Validation Rules

### Selector Rule Validation

1. **fieldName**: باید با حرف یا underscore شروع شود، فقط شامل alphanumeric و underscore
2. **selector**: نباید خالی باشد
3. **selectorType**: فقط 'css' یا 'xpath'
4. **dataType**: فقط مقادیر مجاز
5. **attributeName**: اجباری اگر dataType='attribute'
6. **parentSelector**: اجباری اگر isRepeating=true

### Pagination Rule Validation

1. **type**: فقط مقادیر مجاز
2. **selector**: نباید خالی باشد
3. **pageParameter**: اجباری اگر type='page-number'
4. **maxPages**: باید مثبت باشد
5. **delay**: باید مثبت باشد

### Detail Page Rule Validation

1. **linkSelector**: نباید خالی باشد
2. **fields**: باید حداقل یک field داشته باشد
3. **concurrency**: باید مثبت باشد
4. **waitConditions**: هر condition باید type معتبر داشته باشد

## Versioning Strategy

### Rule Format Versioning

```typescript
interface VersionedRule {
  version: string; // format: "1.0.0"
  schema: ProjectConfiguration;
  metadata?: {
    createdAt: string;
    updatedAt: string;
    author?: string;
  };
}
```

**Migration Path:**
- Version 1.0.0: Initial format
- Version 1.1.0: Added validation rules
- Version 2.0.0: Breaking changes (if needed)

**Version Compatibility:**
- سیستم باید قابلیت خواندن نسخه‌های قدیمی را داشته باشد
- در صورت نیاز به migration، باید به صورت خودکار انجام شود

