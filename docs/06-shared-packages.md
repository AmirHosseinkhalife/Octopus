# راهنمای Shared Packages

این مستند توضیح می‌دهد که چگونه از packages مشترک استفاده کنید.

## ساختار Shared Packages

```
packages/
├── shared-types/      # Type definitions مشترک
├── shared-utils/      # Utility functions مشترک
└── shared-config/     # Configuration files مشترک
```

## shared-types

این package شامل type definitions مشترک بین frontend و backend است.

### استفاده در Backend

```typescript
// apps/backend/src/users/users.controller.ts
import { ApiResponse } from '@octopus/shared-types';

@Get()
async findAll(): Promise<ApiResponse<User[]>> {
  const users = await this.usersService.findAll();
  return {
    success: true,
    data: users,
  };
}
```

### استفاده در Frontend

```typescript
// apps/frontend/src/components/UsersList.tsx
import { ApiResponse } from '@octopus/shared-types';

const response: ApiResponse<User[]> = await apiClient.get('/users');
```

### اضافه کردن Type جدید

1. فایل را در `packages/shared-types/src/` ایجاد کنید:

```typescript
// packages/shared-types/src/user.types.ts
export interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}
```

2. Export کنید در `index.ts`:

```typescript
// packages/shared-types/src/index.ts
export * from './user.types';
```

3. Build کنید:

```bash
cd packages/shared-types
npm run build
```

## shared-utils

این package شامل utility functions مشترک است.

### استفاده

```typescript
// در Backend یا Frontend
import { formatDate, debounce } from '@octopus/shared-utils';

// Format date
const formatted = formatDate(new Date());

// Debounce function
const debouncedSearch = debounce((query: string) => {
  // search logic
}, 300);
```

### اضافه کردن Utility جدید

1. فایل را در `packages/shared-utils/src/` ایجاد کنید:

```typescript
// packages/shared-utils/src/string.utils.ts
export function capitalize(str: string): string {
  return str.charAt(0).toUpperCase() + str.slice(1);
}
```

2. Export کنید:

```typescript
// packages/shared-utils/src/index.ts
export * from './string.utils';
```

3. Build کنید:

```bash
cd packages/shared-utils
npm run build
```

## shared-config

این package شامل configuration files مشترک است.

### استفاده

می‌توانید از این package برای اشتراک‌گذاری:
- ESLint configs
- Prettier configs
- Jest configs
- TypeScript configs

## Build و Watch

### Build یک Package

```bash
cd packages/shared-types
pnpm build
```

### Watch Mode (برای development)

```bash
cd packages/shared-types
pnpm dev
```

این دستور package را در watch mode قرار می‌دهد و با هر تغییر، rebuild می‌کند.

## استفاده در Apps

### Backend

در `apps/backend/package.json`:

```json
{
  "dependencies": {
    "@octopus/shared-types": "workspace:*",
    "@octopus/shared-utils": "workspace:*"
  }
}
```

### Frontend

در `apps/frontend/package.json`:

```json
{
  "dependencies": {
    "@octopus/shared-types": "workspace:*",
    "@octopus/shared-utils": "workspace:*"
  }
}
```

`workspace:*` یعنی از نسخه local workspace استفاده می‌شود.

## Best Practices

1. **Type Safety**: همیشه از shared-types برای types مشترک استفاده کنید
2. **DRY Principle**: کدهای تکراری را در shared-utils قرار دهید
3. **Versioning**: در صورت نیاز، versioning را مدیریت کنید
4. **Documentation**: هر function/type را document کنید
5. **Testing**: برای shared packages تست بنویسید

## ایجاد Package جدید

1. فولدر را ایجاد کنید:

```bash
mkdir -p packages/my-package/src
```

2. `package.json` ایجاد کنید:

```json
{
  "name": "@octopus/my-package",
  "version": "1.0.0",
  "private": true,
  "main": "./dist/index.js",
  "types": "./dist/index.d.ts",
  "scripts": {
    "build": "tsc",
    "dev": "tsc --watch"
  }
}
```

3. `tsconfig.json` ایجاد کنید:

```json
{
  "extends": "../../tsconfig.json",
  "compilerOptions": {
    "outDir": "./dist",
    "rootDir": "./src"
  },
  "include": ["src/**/*"]
}
```

4. کد را بنویسید و در apps استفاده کنید.

