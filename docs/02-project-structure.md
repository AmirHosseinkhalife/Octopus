# ساختار پروژه

این مستند ساختار کامل پروژه Octopus را توضیح می‌دهد.

## ساختار کلی

```
octopus/
├── apps/                    # اپلیکیشن‌های اصلی
│   ├── backend/            # NestJS Backend
│   └── frontend/           # Next.js Frontend
├── packages/               # پکیج‌های مشترک
│   ├── shared-types/       # Type definitions مشترک
│   ├── shared-utils/      # Utility functions مشترک
│   └── shared-config/     # Configuration مشترک
├── docs/                   # مستندات پروژه
├── package.json           # Root package.json
├── turbo.json             # Turborepo configuration
├── tsconfig.json          # Root TypeScript config
└── README.md              # فایل README اصلی
```

## Backend Structure (NestJS)

```
apps/backend/
├── src/
│   ├── main.ts            # Entry point
│   ├── app.module.ts      # Root module
│   ├── app.controller.ts  # Root controller
│   ├── app.service.ts     # Root service
│   ├── health/            # Health check module
│   │   ├── health.module.ts
│   │   └── health.controller.ts
│   └── ...                # سایر modules
├── test/                  # Test files
├── dist/                  # Build output
├── package.json
├── tsconfig.json
└── nest-cli.json
```

### ساختار پیشنهادی برای Modules

هر module باید شامل موارد زیر باشد:

```
module-name/
├── module-name.module.ts
├── module-name.controller.ts
├── module-name.service.ts
├── module-name.entity.ts      # برای TypeORM
├── dto/                       # Data Transfer Objects
│   ├── create-module-name.dto.ts
│   └── update-module-name.dto.ts
└── module-name.spec.ts        # Unit tests
```

## Frontend Structure (Next.js)

```
apps/frontend/
├── src/
│   ├── app/                # App Router (Next.js 13+)
│   │   ├── layout.tsx      # Root layout
│   │   ├── page.tsx        # Home page
│   │   ├── globals.css     # Global styles
│   │   └── ...             # سایر pages
│   ├── components/         # React components
│   │   └── HealthCheck.tsx
│   ├── lib/                # Utility libraries
│   │   └── api.ts          # API client
│   └── hooks/              # Custom React hooks
├── public/                 # Static files
├── .next/                  # Build output
├── package.json
└── tsconfig.json
```

### ساختار پیشنهادی برای Components

```
components/
├── ui/                     # UI components (buttons, inputs, etc.)
├── layout/                 # Layout components
├── features/               # Feature-specific components
└── common/                 # Common/shared components
```

## Shared Packages

### shared-types

Type definitions مشترک بین frontend و backend:

```typescript
// مثال استفاده
import { ApiResponse, HealthStatus } from '@octopus/shared-types';
```

### shared-utils

Utility functions مشترک:

```typescript
// مثال استفاده
import { formatDate, debounce } from '@octopus/shared-utils';
```

### shared-config

Configuration files مشترک (ESLint, Prettier, etc.)

## Best Practices

1. **Separation of Concerns**: هر module/component باید یک مسئولیت داشته باشد
2. **DRY Principle**: از shared packages برای کدهای تکراری استفاده کنید
3. **Type Safety**: همیشه از TypeScript types استفاده کنید
4. **Naming Conventions**: 
   - Files: kebab-case (my-component.tsx)
   - Components: PascalCase (MyComponent)
   - Functions/Variables: camelCase (myFunction)
5. **Folder Organization**: فایل‌ها را بر اساس feature یا type سازماندهی کنید

