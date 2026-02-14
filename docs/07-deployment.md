# راهنمای Deployment

این مستند راهنمای deploy کردن پروژه Octopus است.

## Deployment Options

### Frontend (Next.js)

#### Vercel (پیشنهادی)

1. **Install Vercel CLI**:

```bash
npm install -g vercel
```

2. **Login**:

```bash
vercel login
```

3. **Deploy**:

```bash
cd apps/frontend
vercel
```

یا از طریق GitHub:
- پروژه را به GitHub push کنید
- در Vercel dashboard، پروژه را import کنید
- Root directory را `apps/frontend` تنظیم کنید
- Environment variables را اضافه کنید

#### Environment Variables در Vercel

```
NEXT_PUBLIC_API_URL=https://your-backend-url.com/api
```

#### Docker

ایجاد `Dockerfile`:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies only when needed
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/frontend/package.json ./apps/frontend/
COPY packages ./packages
RUN npm ci

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build --filter=@octopus/frontend

# Production image
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/apps/frontend/.next/standalone ./
COPY --from=builder /app/apps/frontend/.next/static ./apps/frontend/.next/static
COPY --from=builder /app/apps/frontend/public ./apps/frontend/public

EXPOSE 3199
ENV PORT 3199

CMD ["node", "apps/frontend/server.js"]
```

### Backend (NestJS)

#### Railway

1. **Install Railway CLI**:

```bash
npm install -g @railway/cli
```

2. **Login**:

```bash
railway login
```

3. **Initialize**:

```bash
cd apps/backend
railway init
```

4. **Deploy**:

```bash
railway up
```

#### Heroku

1. **Install Heroku CLI**
2. **Login**:

```bash
heroku login
```

3. **Create app**:

```bash
cd apps/backend
heroku create your-app-name
```

4. **Set environment variables**:

```bash
heroku config:set NODE_ENV=production
heroku config:set PORT=3099
```

5. **Deploy**:

```bash
git push heroku main
```

#### Docker

ایجاد `Dockerfile`:

```dockerfile
FROM node:18-alpine AS base

# Install dependencies
FROM base AS deps
WORKDIR /app
COPY package.json package-lock.json ./
COPY apps/backend/package.json ./apps/backend/
COPY packages ./packages
RUN npm ci

# Build
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpm build --filter=@octopus/backend

# Production
FROM base AS runner
WORKDIR /app
ENV NODE_ENV production
COPY --from=builder /app/apps/backend/dist ./dist
COPY --from=builder /app/apps/backend/package.json ./
COPY --from=builder /app/node_modules ./node_modules

EXPOSE 3099
CMD ["node", "dist/main"]
```

#### Docker Compose (Full Stack)

ایجاد `docker-compose.yml`:

```yaml
version: '3.8'

services:
  backend:
    build:
      context: .
      dockerfile: apps/backend/Dockerfile
    ports:
      - "3099:3099"
    environment:
      - NODE_ENV=production
      - PORT=3099
      - FRONTEND_URL=http://localhost:3199
    depends_on:
      - db

  frontend:
    build:
      context: .
      dockerfile: apps/frontend/Dockerfile
    ports:
      - "3199:3199"
    environment:
      - NEXT_PUBLIC_API_URL=http://localhost:3099/api
    depends_on:
      - backend

  db:
    image: postgres:15-alpine
    environment:
      - POSTGRES_DB=octopus
      - POSTGRES_USER=postgres
      - POSTGRES_PASSWORD=postgres
    volumes:
      - postgres_data:/var/lib/postgresql/data

volumes:
  postgres_data:
```

اجرا:

```bash
docker-compose up -d
```

## Environment Variables

### Backend Production

```env
NODE_ENV=production
PORT=3099
FRONTEND_URL=https://your-frontend-url.com
DATABASE_URL=postgresql://...
JWT_SECRET=your-secret-key
```

### Frontend Production

```env
NEXT_PUBLIC_API_URL=https://your-backend-url.com/api
```

## CI/CD

### GitHub Actions Example

ایجاد `.github/workflows/deploy.yml`:

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build --filter=@octopus/backend
      - name: Deploy to Railway
        run: |
          # Railway deployment commands
          
  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
        with:
          node-version: '18'
      - run: pnpm install --frozen-lockfile
      - run: pnpm build --filter=@octopus/frontend
      - name: Deploy to Vercel
        uses: amondnet/vercel-action@v20
        with:
          vercel-token: ${{ secrets.VERCEL_TOKEN }}
          vercel-org-id: ${{ secrets.ORG_ID }}
          vercel-project-id: ${{ secrets.PROJECT_ID }}
          working-directory: apps/frontend
```

## Monitoring

### Health Checks

Backend health check endpoint:

```
GET /api/health
```

می‌توانید از این endpoint برای monitoring استفاده کنید.

### Logging

برای production، از logging services استفاده کنید:
- **Sentry**: برای error tracking
- **LogRocket**: برای session replay
- **Datadog**: برای monitoring

## Security Checklist

- [ ] Environment variables را در production تنظیم کنید
- [ ] HTTPS را فعال کنید
- [ ] CORS را به درستی تنظیم کنید
- [ ] Rate limiting را اضافه کنید
- [ ] Authentication/Authorization را پیاده‌سازی کنید
- [ ] Database credentials را secure کنید
- [ ] Dependencies را به‌روز نگه دارید

## Performance Optimization

### Backend

- از caching استفاده کنید
- Database queries را بهینه کنید
- از compression استفاده کنید
- Load balancing را در نظر بگیرید

### Frontend

- از Next.js Image optimization استفاده کنید
- Code splitting را بهینه کنید
- از CDN استفاده کنید
- Static assets را cache کنید

