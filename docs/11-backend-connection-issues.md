# حل مشکل اتصال Backend

اگر با خطای "Backend در دسترس نیست" مواجه شدید، این راهنما به شما کمک می‌کند.

## بررسی سریع

### 1. بررسی وضعیت Backend

ابتدا مطمئن شوید که backend در حال اجرا است:

```bash
# از ریشه پروژه
pnpm dev

# یا به صورت جداگانه
cd apps/backend
pnpm dev
```

باید پیام زیر را ببینید:

```
🚀 Backend is running on: http://localhost:3099
📚 API Documentation: http://localhost:3099/api/docs
```

### 2. تست دستی Backend

در مرورگر یا با curl تست کنید:

```bash
# با curl
curl http://localhost:3099/api/health

# یا در مرورگر
http://localhost:3099/api/health
```

باید پاسخ زیر را ببینید:

```json
{
  "status": "ok",
  "timestamp": "2024-01-01T00:00:00.000Z",
  "service": "octopus-backend"
}
```

## مشکلات رایج

### مشکل 1: Backend اجرا نمی‌شود

**علائم:**
- خطای "Cannot find module"
- خطای "Port already in use"
- Backend شروع نمی‌شود

**راه‌حل:**

1. **نصب Dependencies:**

```bash
# از ریشه پروژه
pnpm install

# یا فقط برای backend
cd apps/backend
pnpm install
```

2. **بررسی Port:**

```bash
# Windows
netstat -ano | findstr :3099

# macOS/Linux
lsof -i :3099
```

اگر port استفاده می‌شود، یا process را kill کنید یا port را در `.env` تغییر دهید.

3. **پاک کردن و Rebuild:**

```bash
cd apps/backend
rm -rf node_modules dist
pnpm install
pnpm build
pnpm dev
```

### مشکل 2: CORS Error

**علائم:**
- خطای CORS در console مرورگر
- "Access-Control-Allow-Origin" error

**راه‌حل:**

1. بررسی `apps/backend/.env`:

```env
FRONTEND_URL=http://localhost:3199
```

2. بررسی `apps/backend/src/main.ts`:

```typescript
app.enableCors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3199',
  credentials: true,
});
```

3. Restart backend بعد از تغییر `.env`

### مشکل 3: Environment Variables

**علائم:**
- Backend روی port اشتباه اجرا می‌شود
- CORS کار نمی‌کند

**راه‌حل:**

1. ایجاد فایل `.env` در `apps/backend/`:

```bash
cd apps/backend
touch .env
```

2. محتوای `.env`:

```env
PORT=3099
NODE_ENV=development
FRONTEND_URL=http://localhost:3199
```

3. Restart backend

### مشکل 4: Frontend نمی‌تواند به Backend متصل شود

**علائم:**
- خطای "Network Error"
- "ECONNREFUSED"

**راه‌حل:**

1. بررسی `apps/frontend/.env.local`:

```env
NEXT_PUBLIC_API_URL=http://localhost:3099/api
```

2. Restart frontend بعد از تغییر `.env.local`

3. بررسی که backend در حال اجرا است

### مشکل 5: Dependencies نصب نشده

**علائم:**
- خطای "Cannot find module @nestjs/..."
- خطای "Module not found"

**راه‌حل:**

```bash
# از ریشه پروژه
pnpm install

# اگر مشکل ادامه داشت
rm -rf node_modules
rm pnpm-lock.yaml
pnpm install
```

## Debugging

### بررسی Logs

Backend logs را بررسی کنید:

```bash
cd apps/backend
pnpm dev
```

به دنبال خطاها باشید.

### بررسی Network

در Developer Tools مرورگر (F12):
1. به تب Network بروید
2. Request به `/api/health` را بررسی کنید
3. Status code و Response را بررسی کنید

### تست با Postman/Insomnia

می‌توانید مستقیماً API را تست کنید:

```
GET http://localhost:3099/api/health
```

## Checklist

قبل از گزارش مشکل، این موارد را بررسی کنید:

- [ ] Backend در حال اجرا است (`pnpm dev`)
- [ ] Port 3099 آزاد است
- [ ] Dependencies نصب شده‌اند (`pnpm install`)
- [ ] فایل `.env` در `apps/backend/` وجود دارد
- [ ] فایل `.env.local` در `apps/frontend/` وجود دارد
- [ ] Backend روی `http://localhost:3099` در دسترس است
- [ ] Health endpoint پاسخ می‌دهد (`/api/health`)

## دستورات مفید

```bash
# بررسی وضعیت ports
# Windows
netstat -ano | findstr :3099

# macOS/Linux
lsof -i :3099

# Kill process روی port 3099 (Windows)
taskkill /PID <PID> /F

# Kill process روی port 3099 (macOS/Linux)
kill -9 <PID>

# تست API با curl
curl http://localhost:3099/api/health

# بررسی environment variables
# Windows
type apps\backend\.env

# macOS/Linux
cat apps/backend/.env
```

## دریافت کمک

اگر مشکل شما حل نشد:

1. Logs را بررسی کنید
2. Error message کامل را کپی کنید
3. Steps to reproduce را بنویسید
4. Issue جدید در GitHub ایجاد کنید

