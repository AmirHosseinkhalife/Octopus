# راهنمای Tailwind CSS

این پروژه از Tailwind CSS برای styling استفاده می‌کند.

## نصب و پیکربندی

Tailwind CSS قبلاً نصب و پیکربندی شده است. فایل‌های اصلی:

- `tailwind.config.ts` - تنظیمات Tailwind
- `postcss.config.js` - تنظیمات PostCSS
- `src/app/globals.css` - استایل‌های global

## استفاده

### کلاس‌های آماده

#### Buttons

```tsx
<button className="btn-primary">Primary Button</button>
<button className="btn-secondary">Secondary Button</button>
<button className="btn-outline">Outline Button</button>
```

#### Cards

```tsx
<div className="card">
  <h3>Card Title</h3>
  <p>Card content</p>
</div>

<div className="card-dark">
  <h3>Dark Card</h3>
  <p>Dark card content</p>
</div>
```

#### Inputs

```tsx
<input type="text" className="input" placeholder="Enter text..." />
```

### Colors

#### Primary Colors

```tsx
<div className="bg-primary-500 text-white">Primary 500</div>
<div className="bg-primary-600 text-white">Primary 600</div>
<div className="bg-primary-700 text-white">Primary 700</div>
```

#### Secondary Colors

```tsx
<div className="bg-secondary-500 text-white">Secondary 500</div>
<div className="bg-secondary-600 text-white">Secondary 600</div>
```

### Utilities

#### Container

```tsx
<div className="container-custom">
  Content with custom container
</div>
```

#### Gradients

```tsx
<div className="gradient-primary text-white">Primary Gradient</div>
<div className="gradient-secondary text-white">Secondary Gradient</div>
```

#### Animations

```tsx
<div className="animate-fade-in">Fade in animation</div>
<div className="animate-slide-up">Slide up animation</div>
<div className="animate-slide-down">Slide down animation</div>
```

## Dark Mode

پروژه از dark mode پشتیبانی می‌کند:

```tsx
// استفاده از dark: prefix
<div className="bg-white dark:bg-secondary-900">
  Content
</div>
```

## Customization

برای تغییر theme، فایل `tailwind.config.ts` را ویرایش کنید:

```typescript
theme: {
  extend: {
    colors: {
      // اضافه کردن رنگ‌های جدید
    },
    spacing: {
      // اضافه کردن spacing های جدید
    },
  },
}
```

## Best Practices

1. **از utility classes استفاده کنید** - به جای CSS custom
2. **از responsive prefixes استفاده کنید** - `md:`, `lg:`, etc.
3. **از dark mode استفاده کنید** - `dark:` prefix
4. **از component classes استفاده کنید** - `.btn`, `.card`, etc.

## منابع

- [Tailwind CSS Documentation](https://tailwindcss.com/docs)
- [Tailwind UI Components](https://tailwindui.com/)
- [Heroicons](https://heroicons.com/)

