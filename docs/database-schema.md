# طراحی Schema دیتابیس

## انتخاب دیتابیس

برای این پروژه از **PostgreSQL** استفاده می‌کنیم به دلایل زیر:
- ACID compliance برای داده‌های مهم
- پشتیبانی از JSON fields برای flexibility
- Performance بالا برای queries پیچیده
- پشتیبانی از Relations و Foreign Keys
- Mature ecosystem و tooling

## Schema Design

### 1. Users Table

```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255),
  role VARCHAR(50) DEFAULT 'user', -- 'user', 'admin'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_users_email ON users(email);
```

### 2. Projects Table

```sql
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  base_url VARCHAR(2048) NOT NULL,
  status VARCHAR(50) DEFAULT 'active', -- 'active', 'archived', 'deleted'
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_projects_user_id ON projects(user_id);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_projects_created_at ON projects(created_at);
```

### 3. Selector Rules Table

```sql
CREATE TABLE selector_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  field_name VARCHAR(255) NOT NULL,
  selector TEXT NOT NULL, -- CSS selector or XPath
  selector_type VARCHAR(20) DEFAULT 'css', -- 'css', 'xpath'
  is_repeating BOOLEAN DEFAULT FALSE,
  is_detail_page BOOLEAN DEFAULT FALSE,
  parent_selector TEXT, -- برای repeated items
  data_type VARCHAR(50) DEFAULT 'text', -- 'text', 'image', 'link', 'attribute'
  attribute_name VARCHAR(255), -- برای data_type='attribute'
  extraction_method VARCHAR(50) DEFAULT 'text', -- 'text', 'html', 'outerHTML'
  order_index INTEGER DEFAULT 0, -- ترتیب نمایش در UI
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_selector_rules_project_id ON selector_rules(project_id);
CREATE INDEX idx_selector_rules_order ON selector_rules(project_id, order_index);
```

### 4. Pagination Rules Table

```sql
CREATE TABLE pagination_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  type VARCHAR(50) NOT NULL, -- 'next-button', 'page-number', 'infinite-scroll'
  selector TEXT NOT NULL, -- selector برای next button یا page numbers
  max_pages INTEGER, -- محدودیت تعداد صفحات
  current_page INTEGER DEFAULT 1,
  page_parameter VARCHAR(255), -- برای page-number type (مثلاً 'page' یا 'p')
  delay_ms INTEGER DEFAULT 1000, -- delay بین صفحات (میلی‌ثانیه)
  wait_selector TEXT, -- selector برای انتظار لود شدن
  scroll_delay_ms INTEGER DEFAULT 2000, -- برای infinite-scroll
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(project_id) -- هر project فقط یک pagination rule می‌تواند داشته باشد
);

CREATE INDEX idx_pagination_rules_project_id ON pagination_rules(project_id);
```

### 5. Detail Rules Table

```sql
CREATE TABLE detail_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  link_selector TEXT NOT NULL, -- selector برای لینک‌های detail page
  fields JSONB NOT NULL, -- array of selectors برای fields در detail page
  merge_strategy VARCHAR(50) DEFAULT 'merge', -- 'merge', 'replace', 'append'
  wait_conditions JSONB, -- conditions برای انتظار لود شدن
  concurrency INTEGER DEFAULT 1, -- تعداد همزمان detail pages
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE(project_id) -- هر project فقط یک detail rule می‌تواند داشته باشد
);

CREATE INDEX idx_detail_rules_project_id ON detail_rules(project_id);
```

**fields JSONB Structure:**
```json
[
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
  }
]
```

**wait_conditions JSONB Structure:**
```json
{
  "type": "selector", // 'selector', 'network-idle', 'timeout'
  "selector": ".product-details",
  "timeout": 5000
}
```

### 6. Crawl Jobs Table

```sql
CREATE TABLE crawl_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id UUID NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(50) DEFAULT 'pending', -- 'pending', 'processing', 'completed', 'failed', 'cancelled'
  started_at TIMESTAMP,
  completed_at TIMESTAMP,
  total_pages INTEGER DEFAULT 0,
  crawled_pages INTEGER DEFAULT 0,
  error_log JSONB, -- array of error messages
  options JSONB, -- crawl options (delay, retry, concurrency, etc.)
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_crawl_jobs_project_id ON crawl_jobs(project_id);
CREATE INDEX idx_crawl_jobs_user_id ON crawl_jobs(user_id);
CREATE INDEX idx_crawl_jobs_status ON crawl_jobs(status);
CREATE INDEX idx_crawl_jobs_created_at ON crawl_jobs(created_at);
```

**options JSONB Structure:**
```json
{
  "delay": {
    "min": 1000,
    "max": 5000
  },
  "retry": {
    "maxAttempts": 3,
    "backoff": "exponential"
  },
  "concurrency": 1,
  "timeout": 30000,
  "userAgent": "custom",
  "proxy": null
}
```

**error_log JSONB Structure:**
```json
[
  {
    "page": "https://example.com/page1",
    "error": "Selector not found",
    "timestamp": "2024-01-01T12:00:00Z"
  }
]
```

### 7. Crawl Results Table

```sql
CREATE TABLE crawl_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  job_id UUID NOT NULL REFERENCES crawl_jobs(id) ON DELETE CASCADE,
  page_url VARCHAR(2048) NOT NULL,
  data JSONB NOT NULL, -- extracted data
  crawled_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  page_index INTEGER, -- ترتیب صفحه در crawl
  screenshot_url VARCHAR(2048), -- URL screenshot (اگر ذخیره شده)
  error_message TEXT, -- در صورت خطا
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_crawl_results_job_id ON crawl_results(job_id);
CREATE INDEX idx_crawl_results_page_url ON crawl_results(page_url);
CREATE INDEX idx_crawl_results_crawled_at ON crawl_results(crawled_at);
CREATE INDEX idx_crawl_results_job_page ON crawl_results(job_id, page_index);
```

**data JSONB Structure:**
```json
{
  "title": "Product Name",
  "price": "$99.99",
  "description": "Product description...",
  "images": ["https://example.com/image1.jpg"],
  "items": [
    {
      "name": "Item 1",
      "price": "$10"
    }
  ]
}
```

### 8. User Sessions Table (برای Authentication)

```sql
CREATE TABLE user_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  token VARCHAR(512) UNIQUE NOT NULL,
  expires_at TIMESTAMP NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  last_used_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_sessions_user_id ON user_sessions(user_id);
CREATE INDEX idx_user_sessions_token ON user_sessions(token);
CREATE INDEX idx_user_sessions_expires_at ON user_sessions(expires_at);
```

## Relationships

```
users (1) ──< (N) projects
users (1) ──< (N) crawl_jobs
projects (1) ──< (N) selector_rules
projects (1) ──< (1) pagination_rules
projects (1) ──< (1) detail_rules
projects (1) ──< (N) crawl_jobs
crawl_jobs (1) ──< (N) crawl_results
```

## Migration Strategy

1. **Initial Migration**: ایجاد تمام tables
2. **Index Optimization**: اضافه کردن indexes بر اساس query patterns
3. **Data Migration**: در صورت نیاز به تغییر schema
4. **Version Control**: استفاده از migration tools (TypeORM Migrations)

## Performance Considerations

1. **Indexes**: تمام foreign keys و fields پرجستجو index شده‌اند
2. **JSONB**: استفاده از JSONB برای fields انعطاف‌پذیر با GIN indexes
3. **Partitioning**: برای crawl_results در صورت نیاز (بر اساس تاریخ)
4. **Archiving**: حذف نتایج قدیمی بعد از مدت زمان مشخص

## Security Considerations

1. **Password Hashing**: استفاده از bcrypt یا argon2
2. **SQL Injection**: استفاده از parameterized queries
3. **Data Encryption**: encrypt کردن sensitive data در database
4. **Access Control**: Row-level security برای multi-tenant

