# راهنمای نصب Playwright Browsers

## مشکل

اگر با خطای زیر مواجه شدید:
```
browserType.launch: Executable doesn't exist
```

این یعنی Playwright browsers نصب نشده‌اند.

## راه‌حل 1: نصب با Playwright CLI (توصیه می‌شود)

```bash
cd apps/backend
pnpm exec playwright install chromium
```

یا برای نصب تمام browsers:
```bash
pnpm exec playwright install
```

## راه‌حل 2: استفاده از Chrome نصب شده در سیستم

اگر نمی‌توانید browsers را دانلود کنید (مثلاً به دلیل محدودیت جغرافیایی)، می‌توانید از Chrome نصب شده در سیستم استفاده کنید.

کد به صورت خودکار سعی می‌کند از Chrome سیستم استفاده کند اگر chromium-headless-shell موجود نباشد.

## راه‌حل 3: دانلود دستی

اگر دستور `playwright install` کار نمی‌کند:

1. به [Playwright Releases](https://github.com/microsoft/playwright/releases) بروید
2. فایل مناسب را دانلود کنید
3. در مسیر `%LOCALAPPDATA%\ms-playwright` قرار دهید

## بررسی نصب

برای بررسی اینکه browsers نصب شده‌اند:

```bash
pnpm exec playwright install --dry-run
```

## نکات

- برای production، حتماً browsers را نصب کنید
- در development، می‌توانید از Chrome سیستم استفاده کنید
- اگر از VPN استفاده می‌کنید، ممکن است مشکل دانلود حل شود

