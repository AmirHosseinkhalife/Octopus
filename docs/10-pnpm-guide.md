# راهنمای pnpm

این مستند توضیح می‌دهد که چرا از pnpm استفاده می‌کنیم و چگونه از آن استفاده کنید.

## چرا pnpm؟

pnpm یک package manager سریع و کارآمد است که مزایای زیر را دارد:

### 1. سرعت بالا
- نصب سریع‌تر از npm و yarn
- استفاده از hard linking برای صرفه‌جویی در فضای دیسک

### 2. امنیت
- جلوگیری از دسترسی packages به dependencies دیگر (strict dependency resolution)
- جلوگیری از phantom dependencies

### 3. کارایی در Monorepo
- پشتیبانی عالی از workspaces
- مدیریت بهتر dependencies مشترک

### 4. صرفه‌جویی در فضا
- یک نسخه از هر package در store مرکزی نگهداری می‌شود
- hard links برای استفاده مجدد

## نصب pnpm

### روش 1: استفاده از Corepack (پیشنهادی)

Corepack در Node.js 16.9+ به صورت built-in است:

```bash
corepack enable
corepack prepare pnpm@latest --activate
```

### روش 2: استفاده از npm

```bash
npm install -g pnpm
```

### روش 3: استفاده از Homebrew (macOS)

```bash
brew install pnpm
```

### روش 4: استفاده از Scoop (Windows)

```bash
scoop install pnpm
```

## دستورات اصلی

### نصب Dependencies

```bash
# نصب تمام dependencies
pnpm install

# نصب یک package
pnpm add <package-name>

# نصب dev dependency
pnpm add -D <package-name>

# نصب در یک workspace خاص
pnpm add <package-name> --filter @octopus/backend
```

### حذف Packages

```bash
# حذف یک package
pnpm remove <package-name>

# حذف از workspace خاص
pnpm remove <package-name> --filter @octopus/frontend
```

### اجرای Scripts

```bash
# اجرای script از root
pnpm dev
pnpm build
pnpm lint

# اجرای script در workspace خاص
pnpm --filter @octopus/backend dev
pnpm --filter @octopus/frontend build
```

### Filtering

pnpm از filtering برای اجرای دستورات در workspace های خاص استفاده می‌کند:

```bash
# اجرا در یک workspace
pnpm --filter @octopus/backend build

# اجرا در workspace و dependencies آن
pnpm --filter @octopus/frontend... build

# اجرا در تمام workspaces
pnpm -r build
```

## Workspace Configuration

فایل `pnpm-workspace.yaml` تعریف می‌کند که کدام فولدرها workspace هستند:

```yaml
packages:
  - 'apps/*'
  - 'packages/*'
```

## .npmrc Configuration

فایل `.npmrc` تنظیمات pnpm را تعریف می‌کند:

```
shamefully-hoist=false
strict-peer-dependencies=false
auto-install-peers=true
prefer-frozen-lockfile=true
```

### توضیح تنظیمات

- **shamefully-hoist=false**: جلوگیری از hoisting تمام dependencies
- **strict-peer-dependencies=false**: عدم خطا در peer dependencies
- **auto-install-peers=true**: نصب خودکار peer dependencies
- **prefer-frozen-lockfile=true**: استفاده از lockfile در CI/CD

## Lockfile

pnpm از `pnpm-lock.yaml` برای lock کردن نسخه‌های dependencies استفاده می‌کند.

**مهم**: همیشه `pnpm-lock.yaml` را commit کنید!

## Store

pnpm یک store مرکزی برای نگهداری packages دارد که معمولاً در:
- **macOS/Linux**: `~/.pnpm-store`
- **Windows**: `%LOCALAPPDATA%/pnpm-store`

می‌توانید location را تغییر دهید:

```bash
pnpm config set store-dir /path/to/store
```

## Best Practices

### 1. استفاده از Frozen Lockfile در CI/CD

```bash
pnpm install --frozen-lockfile
```

### 2. استفاده از Filtering

```bash
# فقط build کردن frontend
pnpm build --filter @octopus/frontend
```

### 3. Clean Install

```bash
# پاک کردن و نصب مجدد
rm -rf node_modules pnpm-lock.yaml
pnpm install
```

### 4. Update Dependencies

```bash
# بررسی outdated packages
pnpm outdated

# به‌روزرسانی یک package
pnpm update <package-name>

# به‌روزرسانی همه
pnpm update
```

## Troubleshooting

### مشکل: Phantom Dependencies

**مشکل**: Package که در `package.json` نیست، import می‌شود.

**راه‌حل**: آن را به `package.json` اضافه کنید:

```bash
pnpm add <package-name>
```

### مشکل: Peer Dependencies

**مشکل**: خطای peer dependencies.

**راه‌حل**: در `.npmrc` تنظیم کنید:

```
strict-peer-dependencies=false
auto-install-peers=true
```

### مشکل: Store Corruption

**راه‌حل**: Store را پاک کنید:

```bash
pnpm store prune
```

## Migration از npm/yarn

اگر پروژه قبلی از npm استفاده می‌کرد:

1. `package-lock.json` یا `yarn.lock` را حذف کنید
2. `node_modules` را حذف کنید
3. `pnpm install` را اجرا کنید

```bash
rm -rf node_modules package-lock.json yarn.lock
pnpm install
```

## منابع بیشتر

- [pnpm Documentation](https://pnpm.io/)
- [pnpm GitHub](https://github.com/pnpm/pnpm)
- [Why pnpm?](https://pnpm.io/motivation)

