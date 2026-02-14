# راهنمای Turborepo

این مستند توضیح می‌دهد که چگونه از Turborepo در این پروژه استفاده کنید.

## Turborepo چیست؟

Turborepo یک build system با کارایی بالا برای monorepo است که:

- **Caching**: نتایج build را cache می‌کند
- **Parallel Execution**: اجرای موازی tasks
- **Remote Caching**: اشتراک‌گذاری cache بین تیم
- **Task Dependencies**: مدیریت وابستگی‌های tasks

## ساختار Configuration

### turbo.json

فایل `turbo.json` در ریشه پروژه pipeline را تعریف می‌کند:

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"],
      "outputs": [".next/**", "dist/**"]
    },
    "dev": {
      "cache": false,
      "persistent": true
    }
  }
}
```

### توضیح Fields

- **dependsOn**: tasks که باید قبل از این task اجرا شوند
  - `^build`: build تمام dependencies
  - `build`: build خود package
- **outputs**: فولدرهای output که باید cache شوند
- **cache**: آیا این task باید cache شود
- **persistent**: آیا این task به صورت مداوم اجرا می‌شود (مثل dev server)

## دستورات اصلی

### Build

```bash
pnpm build
```

این دستور:
1. تمام dependencies را build می‌کند
2. سپس هر package را build می‌کند
3. نتایج را cache می‌کند

### Dev

```bash
pnpm dev
```

اجرای همزمان تمام dev servers.

### Lint

```bash
pnpm lint
```

اجرای lint در تمام packages.

### Clean

```bash
pnpm clean
```

پاک کردن تمام cache و build outputs.

## Cache

### Local Cache

Turborepo به صورت خودکار نتایج را در `.turbo` cache می‌کند.

### Remote Cache (اختیاری)

برای استفاده از remote cache (مثل Vercel):

1. نصب Turborepo CLI:

```bash
npm install -g turbo
```

2. Login:

```bash
turbo login
```

3. Link project:

```bash
turbo link
```

4. حالا cache بین تمام اعضای تیم به اشتراک گذاشته می‌شود.

## Task Dependencies

### مثال: Frontend به Backend وابسته است

```json
{
  "pipeline": {
    "build": {
      "dependsOn": ["^build"]
    },
    "dev": {
      "dependsOn": ["^build"]
    }
  }
}
```

این یعنی:
- قبل از build frontend، ابتدا backend build می‌شود
- قبل از dev frontend، ابتدا backend build می‌شود

## Filtering

اجرای task فقط برای یک package خاص:

```bash
turbo build --filter=@octopus/backend
turbo dev --filter=@octopus/frontend
```

اجرای task برای یک package و dependencies آن:

```bash
turbo build --filter=@octopus/frontend...
```

## Environment Variables

متغیرهای محیطی که باید در cache در نظر گرفته شوند:

```json
{
  "globalDependencies": ["**/.env.*local"]
}
```

## Best Practices

1. **Outputs را مشخص کنید**: همیشه outputs را در turbo.json مشخص کنید
2. **Dependencies را تعریف کنید**: وابستگی‌های tasks را با `dependsOn` مشخص کنید
3. **Cache Strategy**: تصمیم بگیرید کدام tasks باید cache شوند
4. **Remote Cache**: برای تیم‌های بزرگ از remote cache استفاده کنید
5. **Parallel Execution**: Turborepo به صورت خودکار tasks را به صورت موازی اجرا می‌کند

## Troubleshooting

### Cache نمی‌شود

- مطمئن شوید که `outputs` درست تعریف شده است
- بررسی کنید که `cache: false` تنظیم نشده باشد

### Tasks به ترتیب اشتباه اجرا می‌شوند

- `dependsOn` را بررسی کنید
- از `^` برای dependencies استفاده کنید

### Build کند است

- از remote cache استفاده کنید
- `outputs` را بهینه کنید
- از filtering برای build فقط packages مورد نیاز استفاده کنید

