# Development Setup Guide

## Docker Environment

### Services Overview

| Service | Container | Port | Purpose |
|---------|-----------|------|---------|
| Frontend | `frontend` | 8000:3000 | Next.js development server |
| Backend | `nginx` + `php` | 8090:80 | Laravel API with Nginx proxy |
| Database | `postgres` | 5432:5432 | PostgreSQL database |

### Quick Start

1. **Build and start all services:**
```bash
docker compose up -d --build
```

2. **Run database migrations:**
```bash
docker compose exec php php artisan migrate
```

3. **Access applications:**
   - Frontend: http://localhost:8000 (Next.js welcome page)
   - Backend: http://localhost:8090 (Laravel welcome page)

### What to Expect

#### Frontend (Port 8000)
- Next.js application with TypeScript
- Tailwind CSS for styling
- shadcn/ui component library
- Hot-reload enabled for development
- Default Next.js welcome page initially

#### Backend (Port 8090)
- Laravel framework with PHP
- Nginx web server as reverse proxy
- PostgreSQL database connection
- Laravel welcome page initially
- API endpoints available at `/api/*`

#### Database (Port 5432)
- PostgreSQL 15 Alpine
- Database: `app`
- Username: `app`
- Password: `app`
- Health checks enabled

### Development Features

- **Hot Reload**: Both frontend and backend support live code changes
- **Volume Mounting**: Source code is mounted for real-time updates
- **Database Persistence**: Data persists between container restarts
- **Watch Mode**: Automatic rebuilds when package files change

### Useful Commands

```bash
# View logs
docker compose logs -f

# Stop services
docker compose down

# Rebuild specific service
docker compose up -d --build frontend

# Access container shell
docker compose exec php bash
docker compose exec frontend sh

# Database operations
docker compose exec php php artisan migrate
docker compose exec php php artisan db:seed
```

### Environment Configuration

- Frontend connects to backend via `NEXT_PUBLIC_API_URL=http://localhost:8090/api`
- Laravel configured for PostgreSQL connection
- Development environment optimized for local development