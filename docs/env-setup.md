# راهنمای تنظیم Environment Variables

این فایل راهنمای تنظیم متغیرهای محیطی برای پروژه Octopus است.

## فایل‌های .env مورد نیاز

### Backend (`apps/backend/.env` و `apps/backend/.env.local`)

```env
# MongoDB Configuration
MONGO_HOST=yuzdev.ir
MONGO_PORT=27017
MONGO_USERNAME=root
MONGO_PASSWORD=&UJM7ujm!A6h*K
MONGO_DATABASE=octopus
MONGO_AUTH_SOURCE=admin

# Server Configuration
PORT=3099
FRONTEND_URL=http://localhost:3199

# JWT Configuration (برای Authentication - آینده)
JWT_SECRET=your-secret-key-change-this-in-production
JWT_EXPIRES_IN=7d

# Environment
NODE_ENV=development
```

### Frontend (`apps/frontend/.env` و `apps/frontend/.env.local`)

```env
# Backend API URL
NEXT_PUBLIC_API_URL=http://localhost:3099/api

# Environment
NODE_ENV=development
```

## نحوه ایجاد فایل‌ها

### روش 1: استفاده از Terminal

**Windows PowerShell:**
```powershell
# Backend .env
@"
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
"@ | Out-File -FilePath "apps/backend/.env" -Encoding utf8

# Frontend .env
@"
NEXT_PUBLIC_API_URL=http://localhost:3099/api
NODE_ENV=development
"@ | Out-File -FilePath "apps/frontend/.env" -Encoding utf8
```

**Linux/Mac:**
```bash
# Backend .env
cat > apps/backend/.env << EOF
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
EOF

# Frontend .env
cat > apps/frontend/.env << EOF
NEXT_PUBLIC_API_URL=http://localhost:3099/api
NODE_ENV=development
EOF
```

### روش 2: ایجاد دستی

1. فایل `apps/backend/.env` را ایجاد کنید
2. محتوای بالا را کپی و paste کنید
3. همین کار را برای `apps/frontend/.env` انجام دهید

## توضیحات متغیرها

### MongoDB
- `MONGO_HOST`: آدرس سرور MongoDB
- `MONGO_PORT`: پورت MongoDB (پیش‌فرض: 27017)
- `MONGO_USERNAME`: نام کاربری MongoDB
- `MONGO_PASSWORD`: رمز عبور MongoDB
- `MONGO_DATABASE`: نام دیتابیس
- `MONGO_AUTH_SOURCE`: دیتابیس authentication (معمولاً admin)

### Server
- `PORT`: پورت backend (پیش‌فرض: 3099)
- `FRONTEND_URL`: آدرس frontend برای CORS

### JWT (برای آینده)
- `JWT_SECRET`: کلید مخفی برای JWT tokens
- `JWT_EXPIRES_IN`: مدت اعتبار token

## نکات امنیتی

⚠️ **مهم**: فایل‌های `.env` و `.env.local` در `.gitignore` هستند و نباید به repository اضافه شوند.

برای production:
1. از secrets management استفاده کنید
2. `JWT_SECRET` را به یک مقدار قوی و تصادفی تغییر دهید
3. رمزهای عبور را در production تغییر دهید

