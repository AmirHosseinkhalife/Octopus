# حل مشکل Backend که اجرا نمی‌شود

## مشکل: `pnpm dev` اجرا می‌شود ولی backend بالا نمی‌آید

### راه‌حل سریع

#### 1. اجرای مستقیم Backend (بدون Turbo)

```bash
cd apps/backend
pnpm dev
```

اگر این کار کرد، مشکل از Turborepo است.

#### 2. اجرای Backend با Turbo Filter

```bash
# از ریشه پروژه
pnpm dev:backend
```

یا:

```bash
pnpm dev --filter=@octopus/backend
```

#### 3. بررسی اینکه آیا Backend در Turbo اجرا می‌شود

```bash
# از ریشه پروژه
turbo run dev --filter=@octopus/backend
```

### بررسی مشکلات احتمالی

#### مشکل 1: Dependencies نصب نشده

```bash
# از ریشه پروژه
pnpm install

# بررسی اینکه nest CLI نصب شده
cd apps/backend
pnpm list @nestjs/cli
```

#### مشکل 2: TypeScript Errors

```bash
cd apps/backend
pnpm type-check
```

اگر خطا وجود دارد، ابتدا آن را رفع کنید.

#### مشکل 3: Environment Variables

مطمئن شوید که فایل `.env` در `apps/backend/` وجود دارد:

```bash
cd apps/backend
# Windows
type .env

# macOS/Linux
cat .env
```

اگر وجود ندارد، ایجاد کنید:

```env
PORT=3099
NODE_ENV=development
FRONTEND_URL=http://localhost:3199
```

#### مشکل 4: Port در حال استفاده

```bash
# Windows
netstat -ano | findstr :3099

# macOS/Linux
lsof -i :3099
```

اگر port استفاده می‌شود:

```bash
# Windows - پیدا کردن PID از خروجی بالا
taskkill /PID <PID> /F

# macOS/Linux
kill -9 <PID>
```

#### مشکل 5: Build اولیه نیاز است

```bash
cd apps/backend
pnpm build
pnpm dev
```

### Debug با Logs

```bash
# از ریشه پروژه
turbo run dev --filter=@octopus/backend --log-prefix=backend

# یا مستقیم
cd apps/backend
NODE_OPTIONS='--trace-warnings' pnpm dev
```

### راه‌حل کامل: Clean و Reinstall

اگر هیچکدام کار نکرد:

```bash
# از ریشه پروژه
pnpm clean
rm -rf node_modules
rm -rf apps/*/node_modules
rm -rf packages/*/node_modules
rm pnpm-lock.yaml
pnpm install
pnpm dev
```

### بررسی ساختار پروژه

مطمئن شوید که ساختار درست است:

```
apps/backend/
├── package.json ✓
├── nest-cli.json ✓
├── tsconfig.json ✓
├── src/
│   ├── main.ts ✓
│   ├── app.module.ts ✓
│   └── ...
└── node_modules/ ✓
```

### تست سریع

```bash
# تست 1: بررسی nest CLI
cd apps/backend
npx nest --version

# تست 2: Build
cd apps/backend
pnpm build

# تست 3: اجرای مستقیم
cd apps/backend
pnpm dev
```

اگر تست 3 کار کرد ولی `pnpm dev` از root کار نکرد، مشکل از Turborepo configuration است.

### گزارش مشکل

اگر هیچکدام کار نکرد، این اطلاعات را بفرستید:

1. خروجی `pnpm dev` از root
2. خروجی `cd apps/backend && pnpm dev`
3. خروجی `pnpm list` از root
4. محتوای `turbo.json`
5. نسخه Node.js: `node --version`
6. نسخه pnpm: `pnpm --version`

