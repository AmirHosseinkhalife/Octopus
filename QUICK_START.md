# راهنمای سریع شروع

## مشکل: Backend در دسترس نیست ❌

اگر با این مشکل مواجه شدید، این مراحل را دنبال کنید:

### مرحله 1: نصب Dependencies

```bash
# از ریشه پروژه
pnpm install
```

### مرحله 2: ایجاد فایل‌های Environment

#### Backend

```bash
cd apps/backend
```

فایل `.env` را ایجاد کنید با محتوای زیر:

```env
PORT=3099
NODE_ENV=development
FRONTEND_URL=http://localhost:3199
```

#### Frontend

```bash
cd apps/frontend
```

فایل `.env.local` را ایجاد کنید با محتوای زیر:

```env
NEXT_PUBLIC_API_URL=http://localhost:3099/api
```

### مرحله 3: اجرای پروژه

```bash
# از ریشه پروژه
pnpm dev
```

باید دو terminal window ببینید:
- یکی برای backend (port 3099)
- یکی برای frontend (port 3199)

### مرحله 4: بررسی وضعیت

1. **Backend**: http://localhost:3099/api/health
   - باید JSON response ببینید

2. **Frontend**: http://localhost:3199
   - باید صفحه اصلی را ببینید
   - باید پیام "✅ Backend متصل است" را ببینید

### اگر هنوز مشکل دارید:

1. **بررسی کنید که backend اجرا شده است:**
   ```bash
   # در terminal جدید
   curl http://localhost:3099/api/health
   ```

2. **بررسی port:**
   ```bash
   # Windows
   netstat -ano | findstr :3099
   
   # macOS/Linux
   lsof -i :3099
   ```

3. **Restart کنید:**
   - Ctrl+C برای توقف
   - `pnpm dev` دوباره

4. **مستندات کامل**: [حل مشکل اتصال Backend](./docs/11-backend-connection-issues.md)

## دستورات مفید

```bash
# اجرای فقط backend
cd apps/backend && pnpm dev

# اجرای فقط frontend
cd apps/frontend && pnpm dev

# Build پروژه
pnpm build

# Clean و reinstall
pnpm clean
pnpm install
```

