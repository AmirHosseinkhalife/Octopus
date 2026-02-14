# ✅ فایل‌های Environment Variables ایجاد شدند

تمام فایل‌های `.env` مورد نیاز برای پروژه ایجاد شده‌اند.

## فایل‌های ایجاد شده

### ✅ Backend
- `apps/backend/.env` - تنظیمات MongoDB و Server
- `apps/backend/.env.local` - تنظیمات محلی (override برای .env)

### ✅ Frontend  
- `apps/frontend/.env` - تنظیمات API URL
- `apps/frontend/.env.local` - تنظیمات محلی (override برای .env)

## محتوای فایل‌ها

### Backend (.env)
```env
MONGO_HOST=yuzdev.ir
MONGO_PORT=27017
MONGO_USERNAME=root
MONGO_PASSWORD=&UJM7ujm!A6h*K
MONGO_DATABASE=octopus
MONGO_AUTH_SOURCE=admin
PORT=3099
FRONTEND_URL=http://localhost:3199
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d
NODE_ENV=development
```

### Frontend (.env)
```env
NEXT_PUBLIC_API_URL=http://localhost:3099/api
NODE_ENV=development
```

## نکات مهم

1. ✅ فایل‌ها در `.gitignore` هستند و به repository اضافه نمی‌شوند
2. ✅ برای تغییر تنظیمات، فایل‌های `.env.local` را ویرایش کنید
3. ✅ در production، `JWT_SECRET` را به یک مقدار قوی تغییر دهید

## راهنمای کامل

برای اطلاعات بیشتر، فایل `docs/env-setup.md` را مطالعه کنید.

