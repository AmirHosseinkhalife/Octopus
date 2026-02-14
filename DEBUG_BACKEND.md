# راهنمای Debug Backend

اگر backend اجرا نمی‌شود، این مراحل را دنبال کنید:

## مرحله 1: بررسی Dependencies

```bash
# از ریشه پروژه
pnpm install

# یا فقط برای backend
cd apps/backend
pnpm install
```

## مرحله 2: بررسی Nest CLI

```bash
cd apps/backend
pnpm check
```

اگر خطا داد، Nest CLI نصب نشده است.

## مرحله 3: اجرای مستقیم Backend

```bash
cd apps/backend
pnpm dev
```

اگر خطا داد، خطای کامل را کپی کنید.

## مرحله 4: بررسی TypeScript

```bash
cd apps/backend
pnpm type-check
```

اگر خطای TypeScript وجود دارد، ابتدا آن را رفع کنید.

## مرحله 5: Build اولیه

گاهی اوقات نیاز است که ابتدا build کنید:

```bash
cd apps/backend
pnpm build
pnpm dev
```

## مرحله 6: بررسی Environment Variables

مطمئن شوید که فایل `.env` در `apps/backend/` وجود دارد:

```env
PORT=3099
NODE_ENV=development
FRONTEND_URL=http://localhost:3199
```

## مرحله 7: بررسی Port

```bash
# Windows
netstat -ano | findstr :3099

# macOS/Linux
lsof -i :3099
```

اگر port استفاده می‌شود، process را kill کنید.

## مرحله 8: Clean و Reinstall

```bash
# از ریشه پروژه
pnpm clean
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

## خطاهای رایج

### "Cannot find module '@nestjs/cli'"

```bash
cd apps/backend
pnpm add -D @nestjs/cli
```

### "Port already in use"

```bash
# Windows - پیدا کردن PID
netstat -ano | findstr :3099

# Kill process
taskkill /PID <PID> /F
```

### "Cannot find module 'reflect-metadata'"

```bash
cd apps/backend
pnpm add reflect-metadata
```

## اجرای با Logs بیشتر

```bash
cd apps/backend
NODE_ENV=development DEBUG=* pnpm dev
```

## دریافت کمک

اگر مشکل حل نشد:
1. خطای کامل را کپی کنید
2. خروجی `pnpm check` را بفرستید
3. خروجی `pnpm type-check` را بفرستید

