# JLabs Full Stack Exam

A full-stack application built with Laravel (backend) and Next.js (frontend) using Docker for containerization.

## 🚀 Quick Start

### Prerequisites
- Docker Desktop
- Git

### Setup & Run

1. Clone the repository:
```bash
git clone https://github.com/zyx-0314/jlabs-fullstack-exam
cd jlabs-fullstack-exam
```

2. Start the application:
```bash
docker compose up -d --build
```

3. Run database migrations:
```bash
docker compose exec php php artisan migrate
```

4. Access the site

- Frontend (Next.js): http://localhost:8000
- Backend API (Laravel): http://localhost:8090

5. Demo users (pre-seeded)

- System Admin — admin@example.com / password123  (role: admin)
- John Doe — john@example.com / password123  (role: client)
- Jane Smith — jane@example.com / password123  (role: client)

6. Search IPs

- Open the Search page in the frontend to lookup IP geolocation information.
- You can click any of the example IPs shown on the page, or enter your own IPv4/IPv6 address and press Search.
- Each search result is saved to the backend and appears in the History list.

7. View search history

- Open the History page to see all saved searches, including IP, timestamp, and geolocation data.

8. Manage history

- Use the action buttons on each history record to delete it or re-open/view its details.
- If you reset the database and re-run the seeders, the three demo users and any example history will be restored.

Other commands:

- Reset the database
```bash
docker compose exec php php artisan migrate:fresh
```

- Reset and seed
```bash
docker compose exec php php artisan migrate:fresh --seed
```

## 🌐 Application URLs

| Service | URL | Description |
|---------|-----|-------------|
| **Frontend** | http://localhost:8000 | Next.js application with Tailwind CSS & shadcn/ui |
| **Backend** | http://localhost:8090 | Laravel API with Nginx |
| **Database** | localhost:5432 | PostgreSQL database |

## 🏗️ Architecture

- **Frontend**: Next.js with TypeScript, Tailwind CSS, shadcn/ui components
- **Backend**: Laravel with PHP 8.x, Nginx web server, Laravel Sanctum authentication
- **Database**: PostgreSQL 15
- **Containerization**: Docker Compose with development hot-reload

## ✅ Implemented Features

### Backend (Laravel)
- ✅ Laravel Sanctum authentication installed
- ✅ PostgreSQL database with user management
- ✅ Database seeding with default admin user
- ✅ Authentication API endpoints
- ✅ Login endpoint: `POST http://localhost:8090/api/login`
- ✅ Protected routes with authentication middleware

### Default Credentials
- **Email**: `admin@example.com`
- **Password**: `password123`

## 📝 Development

The setup includes:
- Hot-reload for both frontend and backend
- Volume mounting for real-time code changes
- Database persistence
- Development environment configuration

## 📚 Documentation

- [Backend Documentation](docs/backend.md) - Detailed backend implementation
- [Setting Up Guide](docs/setting-up.md) - Development setup instructions