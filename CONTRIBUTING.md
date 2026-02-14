# راهنمای مشارکت

از مشارکت شما در پروژه Octopus خوشحالیم! این راهنما به شما کمک می‌کند تا به بهترین شکل مشارکت کنید.

## شروع کار

1. پروژه را fork کنید
2. repository را clone کنید:

```bash
git clone https://github.com/your-username/octopus.git
cd octopus
```

3. Branch جدید ایجاد کنید:

```bash
git checkout -b feature/your-feature-name
```

## Development Workflow

1. **نصب وابستگی‌ها**:

```bash
pnpm install
```

2. **اجرای پروژه**:

```bash
pnpm dev
```

3. **تست‌ها را اجرا کنید**:

```bash
pnpm test
```

4. **Lint و Format**:

```bash
pnpm lint
pnpm format
```

## Commit Messages

از conventional commits استفاده کنید:

- `feat`: اضافه کردن feature جدید
- `fix`: رفع باگ
- `docs`: تغییرات در مستندات
- `style`: تغییرات در formatting
- `refactor`: refactoring کد
- `test`: اضافه یا تغییر تست‌ها
- `chore`: تغییرات در build process یا tools

مثال:

```
feat(backend): add user authentication
fix(frontend): resolve login form validation
docs: update API documentation
```

## Pull Request Process

1. مطمئن شوید که تمام تست‌ها pass می‌شوند
2. مطمئن شوید که lint errors وجود ندارد
3. یک PR واضح با توضیحات کامل ایجاد کنید
4. Code review را منتظر بمانید

## Code Standards

- از TypeScript استفاده کنید
- از ESLint و Prettier پیروی کنید
- تست‌ها را برای کد جدید بنویسید
- مستندات را به‌روز کنید

## سوالات

اگر سوالی دارید، لطفاً issue ایجاد کنید.

