# Best Practices

این مستند شامل بهترین روش‌های توسعه در پروژه Octopus است.

## Code Style

### TypeScript

1. **همیشه types را مشخص کنید**:

```typescript
// ❌ Bad
function getUser(id) {
  return users.find(u => u.id === id);
}

// ✅ Good
function getUser(id: string): User | undefined {
  return users.find(u => u.id === id);
}
```

2. **از `any` استفاده نکنید**:

```typescript
// ❌ Bad
function processData(data: any) {
  // ...
}

// ✅ Good
function processData(data: UserData) {
  // ...
}
```

3. **از Interface برای object shapes استفاده کنید**:

```typescript
// ✅ Good
interface User {
  id: string;
  name: string;
  email: string;
}
```

### Naming Conventions

- **Files**: kebab-case (`user-service.ts`)
- **Components**: PascalCase (`UserProfile.tsx`)
- **Functions/Variables**: camelCase (`getUserById`)
- **Constants**: UPPER_SNAKE_CASE (`MAX_RETRY_COUNT`)
- **Types/Interfaces**: PascalCase (`UserData`)

## Backend Best Practices

### 1. Module Organization

```typescript
// ✅ Good: هر module یک مسئولیت دارد
@Module({
  imports: [TypeOrmModule.forFeature([User])],
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}
```

### 2. DTO Validation

```typescript
// ✅ Good: همیشه از DTOs و validation استفاده کنید
export class CreateUserDto {
  @IsString()
  @MinLength(3)
  name: string;

  @IsEmail()
  email: string;
}
```

### 3. Error Handling

```typescript
// ✅ Good: از NestJS exceptions استفاده کنید
@Get(':id')
async findOne(@Param('id') id: string) {
  const user = await this.usersService.findOne(id);
  if (!user) {
    throw new NotFoundException(`User with ID ${id} not found`);
  }
  return user;
}
```

### 4. Service Layer

```typescript
// ✅ Good: منطق کسب‌وکار در service layer
@Injectable()
export class UsersService {
  async create(createUserDto: CreateUserDto): Promise<User> {
    // Business logic here
    return this.userRepository.save(createUserDto);
  }
}
```

### 5. Environment Variables

```typescript
// ✅ Good: از ConfigService استفاده کنید
constructor(
  private configService: ConfigService,
) {
  const dbHost = this.configService.get<string>('DB_HOST');
}
```

## Frontend Best Practices

### 1. Component Structure

```typescript
// ✅ Good: Server Component اول، Client Component فقط در صورت نیاز
// Server Component
export default function UsersPage() {
  return <UsersList />;
}

// Client Component (فقط برای interactivity)
'use client';
export function UsersList() {
  const [users, setUsers] = useState([]);
  // ...
}
```

### 2. Custom Hooks

```typescript
// ✅ Good: منطق تکراری را در hooks قرار دهید
export function useUsers() {
  const [users, setUsers] = useState([]);
  // ...
  return { users, loading, error };
}
```

### 3. Error Handling

```typescript
// ✅ Good: همیشه error handling داشته باشید
try {
  const response = await apiClient.get('/users');
  setUsers(response.data);
} catch (error) {
  setError('Failed to fetch users');
  console.error(error);
}
```

### 4. Loading States

```typescript
// ✅ Good: همیشه loading state را نشان دهید
if (loading) return <div>Loading...</div>;
if (error) return <div>Error: {error}</div>;
return <UsersList users={users} />;
```

### 5. Type Safety

```typescript
// ✅ Good: از types مشترک استفاده کنید
import { User } from '@octopus/shared-types';

const [users, setUsers] = useState<User[]>([]);
```

## Git Workflow

### Commit Messages

از conventional commits استفاده کنید:

```
feat: add user authentication
fix: resolve login issue
docs: update API documentation
refactor: improve code structure
test: add unit tests for users service
```

### Branch Strategy

- `main`: production-ready code
- `develop`: development branch
- `feature/*`: feature branches
- `fix/*`: bug fix branches

## Testing

### Unit Tests

```typescript
// ✅ Good: unit tests برای services
describe('UsersService', () => {
  it('should create a user', async () => {
    const user = await service.create(createUserDto);
    expect(user).toBeDefined();
    expect(user.name).toBe(createUserDto.name);
  });
});
```

### E2E Tests

```typescript
// ✅ Good: E2E tests برای critical flows
describe('User Flow', () => {
  it('should create and retrieve user', async () => {
    // Test implementation
  });
});
```

## Performance

### Backend

1. **Database Queries**: از indexes استفاده کنید
2. **Caching**: از Redis برای caching استفاده کنید
3. **Pagination**: همیشه pagination را پیاده‌سازی کنید

### Frontend

1. **Code Splitting**: از dynamic imports استفاده کنید
2. **Image Optimization**: از `next/image` استفاده کنید
3. **Lazy Loading**: components را lazy load کنید

## Security

1. **Environment Variables**: هرگز secrets را commit نکنید
2. **Input Validation**: همیشه input را validate کنید
3. **Authentication**: از JWT یا OAuth استفاده کنید
4. **HTTPS**: همیشه از HTTPS استفاده کنید
5. **CORS**: CORS را به درستی تنظیم کنید

## Documentation

1. **Code Comments**: برای منطق پیچیده comment بنویسید
2. **API Documentation**: از Swagger استفاده کنید
3. **README**: README را به‌روز نگه دارید
4. **Changelog**: تغییرات مهم را document کنید

## Code Review

1. **Small PRs**: PRs را کوچک نگه دارید
2. **Clear Description**: توضیحات واضح بنویسید
3. **Tests**: همیشه tests را اضافه کنید
4. **Documentation**: documentation را به‌روز کنید

