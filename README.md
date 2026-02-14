# Octopus Monorepo

یک پروژه حرفه‌ای monorepo با استفاده از Turborepo که شامل:

- **Backend**: NestJS با TypeScript
- **Frontend**: Next.js با TypeScript
- **Shared Packages**: پکیج‌های مشترک برای استفاده در پروژه

## 🚀 شروع سریع

### پیش‌نیازها

- Node.js >= 18.0.0
- pnpm >= 8.0.0

### نصب pnpm

اگر pnpm نصب ندارید:

```bash
npm install -g pnpm
# یا
corepack enable
corepack prepare pnpm@latest --activate
```

### نصب وابستگی‌ها

```bash
pnpm install
```

### اجرای پروژه

```bash
# اجرای همزمان backend و frontend
pnpm dev

# یا اجرای جداگانه
cd apps/backend && pnpm dev
cd apps/frontend && pnpm dev
```

### ساخت پروژه

```bash
pnpm build
```

### Lint و Format

```bash
pnpm lint
pnpm format
```

## 📁 ساختار پروژه

```
.
├── apps/
│   ├── backend/          # NestJS Backend
│   └── frontend/         # Next.js Frontend
├── packages/
│   ├── shared-types/     # Type definitions مشترک
│   ├── shared-config/    # Configuration مشترک
│   └── shared-utils/     # Utility functions مشترک
├── docs/                 # مستندات پروژه
└── turbo.json           # Turborepo configuration
```

## ⚠️ مشکل اتصال Backend؟

اگر با خطای "Backend در دسترس نیست" مواجه شدید:

1. **مطمئن شوید backend در حال اجرا است:**
   ```bash
   pnpm dev
   ```
   باید پیام `🚀 Backend is running on: http://localhost:3099` را ببینید.

2. **تست دستی backend:**
   ```bash
   curl http://localhost:3099/api/health
   ```

3. **بررسی environment variables:**
   - `apps/backend/.env` باید وجود داشته باشد
   - `apps/frontend/.env.local` باید وجود داشته باشد

برای راهنمای کامل، [حل مشکل اتصال Backend](./docs/11-backend-connection-issues.md) را مطالعه کنید.

## 📚 مستندات

برای اطلاعات بیشتر، به فولدر [docs](./docs) مراجعه کنید.

## 🛠️ تکنولوژی‌ها

- **Monorepo**: Turborepo
- **Backend**: NestJS, TypeScript
- **Frontend**: Next.js, TypeScript, React
- **Package Manager**: pnpm workspaces

