# راهنمای Backend (NestJS)

این مستند راهنمای کامل توسعه Backend با NestJS است.

## معماری NestJS

NestJS از معماری Modular استفاده می‌کند:

- **Modules**: واحدهای سازمانی که features را گروه‌بندی می‌کنند
- **Controllers**: درخواست‌های HTTP را handle می‌کنند
- **Services**: منطق کسب‌وکار را پیاده‌سازی می‌کنند
- **Providers**: dependency injection را فراهم می‌کنند

## ایجاد یک Module جدید

### استفاده از NestJS CLI

```bash
cd apps/backend
nest generate module users
nest generate controller users
nest generate service users
```

### ایجاد دستی

1. ایجاد فولدر module:

```bash
mkdir -p src/users
```

2. ایجاد `users.module.ts`:

```typescript
import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService], // اگر می‌خواهید در modules دیگر استفاده شود
})
export class UsersModule {}
```

3. ایجاد `users.controller.ts`:

```typescript
import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { CreateUserDto } from './dto/create-user.dto';

@ApiTags('Users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  @ApiOperation({ summary: 'Get all users' })
  findAll() {
    return this.usersService.findAll();
  }

  @Post()
  @ApiOperation({ summary: 'Create a new user' })
  create(@Body() createUserDto: CreateUserDto) {
    return this.usersService.create(createUserDto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get user by ID' })
  findOne(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }
}
```

4. ایجاد `users.service.ts`:

```typescript
import { Injectable } from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  private users = [];

  findAll() {
    return this.users;
  }

  findOne(id: string) {
    return this.users.find(user => user.id === id);
  }

  create(createUserDto: CreateUserDto) {
    const user = {
      id: Date.now().toString(),
      ...createUserDto,
    };
    this.users.push(user);
    return user;
  }
}
```

5. ایجاد DTO در `dto/create-user.dto.ts`:

```typescript
import { IsString, IsEmail, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateUserDto {
  @ApiProperty({ example: 'John Doe' })
  @IsString()
  @MinLength(3)
  name: string;

  @ApiProperty({ example: 'john@example.com' })
  @IsEmail()
  email: string;
}
```

6. اضافه کردن به `app.module.ts`:

```typescript
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    // ... other modules
    UsersModule,
  ],
  // ...
})
export class AppModule {}
```

## Validation

NestJS از `class-validator` برای validation استفاده می‌کند:

```typescript
import { IsString, IsNumber, Min, Max } from 'class-validator';

export class CreateProductDto {
  @IsString()
  name: string;

  @IsNumber()
  @Min(0)
  @Max(1000000)
  price: number;
}
```

Validation pipe در `main.ts` به صورت global تنظیم شده است.

## Error Handling

### ایجاد Custom Exception Filter

```typescript
import { ExceptionFilter, Catch, ArgumentsHost, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message,
    });
  }
}
```

استفاده در `main.ts`:

```typescript
app.useGlobalFilters(new HttpExceptionFilter());
```

## Database Integration

### TypeORM Example

1. نصب dependencies:

```bash
pnpm add @nestjs/typeorm typeorm pg
pnpm add -D @types/pg
```

2. تنظیم در `app.module.ts`:

```typescript
import { TypeOrmModule } from '@nestjs/typeorm';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: parseInt(process.env.DB_PORT),
      username: process.env.DB_USERNAME,
      password: process.env.DB_PASSWORD,
      database: process.env.DB_NAME,
      entities: [__dirname + '/**/*.entity{.ts,.js}'],
      synchronize: process.env.NODE_ENV !== 'production',
    }),
  ],
})
export class AppModule {}
```

3. ایجاد Entity:

```typescript
import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  name: string;

  @Column()
  email: string;
}
```

4. استفاده در Module:

```typescript
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],
  // ...
})
export class UsersModule {}
```

## Authentication & Authorization

### JWT Example

1. نصب dependencies:

```bash
pnpm add @nestjs/jwt @nestjs/passport passport passport-jwt
pnpm add -D @types/passport-jwt
```

2. ایجاد Auth Module:

```typescript
import { Module } from '@nestjs/common';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    PassportModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET,
      signOptions: { expiresIn: '7d' },
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
})
export class AuthModule {}
```

## Testing

### Unit Test Example

```typescript
import { Test, TestingModule } from '@nestjs/testing';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
```

اجرای تست‌ها:

```bash
pnpm test
pnpm test:watch
pnpm test:cov
```

## API Documentation (Swagger)

Swagger به صورت خودکار در `http://localhost:3099/api/docs` در دسترس است.

برای اضافه کردن documentation به endpoints:

```typescript
@ApiOperation({ summary: 'Create user' })
@ApiResponse({ status: 201, description: 'User created successfully' })
@ApiResponse({ status: 400, description: 'Bad request' })
@Post()
create(@Body() createUserDto: CreateUserDto) {
  return this.usersService.create(createUserDto);
}
```

## Environment Variables

همیشه از `@nestjs/config` برای مدیریت environment variables استفاده کنید:

```typescript
import { ConfigService } from '@nestjs/config';

constructor(private configService: ConfigService) {
  const dbHost = this.configService.get<string>('DB_HOST');
}
```

