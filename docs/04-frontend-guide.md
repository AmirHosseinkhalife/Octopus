# راهنمای Frontend (Next.js)

این مستند راهنمای کامل توسعه Frontend با Next.js است.

## معماری Next.js

این پروژه از **App Router** (Next.js 13+) استفاده می‌کند که شامل:

- **Server Components**: به صورت پیش‌فرض
- **Client Components**: با `'use client'` directive
- **Server Actions**: برای mutations
- **API Routes**: در صورت نیاز

## ایجاد یک Page جدید

### Server Component Page

```typescript
// src/app/about/page.tsx
export default function AboutPage() {
  return (
    <div>
      <h1>About Us</h1>
      <p>This is the about page</p>
    </div>
  );
}
```

### Client Component Page

```typescript
// src/app/products/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { ProductList } from '@/components/ProductList';

export default function ProductsPage() {
  const [products, setProducts] = useState([]);

  useEffect(() => {
    // Fetch products
  }, []);

  return <ProductList products={products} />;
}
```

## ایجاد Component جدید

### Server Component

```typescript
// src/components/ServerComponent.tsx
import { fetchData } from '@/lib/api';

export async function ServerComponent() {
  const data = await fetchData(); // این در server اجرا می‌شود

  return <div>{data}</div>;
}
```

### Client Component

```typescript
// src/components/ClientComponent.tsx
'use client';

import { useState } from 'react';

export function ClientComponent() {
  const [count, setCount] = useState(0);

  return (
    <div>
      <p>Count: {count}</p>
      <button onClick={() => setCount(count + 1)}>Increment</button>
    </div>
  );
}
```

## API Calls

### استفاده از API Client

```typescript
// src/lib/api.ts
import axios from 'axios';

const apiClient = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3099/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export default apiClient;
```

### مثال استفاده

```typescript
'use client';

import { useEffect, useState } from 'react';
import apiClient from '@/lib/api';

interface User {
  id: string;
  name: string;
  email: string;
}

export function UsersList() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const response = await apiClient.get<User[]>('/users');
        setUsers(response.data);
      } catch (error) {
        console.error('Error fetching users:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <ul>
      {users.map(user => (
        <li key={user.id}>{user.name}</li>
      ))}
    </ul>
  );
}
```

## Custom Hooks

### مثال Hook برای API Calls

```typescript
// src/hooks/useUsers.ts
import { useState, useEffect } from 'react';
import apiClient from '@/lib/api';

interface User {
  id: string;
  name: string;
  email: string;
}

export function useUsers() {
  const [users, setUsers] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        setLoading(true);
        const response = await apiClient.get<User[]>('/users');
        setUsers(response.data);
        setError(null);
      } catch (err) {
        setError('Failed to fetch users');
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUsers();
  }, []);

  return { users, loading, error };
}
```

استفاده:

```typescript
'use client';

import { useUsers } from '@/hooks/useUsers';

export function UsersPage() {
  const { users, loading, error } = useUsers();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {users.map(user => (
        <div key={user.id}>{user.name}</div>
      ))}
    </div>
  );
}
```

## Styling با Tailwind CSS

Tailwind CSS به صورت پیش‌فرض نصب شده است:

```typescript
export function Button() {
  return (
    <button className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
      Click me
    </button>
  );
}
```

### Custom Classes

می‌توانید در `globals.css` کلاس‌های سفارشی اضافه کنید:

```css
@layer components {
  .btn-primary {
    @apply px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600;
  }
}
```

## State Management

### استفاده از React Context

```typescript
// src/contexts/UserContext.tsx
'use client';

import { createContext, useContext, useState, ReactNode } from 'react';

interface User {
  id: string;
  name: string;
}

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);

  return (
    <UserContext.Provider value={{ user, setUser }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  const context = useContext(UserContext);
  if (context === undefined) {
    throw new Error('useUser must be used within a UserProvider');
  }
  return context;
}
```

استفاده در `layout.tsx`:

```typescript
import { UserProvider } from '@/contexts/UserContext';

export default function RootLayout({ children }) {
  return (
    <html>
      <body>
        <UserProvider>
          {children}
        </UserProvider>
      </body>
    </html>
  );
}
```

## Form Handling

### مثال با React Hook Form

نصب:

```bash
pnpm add react-hook-form
```

استفاده:

```typescript
'use client';

import { useForm } from 'react-hook-form';
import apiClient from '@/lib/api';

interface FormData {
  name: string;
  email: string;
}

export function UserForm() {
  const { register, handleSubmit, formState: { errors } } = useForm<FormData>();

  const onSubmit = async (data: FormData) => {
    try {
      await apiClient.post('/users', data);
      alert('User created successfully!');
    } catch (error) {
      console.error('Error creating user:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      <input
        {...register('name', { required: 'Name is required' })}
        placeholder="Name"
      />
      {errors.name && <span>{errors.name.message}</span>}

      <input
        {...register('email', { 
          required: 'Email is required',
          pattern: {
            value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
            message: 'Invalid email address'
          }
        })}
        placeholder="Email"
      />
      {errors.email && <span>{errors.email.message}</span>}

      <button type="submit">Submit</button>
    </form>
  );
}
```

## Environment Variables

متغیرهای محیطی که با `NEXT_PUBLIC_` شروع می‌شوند در client در دسترس هستند:

```typescript
const apiUrl = process.env.NEXT_PUBLIC_API_URL;
```

برای متغیرهای server-only، از `process.env` بدون `NEXT_PUBLIC_` استفاده کنید (فقط در Server Components).

## Deployment

### Vercel

1. پروژه را به GitHub push کنید
2. در Vercel، پروژه را import کنید
3. Environment variables را تنظیم کنید
4. Deploy کنید

### Build برای Production

```bash
pnpm build
pnpm start
```

## Best Practices

1. **Server Components First**: تا جایی که ممکن است از Server Components استفاده کنید
2. **Client Components Only When Needed**: فقط برای interactivity از Client Components استفاده کنید
3. **Code Splitting**: Next.js به صورت خودکار code splitting انجام می‌دهد
4. **Image Optimization**: از `next/image` برای تصاویر استفاده کنید
5. **SEO**: از Metadata API برای SEO استفاده کنید

