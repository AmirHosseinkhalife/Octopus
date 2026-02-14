# شروع کار با پروژه

این مستند راهنمای شروع سریع پروژه Octopus است.

## پیش‌نیازها

قبل از شروع، مطمئن شوید که موارد زیر را نصب کرده‌اید:

- **Node.js**: نسخه 18.0.0 یا بالاتر
- **pnpm**: نسخه 8.0.0 یا بالاتر

برای بررسی نسخه‌های نصب شده:

```bash
node --version
pnpm --version
```

### نصب pnpm

اگر pnpm نصب ندارید، می‌توانید آن را به یکی از روش‌های زیر نصب کنید:

**روش 1: استفاده از npm**
```bash
npm install -g pnpm
```

**روش 2: استفاده از Corepack (پیشنهادی)**
```bash
corepack enable
corepack prepare pnpm@latest --activate
```

**روش 3: استفاده از Homebrew (macOS)**
```bash
brew install pnpm
```

## نصب وابستگی‌ها

در ریشه پروژه، دستور زیر را اجرا کنید:

```bash
pnpm install
```

این دستور تمام وابستگی‌های مورد نیاز برای backend، frontend و packages مشترک را نصب می‌کند.

## تنظیمات محیطی

### Backend

1. فایل `.env` را در `apps/backend/` ایجاد کنید:

```bash
cd apps/backend
cp .env.example .env
```

2. متغیرهای محیطی را تنظیم کنید:

```env
PORT=3099
NODE_ENV=development
FRONTEND_URL=http://localhost:3199
```

### Frontend

1. فایل `.env.local` را در `apps/frontend/` ایجاد کنید:

```bash
cd apps/frontend
cp .env.example .env.local
```

2. متغیرهای محیطی را تنظیم کنید:

```env
NEXT_PUBLIC_API_URL=http://localhost:3099/api
```

## اجرای پروژه

### اجرای همزمان Backend و Frontend

از ریشه پروژه:

```bash
pnpm dev
```

این دستور همزمان backend و frontend را اجرا می‌کند.

### اجرای جداگانه

#### Backend

```bash
cd apps/backend
pnpm dev
```

Backend روی `http://localhost:3099` اجرا می‌شود.

#### Frontend

```bash
cd apps/frontend
pnpm dev
```

Frontend روی `http://localhost:3199` اجرا می‌شود.

## بررسی وضعیت

- **Frontend**: http://localhost:3199
- **Backend API**: http://localhost:3099/api
- **API Documentation (Swagger)**: http://localhost:3099/api/docs
- **Health Check**: http://localhost:3099/api/health

## ساخت پروژه برای Production

```bash
pnpm build
```

فایل‌های build شده در فولدرهای `dist` (backend) و `.next` (frontend) قرار می‌گیرند.

## دستورات مفید

- `pnpm lint`: بررسی کد با ESLint
- `pnpm format`: فرمت کردن کد با Prettier
- `pnpm type-check`: بررسی نوع‌های TypeScript
- `pnpm clean`: پاک کردن فایل‌های build شده
- `pnpm add <package>`: اضافه کردن package جدید
- `pnpm add -D <package>`: اضافه کردن dev dependency
- `pnpm remove <package>`: حذف package

