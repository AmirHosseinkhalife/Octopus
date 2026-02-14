# معماری سیستم - Dynamic Visual Web Crawler / Scraper Builder

## نمای کلی معماری

سیستم Octopus یک پلتفرم کامل برای ساخت و اجرای Web Crawler/Scraper با رابط کاربری بصری است که به کاربران امکان می‌دهد بدون نیاز به کدنویسی، قوانین استخراج داده را تعریف کنند.

## لایه‌های معماری

### 1. Frontend Layer (Presentation Layer)
- **تکنولوژی**: Next.js 14+ با React و TypeScript
- **مسئولیت‌ها**:
  - رابط کاربری بصری برای تعریف Rules
  - Preview Mode با iframe برای مشاهده صفحات
  - DOM Element Selection و Highlight
  - Rule Management UI
  - Job Management و Results Display
  - Data Export (JSON, CSV, Excel)

### 2. API Gateway Layer
- **تکنولوژی**: NestJS Controller Layer
- **مسئولیت‌ها**:
  - Route Management
  - Request Validation
  - Authentication & Authorization
  - Rate Limiting
  - CORS Configuration
  - Request/Response Transformation

### 3. Backend Services Layer
- **تکنولوژی**: NestJS Modules
- **سرویس‌ها**:
  - **Project Service**: مدیریت پروژه‌ها
  - **Rule Service**: مدیریت Selector/Pagination/Detail Rules
  - **Job Service**: مدیریت Crawl Jobs
  - **Preview Service**: Proxy و Preview صفحات
  - **Auth Service**: احراز هویت و مدیریت کاربران
  - **Export Service**: تبدیل و Export داده‌ها

### 4. Worker Services Layer
- **تکنولوژی**: NestJS Worker Process یا Separate Node.js Process
- **مسئولیت‌ها**:
  - دریافت Jobs از Queue
  - اجرای Crawler Engine
  - مدیریت Browser Instances (Playwright)
  - Progress Reporting
  - Error Handling و Retry Logic

### 5. Data Layer
- **Database**: PostgreSQL
  - ذخیره Projects, Rules, Jobs, Results
  - ACID Compliance
  - JSONB Support برای Flexibility
- **Cache**: Redis
  - Job Queue Management
  - Session Storage
  - Rate Limiting Data
  - Temporary Results Storage

## Component Diagram

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[Next.js Frontend]
        Preview[Preview Component]
        RuleUI[Rule Management UI]
        JobUI[Job Management UI]
    end

    subgraph "API Gateway"
        Gateway[NestJS Controllers]
        Auth[Auth Middleware]
        Validator[Request Validator]
    end

    subgraph "Backend Services"
        ProjectSvc[Project Service]
        RuleSvc[Rule Service]
        JobSvc[Job Service]
        PreviewSvc[Preview Service]
        ExportSvc[Export Service]
    end

    subgraph "Worker Services"
        WorkerPool[Worker Pool]
        CrawlerEngine[Crawler Engine]
        BrowserMgr[Browser Manager]
    end

    subgraph "Data Layer"
        PostgreSQL[(PostgreSQL)]
        Redis[(Redis Queue)]
    end

    UI --> Gateway
    Preview --> Gateway
    RuleUI --> Gateway
    JobUI --> Gateway

    Gateway --> Auth
    Gateway --> Validator
    Gateway --> ProjectSvc
    Gateway --> RuleSvc
    Gateway --> JobSvc
    Gateway --> PreviewSvc
    Gateway --> ExportSvc

    JobSvc --> Redis
    ProjectSvc --> PostgreSQL
    RuleSvc --> PostgreSQL
    JobSvc --> PostgreSQL

    WorkerPool --> Redis
    WorkerPool --> CrawlerEngine
    CrawlerEngine --> BrowserMgr
    CrawlerEngine --> PostgreSQL
```

## Sequence Diagram - Crawl Job Execution

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant JobService
    participant Queue
    participant Worker
    participant Crawler
    participant Browser
    participant Database

    User->>Frontend: Create Crawl Job
    Frontend->>API: POST /api/jobs
    API->>JobService: Create Job
    JobService->>Database: Save Job (pending)
    JobService->>Queue: Add Job to Queue
    JobService->>API: Return Job ID
    API->>Frontend: Job Created
    Frontend->>User: Show Job Status

    Worker->>Queue: Poll for Jobs
    Queue->>Worker: Return Job
    Worker->>Database: Update Job (processing)
    Worker->>Crawler: Execute Crawl
    Crawler->>Browser: Launch Browser
    Browser->>Crawler: Browser Ready
    Crawler->>Browser: Navigate to URL
    Browser->>Crawler: Page Loaded
    Crawler->>Browser: Extract Data
    Browser->>Crawler: Data Extracted
    Crawler->>Database: Save Results
    Crawler->>Database: Update Progress
    Crawler->>Worker: Crawl Complete
    Worker->>Database: Update Job (completed)
    Worker->>Queue: Remove Job

    User->>Frontend: Check Job Status
    Frontend->>API: GET /api/jobs/:id
    API->>JobService: Get Job Status
    JobService->>Database: Query Job
    JobService->>API: Return Status
    API->>Frontend: Job Status
    Frontend->>User: Display Results
```

## Deployment Diagram

```mermaid
graph TB
    subgraph "Client Layer"
        Browser[Web Browser]
    end

    subgraph "Load Balancer"
        LB[NGINX / Cloud Load Balancer]
    end

    subgraph "Frontend Cluster"
        FE1[Next.js Instance 1]
        FE2[Next.js Instance 2]
        FE3[Next.js Instance N]
    end

    subgraph "Backend Cluster"
        BE1[NestJS Instance 1]
        BE2[NestJS Instance 2]
        BE3[NestJS Instance N]
    end

    subgraph "Worker Cluster"
        W1[Worker Instance 1]
        W2[Worker Instance 2]
        W3[Worker Instance N]
    end

    subgraph "Data Cluster"
        PG1[(PostgreSQL Primary)]
        PG2[(PostgreSQL Replica)]
        Redis1[(Redis Master)]
        Redis2[(Redis Replica)]
    end

    Browser --> LB
    LB --> FE1
    LB --> FE2
    LB --> FE3

    FE1 --> BE1
    FE2 --> BE2
    FE3 --> BE3

    BE1 --> PG1
    BE2 --> PG1
    BE3 --> PG1
    PG1 --> PG2

    BE1 --> Redis1
    BE2 --> Redis1
    BE3 --> Redis1
    Redis1 --> Redis2

    W1 --> Redis1
    W2 --> Redis1
    W3 --> Redis1
    W1 --> PG1
    W2 --> PG1
    W3 --> PG1
```

## Microservices Architecture (Future)

برای مقیاس‌پذیری آینده، سیستم می‌تواند به Microservices تبدیل شود:

```mermaid
graph TB
    subgraph "API Gateway"
        Gateway[Kong / Traefik]
    end

    subgraph "Core Services"
        AuthSvc[Auth Service]
        ProjectSvc[Project Service]
        RuleSvc[Rule Service]
        JobSvc[Job Service]
    end

    subgraph "Crawler Services"
        CrawlerSvc[Crawler Service]
        BrowserSvc[Browser Service]
    end

    subgraph "Support Services"
        ExportSvc[Export Service]
        PreviewSvc[Preview Service]
        NotificationSvc[Notification Service]
    end

    subgraph "Infrastructure"
        PG[(PostgreSQL)]
        Redis[(Redis)]
        MessageQueue[RabbitMQ / Kafka]
    end

    Gateway --> AuthSvc
    Gateway --> ProjectSvc
    Gateway --> RuleSvc
    Gateway --> JobSvc
    Gateway --> ExportSvc
    Gateway --> PreviewSvc

    JobSvc --> MessageQueue
    CrawlerSvc --> MessageQueue
    CrawlerSvc --> BrowserSvc

    ProjectSvc --> PG
    RuleSvc --> PG
    JobSvc --> PG
    CrawlerSvc --> PG

    JobSvc --> Redis
    CrawlerSvc --> Redis
```

## API Contracts

### RESTful API Structure

```
/api
├── /auth
│   ├── POST /register
│   ├── POST /login
│   ├── POST /logout
│   └── GET /me
├── /projects
│   ├── GET /              # List projects
│   ├── POST /             # Create project
│   ├── GET /:id           # Get project
│   ├── PUT /:id           # Update project
│   └── DELETE /:id        # Delete project
├── /rules
│   ├── GET /selector/:projectId
│   ├── POST /selector
│   ├── PUT /selector/:id
│   ├── DELETE /selector/:id
│   ├── GET /pagination/:projectId
│   ├── POST /pagination
│   ├── PUT /pagination/:id
│   ├── GET /detail/:projectId
│   ├── POST /detail
│   └── PUT /detail/:id
├── /jobs
│   ├── GET /              # List jobs
│   ├── POST /             # Create job
│   ├── GET /:id           # Get job status
│   ├── GET /:id/results   # Get job results
│   ├── POST /:id/cancel   # Cancel job
│   └── GET /:id/progress  # Get job progress
├── /preview
│   └── POST /             # Preview URL
└── /export
    ├── POST /json/:jobId
    ├── POST /csv/:jobId
    └── POST /excel/:jobId
```

### WebSocket API (برای Real-time Updates)

```
/ws
├── /jobs/:id/progress     # Job progress updates
└── /jobs/:id/status       # Job status changes
```

## Interface Definitions

### Project Interface

```typescript
interface Project {
  id: string;
  userId: string;
  name: string;
  description?: string;
  baseUrl: string;
  status: 'active' | 'archived' | 'deleted';
  createdAt: Date;
  updatedAt: Date;
}
```

### Selector Rule Interface

```typescript
interface SelectorRule {
  id: string;
  projectId: string;
  fieldName: string;
  selector: string;
  selectorType: 'css' | 'xpath';
  isRepeating: boolean;
  isDetailPage: boolean;
  parentSelector?: string;
  dataType: 'text' | 'image' | 'link' | 'attribute';
  attributeName?: string;
  extractionMethod: 'text' | 'html' | 'outerHTML' | 'innerHTML';
  orderIndex: number;
  validation?: ValidationRule;
}
```

### Crawl Job Interface

```typescript
interface CrawlJob {
  id: string;
  projectId: string;
  userId: string;
  status: 'pending' | 'processing' | 'completed' | 'failed' | 'cancelled';
  startedAt?: Date;
  completedAt?: Date;
  totalPages: number;
  crawledPages: number;
  errorLog: ErrorLog[];
  options: CrawlOptions;
  createdAt: Date;
  updatedAt: Date;
}
```

## Best Practices برای Scale شدن

### 1. Horizontal Scaling

- **Stateless Services**: تمام services باید stateless باشند
- **Load Balancing**: استفاده از Load Balancer برای توزیع ترافیک
- **Database Connection Pooling**: مدیریت صحیح connection pool
- **CDN**: استفاده از CDN برای static assets

### 2. Caching Strategy

- **Redis Cache**: 
  - Session data
  - Frequently accessed projects/rules
  - Job status (temporary)
  - Rate limiting data
- **Browser Cache**: برای static assets
- **Application Cache**: برای computed results

### 3. Database Optimization

- **Indexes**: استفاده از indexes برای queries پرتکرار
- **Read Replicas**: برای read-heavy operations
- **Connection Pooling**: مدیریت صحیح database connections
- **Query Optimization**: استفاده از EXPLAIN برای بهینه‌سازی queries
- **Partitioning**: برای tables بزرگ (مثل crawl_results)

### 4. Queue Management

- **Priority Queues**: اولویت‌بندی jobs
- **Dead Letter Queue**: مدیریت failed jobs
- **Job Timeout**: timeout برای jobs طولانی
- **Retry Strategy**: exponential backoff برای retry

### 5. Resource Management

- **Browser Pool**: مدیریت pool از browser instances
- **Memory Management**: cleanup صحیح resources
- **CPU Throttling**: محدود کردن CPU usage per job
- **Concurrency Limits**: محدود کردن concurrent jobs

### 6. Monitoring & Observability

- **Logging**: Structured logging با correlation IDs
- **Metrics**: Prometheus metrics برای monitoring
- **Tracing**: Distributed tracing برای debugging
- **Alerting**: Alert برای critical issues

## Security Architecture

### Authentication & Authorization

- **JWT Tokens**: برای stateless authentication
- **Refresh Tokens**: برای token renewal
- **Role-Based Access Control (RBAC)**: مدیریت دسترسی‌ها
- **API Keys**: برای programmatic access

### Data Security

- **Encryption at Rest**: encrypt کردن sensitive data
- **Encryption in Transit**: استفاده از HTTPS/TLS
- **Input Validation**: sanitize کردن تمام inputs
- **SQL Injection Prevention**: parameterized queries
- **XSS Prevention**: escape کردن outputs

### Network Security

- **CORS Configuration**: تنظیم صحیح CORS
- **Rate Limiting**: جلوگیری از abuse
- **DDoS Protection**: استفاده از CloudFlare یا similar
- **Firewall Rules**: محدود کردن access

## Performance Targets

- **API Response Time**: < 200ms برای 95th percentile
- **Job Creation**: < 500ms
- **Preview Generation**: < 3s
- **Crawl Speed**: 1-5 pages/second (بسته به complexity)
- **Concurrent Users**: 1000+ simultaneous users
- **Database Queries**: < 100ms برای 95th percentile

## Disaster Recovery

- **Database Backups**: Daily automated backups
- **Point-in-Time Recovery**: برای critical data
- **Multi-Region Deployment**: برای high availability
- **Failover Strategy**: automatic failover برای services

## Technology Stack Summary

- **Frontend**: Next.js 14+, React, TypeScript, Tailwind CSS
- **Backend**: NestJS, TypeScript, Express
- **Database**: PostgreSQL 14+
- **Cache/Queue**: Redis 7+
- **Browser Automation**: Playwright
- **Deployment**: Docker, Kubernetes (optional)
- **Monitoring**: Prometheus, Grafana
- **Logging**: Winston, ELK Stack (optional)

