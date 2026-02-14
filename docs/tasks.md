# لیست تسک‌ها - Dynamic Visual Web Crawler / Scraper Builder

## تسک ۱: طراحی معماری کامل سیستم
**وضعیت:** ✅ انجام شده  
**توضیحات:** 
- طراحی معماری کلی سیستم با Diagram (Component Diagram, Sequence Diagram, Deployment Diagram)
- تعریف لایه‌های معماری: Frontend Layer, API Gateway, Backend Services, Worker Services, Data Layer
- طراحی ساختار Microservices برای مقیاس‌پذیری آینده
- تعریف ارتباطات بین کامپوننت‌ها و پروتکل‌های ارتباطی
- طراحی API Contracts و Interface Definitions
- تعریف Best Practices برای Scale شدن (Horizontal Scaling, Load Balancing, Caching Strategy)
- مستندسازی معماری با Mermaid Diagrams یا PlantUML

---

## تسک ۲: طراحی Schema دیتابیس
**وضعیت:** ✅ انجام شده  
**توضیحات:** 
- طراحی Schema برای **Projects**: شامل userId, name, description, createdAt, updatedAt, status
- طراحی Schema برای **Crawl Jobs**: شامل projectId, status, startedAt, completedAt, totalPages, crawledPages, errorLog
- طراحی Schema برای **Selector Rules**: شامل projectId, fieldName, selector (CSS/XPath), isRepeating, isDetailPage, parentSelector, dataType
- طراحی Schema برای **Pagination Rules**: شامل projectId, type (next-button/page-number/infinite-scroll), selector, maxPages, currentPage
- طراحی Schema برای **Detail Rules**: شامل projectId, linkSelector, fields (array of selectors), mergeStrategy
- طراحی Schema برای **Crawl Results**: شامل jobId, data (JSON), crawledAt, pageUrl
- طراحی Indexes برای بهینه‌سازی Query ها
- انتخاب بین MongoDB (برای flexibility) یا PostgreSQL (برای ACID compliance)
- طراحی Migration Scripts

---

## تسک ۳: طراحی ساختار JSON برای Rules
**وضعیت:** ✅ انجام شده  
**توضیحات:** 
- طراحی JSON Schema برای **Project Configuration**: شامل baseUrl, selectors, pagination, detailPages
- طراحی JSON Schema برای **Selector Rule**: شامل name, type (text/image/link/attribute), selector, isRepeating, parentContainer, extractionMethod
- طراحی JSON Schema برای **Pagination Rule**: شامل type, selector, action (click/wait/scroll), maxPages, delay
- طراحی JSON Schema برای **Detail Page Rule**: شامل linkExtractor, fields, waitConditions, mergeFields
- طراحی JSON Schema برای **Crawl Job Configuration**: شامل projectId, rules, options (delay, retry, concurrency)
- تعریف Validation Rules برای هر Schema
- طراحی Versioning Strategy برای Rule Format

---

## تسک ۴: پیاده‌سازی Frontend - Preview Mode با iframe
**وضعیت:** ✅ انجام شده  
**توضیحات:** 
- ساخت کامپوننت React/Next.js برای نمایش URL Input
- پیاده‌سازی iframe برای نمایش صفحه هدف
- مدیریت CORS و Security برای iframe
- پیاده‌سازی Proxy Endpoint برای bypass کردن CORS (در صورت نیاز)
- ساخت UI برای نمایش Preview با قابلیت Zoom و Pan
- پیاده‌سازی Loading States و Error Handling
- ساخت Layout برای نمایش Preview در کنار Rule Panel

---

## تسک ۵: پیاده‌سازی DOM Injection Script
**وضعیت:** ✅ انجام شده  
**توضیحات:** 
- ساخت Script که به iframe inject می‌شود
- پیاده‌سازی Event Listeners برای Mouse Events (hover, click)
- پیاده‌سازی Highlight Effect: اضافه کردن border رنگی به المان‌ها هنگام hover
- ساخت Tooltip Component که اطلاعات DOM را نمایش می‌دهد (tagName, className, id, attributes)
- پیاده‌سازی Click Handler برای انتخاب المان
- پیاده‌سازی Communication Channel بین iframe و Parent Window (postMessage API)
- مدیریت Event Propagation و جلوگیری از رفتار پیش‌فرض المان‌ها
- پیاده‌سازی Mode Toggle (Selection Mode / Normal Mode)

---

## تسک ۶: پیاده‌سازی الگوریتم ساخت CSS Selector دقیق
**وضعیت:** ✅ انجام شده  
**توضیحات:** 
- پیاده‌سازی الگوریتم برای ساخت CSS Selector از روی DOM Element
- الگوریتم باید ترتیب اولویت داشته باشد: id > unique class > tag + nth-child > path-based selector
- پیاده‌سازی Fallback Strategy: اگر selector دقیق نبود، از XPath استفاده کند
- پیاده‌سازی Selector Validation: تست کردن selector برای اطمینان از uniqueness
- پیاده‌سازی Parent Container Detection برای Repeated Items
- پیاده‌سازی Selector Optimization: ساده‌سازی selector برای کاهش وابستگی به DOM structure
- ساخت Unit Tests برای الگوریتم با نمونه‌های مختلف DOM

---

## تسک ۷: پیاده‌سازی Backend API - RESTful Endpoints
**وضعیت:** ✅ انجام شده (پایه‌گذاری شده - نیاز به تکمیل Authentication و Jobs API)  
**توضیحات:** 
- ساخت API برای **Projects**: CRUD operations (Create, Read, Update, Delete)
- ساخت API برای **Rules**: Save, Update, Delete Selector/Pagination/Detail Rules
- ساخت API برای **Crawl Jobs**: Create Job, Get Job Status, Cancel Job, Get Results
- ساخت API برای **Preview**: Proxy endpoint برای fetch کردن صفحه و برگرداندن HTML
- پیاده‌سازی Authentication & Authorization (JWT یا OAuth)
- پیاده‌سازی Rate Limiting و Request Validation
- ساخت API Documentation با Swagger/OpenAPI
- پیاده‌سازی Error Handling و Standardized Error Responses
- پیاده‌سازی Logging و Monitoring

---

## تسک ۸: پیاده‌سازی Crawler Engine با Playwright
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- ساخت Crawler Service با Playwright
- پیاده‌سازی Browser Management: Launch, Context Creation, Page Navigation
- پیاده‌سازی Selector Execution: اجرای CSS Selector و XPath برای استخراج داده
- پیاده‌سازی Data Extraction: استخراج text, attributes, images از المان‌ها
- پیاده‌سازی JavaScript Execution برای SPA ها
- پیاده‌سازی Wait Strategies: wait for selector, wait for network idle, custom waits
- پیاده‌سازی Screenshot Capture برای Debugging
- پیاده‌سازی Error Recovery و Retry Logic
- مدیریت Browser Resources و Cleanup

---

## تسک ۹: پیاده‌سازی پشتیبانی از Repeated Items
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- پیاده‌سازی الگوریتم تشخیص Parent Container برای آیتم‌های تکراری
- پیاده‌سازی Loop Logic: پیدا کردن تمام آیتم‌ها با parent selector
- پیاده‌سازی Data Extraction Loop: استخراج داده از هر آیتم در لیست
- پیاده‌سازی Structured Data Output: تبدیل داده‌ها به JSON Array
- پیاده‌سازی Field Mapping: map کردن selector ها به field names
- پیاده‌سازی Data Validation: بررسی صحت داده‌های استخراج شده
- پیاده‌سازی Empty Result Handling

---

## تسک ۱۰: پیاده‌سازی Detail Page Support
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- پیاده‌سازی Link Extraction: استخراج لینک‌های detail page از لیست
- پیاده‌سازی Navigation Logic: رفتن به هر detail page
- پیاده‌سازی Field Extraction در Detail Page: استخراج فیلدهای تعریف شده
- پیاده‌سازی Data Merging: ترکیب داده‌های لیست با داده‌های detail page
- پیاده‌سازی Wait Conditions: انتظار برای لود شدن المان‌های مورد نظر
- پیاده‌سازی Back Navigation: برگشت به لیست بعد از استخراج
- پیاده‌سازی Error Handling: مدیریت خطا در صورت عدم دسترسی به detail page
- پیاده‌سازی Concurrency Control برای Detail Pages

---

## تسک ۱۱: پیاده‌سازی Pagination Handling
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- پیاده‌سازی **Next Button Pagination**: پیدا کردن دکمه next، کلیک، انتظار برای لود
- پیاده‌سازی **Page Number Pagination**: ساخت URL با page parameter، navigation
- پیاده‌سازی **Infinite Scroll**: تشخیص scroll event، scroll تا انتها، wait for new content
- پیاده‌سازی Page Counter: شمارش صفحات crawl شده
- پیاده‌سازی Max Pages Limit: توقف بعد از تعداد صفحات مشخص
- پیاده‌سازی Pagination Detection: تشخیص خودکار نوع pagination
- پیاده‌سازی State Management: حفظ state بین صفحات
- پیاده‌سازی Error Handling: مدیریت خطا در pagination

---

## تسک ۱۲: پیاده‌سازی Anti-Blocking Features
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- پیاده‌سازی **Random Delay**: delay تصادفی بین درخواست‌ها (مثلاً 1-5 ثانیه)
- پیاده‌سازی **User-Agent Rotation**: لیست user-agent ها و انتخاب تصادفی
- پیاده‌سازی **Proxy Support**: پشتیبانی از HTTP/HTTPS/SOCKS proxies
- پیاده‌سازی **Proxy Rotation**: چرخش بین proxy های مختلف
- پیاده‌سازی **Concurrency Control**: محدود کردن تعداد همزمان requests
- پیاده‌سازی **Retry Logic**: retry با exponential backoff
- پیاده‌سازی **Request Headers Management**: تنظیم headers واقع‌گرایانه
- پیاده‌سازی **Cookie Management**: مدیریت cookies بین requests
- پیاده‌سازی **CAPTCHA Detection**: تشخیص CAPTCHA و alert دادن

---

## تسک ۱۳: پیاده‌سازی Queue System با Redis
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- راه‌اندازی Redis Connection
- پیاده‌سازی Job Queue: اضافه کردن crawl jobs به queue
- پیاده‌سازی Job Priority: اولویت‌بندی jobs
- پیاده‌سازی Job Status Tracking: pending, processing, completed, failed
- پیاده‌سازی Job Result Storage: ذخیره نتایج در Redis (temporary) و Database (permanent)
- پیاده‌سازی Job Cancellation: امکان cancel کردن job
- پیاده‌سازی Queue Monitoring: مشاهده وضعیت queue
- پیاده‌سازی Dead Letter Queue: مدیریت jobs ناموفق
- پیاده‌سازی Rate Limiting با Redis

---

## تسک ۱۴: پیاده‌سازی Worker Service
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- ساخت Worker Service جداگانه برای اجرای crawl jobs
- پیاده‌سازی Worker Pool: مدیریت چندین worker همزمان
- پیاده‌سازی Job Consumption: دریافت jobs از Redis queue
- پیاده‌سازی Job Execution: اجرای crawler برای هر job
- پیاده‌سازی Progress Reporting: گزارش پیشرفت به database
- پیاده‌سازی Health Check: monitoring وضعیت worker
- پیاده‌سازی Graceful Shutdown: توقف صحیح worker ها
- پیاده‌سازی Resource Management: مدیریت memory و CPU usage
- پیاده‌سازی Auto-scaling Logic (برای آینده)

---

## تسک ۱۵: پیاده‌سازی Multi-user Support
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- پیاده‌سازی User Authentication: Sign up, Login, Logout
- پیاده‌سازی User Authorization: Role-based access control
- پیاده‌سازی Project Isolation: هر user فقط projects خودش را ببیند
- پیاده‌سازی Resource Quotas: محدودیت تعداد projects، jobs، crawl pages
- پیاده‌سازی User Dashboard: نمایش statistics و projects
- پیاده‌سازی Billing Integration (برای SaaS): tracking usage
- پیاده‌سازی Team Collaboration (برای آینده): share projects

---

## تسک ۱۶: پیاده‌سازی Security Features
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- پیاده‌سازی Input Validation: sanitize کردن URL ها و user inputs
- پیاده‌سازی SQL Injection Prevention: استفاده از parameterized queries
- پیاده‌سازی XSS Prevention: escape کردن output ها
- پیاده‌سازی Rate Limiting: جلوگیری از abuse
- پیاده‌سازی CORS Configuration: تنظیم صحیح CORS headers
- پیاده‌سازی HTTPS Enforcement
- پیاده‌سازی Secrets Management: مدیریت API keys و credentials
- پیاده‌سازی Audit Logging: ثبت تمام actions کاربران
- پیاده‌سازی Data Encryption: encrypt کردن sensitive data

---

## تسک ۱۷: پیاده‌سازی Frontend - Rule Management UI
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- ساخت UI برای نمایش Selected Elements: لیست selector های انتخاب شده
- ساخت Form برای تعریف Field Properties: name, type, isRepeating, isDetailPage
- ساخت UI برای Pagination Configuration: انتخاب نوع pagination و تنظیمات
- ساخت UI برای Detail Page Configuration: تعریف link selector و fields
- پیاده‌سازی Rule Preview: نمایش rule به صورت JSON
- پیاده‌سازی Rule Validation: بررسی صحت rule قبل از save
- ساخت UI برای Project Management: لیست projects، create، edit، delete
- ساخت UI برای Job Management: ایجاد job، مشاهده status، دانلود results

---

## تسک ۱۸: پیاده‌سازی Data Export & Results Management
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- پیاده‌سازی Export به **JSON**: فرمت‌بندی و دانلود
- پیاده‌سازی Export به **CSV**: تبدیل JSON به CSV
- پیاده‌سازی Export به **Excel**: ساخت فایل Excel با formatting
- پیاده‌سازی Results Preview: نمایش نتایج در UI
- پیاده‌سازی Results Filtering: فیلتر کردن نتایج
- پیاده‌سازی Results Pagination: صفحه‌بندی نتایج بزرگ
- پیاده‌سازی Results Storage: ذخیره در database با compression
- پیاده‌سازی Results Cleanup: حذف نتایج قدیمی

---

## تسک ۱۹: تست و بهینه‌سازی
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- نوشتن Unit Tests برای تمام modules
- نوشتن Integration Tests برای API endpoints
- نوشتن E2E Tests برای workflow کامل
- Performance Testing: تست با حجم بالای داده
- Load Testing: تست با تعداد زیاد concurrent users
- بهینه‌سازی Database Queries: استفاده از indexes و query optimization
- بهینه‌سازی Memory Usage: مدیریت memory leaks
- بهینه‌سازی Crawler Speed: parallel processing، caching
- Code Review و Refactoring

---

## تسک ۲۰: مستندسازی و Deployment
**وضعیت:** ⚪ در انتظار  
**توضیحات:** 
- نوشتن API Documentation کامل
- نوشتن User Guide: نحوه استفاده از سیستم
- نوشتن Developer Guide: نحوه توسعه و contribution
- نوشتن Architecture Documentation
- ساخت Docker Images برای تمام services
- نوشتن Docker Compose برای local development
- نوشتن Kubernetes Manifests برای production deployment
- ساخت CI/CD Pipeline (GitHub Actions یا GitLab CI)
- نوشتن Deployment Guide
- تنظیم Monitoring و Alerting (Prometheus, Grafana)
