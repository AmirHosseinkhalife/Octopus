# عیب‌یابی (Troubleshooting)

این مستند شامل راه‌حل‌های رایج برای مشکلات متداول است.

## مشکلات نصب

### خطای "Cannot find module"

**مشکل**: بعد از `pnpm install`، خطای module not found دریافت می‌کنید.

**راه‌حل**:
```bash
# پاک کردن node_modules و reinstall
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

### خطای Version Mismatch

**مشکل**: خطای version mismatch برای Node.js یا npm.

**راه‌حل**:
- از `.nvmrc` استفاده کنید: `nvm use`
- یا Node.js را به نسخه 18+ به‌روز کنید

## مشکلات Backend

### Backend اجرا نمی‌شود

**مشکل**: خطا در اجرای backend.

**راه‌حل**:
1. بررسی کنید که port 3099 آزاد است
2. Environment variables را بررسی کنید
3. Logs را بررسی کنید:

```bash
cd apps/backend
pnpm dev
```

### خطای CORS

**مشکل**: خطای CORS در frontend.

**راه‌حل**:
1. در `apps/backend/src/main.ts`، `FRONTEND_URL` را بررسی کنید
2. مطمئن شوید که URL درست است:

```typescript
app.enableCors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3199',
  credentials: true,
});
```

### Swagger کار نمی‌کند

**مشکل**: صفحه Swagger باز نمی‌شود.

**راه‌حل**:
1. مطمئن شوید که backend در حال اجرا است
2. URL را بررسی کنید: `http://localhost:3099/api/docs`
3. Dependencies را بررسی کنید:

```bash
cd apps/backend
pnpm add @nestjs/swagger
```

## مشکلات Frontend

### Frontend اجرا نمی‌شود

**مشکل**: خطا در اجرای frontend.

**راه‌حل**:
1. بررسی کنید که port 3199 آزاد است
2. `.next` folder را پاک کنید:

```bash
cd apps/frontend
rm -rf .next
pnpm dev
```

### خطای API Connection

**مشکل**: Frontend نمی‌تواند به backend متصل شود.

**راه‌حل**:
1. مطمئن شوید که backend در حال اجرا است
2. `NEXT_PUBLIC_API_URL` را در `.env.local` بررسی کنید
3. CORS را در backend بررسی کنید

### خطای TypeScript

**مشکل**: خطاهای TypeScript در frontend.

**راه‌حل**:
1. Type checking را اجرا کنید:

```bash
cd apps/frontend
pnpm type-check
```

2. Types را از shared packages import کنید:

```typescript
import { User } from '@octopus/shared-types';
```

## مشکلات Turborepo

### Cache کار نمی‌کند

**مشکل**: Turborepo cache نمی‌کند.

**راه‌حل**:
1. `outputs` را در `turbo.json` بررسی کنید
2. `.turbo` folder را پاک کنید:

```bash
rm -rf .turbo
pnpm build
```

### Tasks به ترتیب اشتباه اجرا می‌شوند

**مشکل**: Dependencies به درستی اجرا نمی‌شوند.

**راه‌حل**:
1. `dependsOn` را در `turbo.json` بررسی کنید
2. از `^` برای dependencies استفاده کنید:

```json
{
  "build": {
    "dependsOn": ["^build"]
  }
}
```

## مشکلات Shared Packages

### Package پیدا نمی‌شود

**مشکل**: خطای "Cannot find module @octopus/shared-types".

**راه‌حل**:
1. Package را build کنید:

```bash
cd packages/shared-types
pnpm build
```

2. یا از root:

```bash
pnpm build --filter=@octopus/shared-types
```

### Types به‌روز نمی‌شوند

**مشکل**: تغییرات در shared-types اعمال نمی‌شوند.

**راه‌حل**:
1. Package را rebuild کنید
2. یا از watch mode استفاده کنید:

```bash
cd packages/shared-types
pnpm dev
```

## مشکلات Database

### Connection Error

**مشکل**: نمی‌تواند به database متصل شود.

**راه‌حل**:
1. Database را بررسی کنید که در حال اجرا است
2. `DATABASE_URL` را بررسی کنید
3. Credentials را بررسی کنید

## مشکلات Build

### Build Fail

**مشکل**: `pnpm build` با خطا مواجه می‌شود.

**راه‌حل**:
1. تمام packages را build کنید:

```bash
pnpm build
```

2. یا به صورت جداگانه:

```bash
pnpm build --filter=@octopus/backend
pnpm build --filter=@octopus/frontend
```

3. Type errors را بررسی کنید:

```bash
pnpm type-check
```

## مشکلات Environment Variables

### Variables خوانده نمی‌شوند

**مشکل**: Environment variables کار نمی‌کنند.

**راه‌حل**:
1. Backend: فایل `.env` را در `apps/backend/` بررسی کنید
2. Frontend: فایل `.env.local` را در `apps/frontend/` بررسی کنید
3. برای frontend، از `NEXT_PUBLIC_` prefix استفاده کنید

## مشکلات Performance

### Build کند است

**راه‌حل**:
1. از Turborepo remote cache استفاده کنید
2. فقط packages مورد نیاز را build کنید:

```bash
turbo build --filter=@octopus/frontend
```

### Dev Server کند است

**راه‌حل**:
1. از watch mode برای shared packages استفاده کنید
2. Hot reload را بررسی کنید

## دریافت کمک

اگر مشکل شما حل نشد:

1. Logs را بررسی کنید
2. GitHub Issues را بررسی کنید
3. Issue جدید ایجاد کنید با:
   - توضیح مشکل
   - Steps to reproduce
   - Error messages
   - Environment details

