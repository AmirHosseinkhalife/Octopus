# راهنمای تنظیم MongoDB

## تنظیمات Local Development

برای استفاده از MongoDB در لوکال بدون username و password:

### فایل `.env` در `apps/backend/`

```env
# MongoDB Configuration (Local)
MONGO_HOST=localhost
MONGO_PORT=27017
MONGO_USERNAME=
MONGO_PASSWORD=
MONGO_DATABASE=octopus
MONGO_AUTH_SOURCE=

# Server Configuration
PORT=3099
FRONTEND_URL=http://localhost:3199
```

### Connection String

- **بدون Authentication**: `mongodb://localhost:27017/octopus`
- **با Authentication**: `mongodb://username:password@host:port/database?authSource=admin`

## تنظیمات Production (Remote)

برای استفاده از MongoDB در سرور remote:

```env
# MongoDB Configuration (Remote)
MONGO_HOST=yuzdev.ir
MONGO_PORT=27017
MONGO_USERNAME=root
MONGO_PASSWORD=&UJM7ujm!A6h*K
MONGO_DATABASE=octopus
MONGO_AUTH_SOURCE=admin
```

### Connection String

`mongodb://root:&UJM7ujm!A6h*K@yuzdev.ir:27017/octopus?authSource=admin`

## نحوه تغییر تنظیمات

1. فایل `apps/backend/.env.local` را ویرایش کنید
2. مقادیر مورد نظر را تنظیم کنید
3. Backend را restart کنید

## تست اتصال

برای تست اتصال به MongoDB:

```bash
# با mongosh
mongosh mongodb://localhost:27017/octopus

# یا با mongo (قدیمی)
mongo mongodb://localhost:27017/octopus
```

## نکات

- فایل `.env.local` اولویت بالاتری از `.env` دارد
- در production حتماً از authentication استفاده کنید
- رمزهای عبور را در repository commit نکنید

