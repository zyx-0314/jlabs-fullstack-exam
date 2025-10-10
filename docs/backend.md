# Backend Documentation

## Overview

The backend is built with Laravel 12 and uses Docker for containerization. It provides authentication APIs and user management functionality.

## ✅ Implemented Features

### 1. Laravel Sanctum Installation

Laravel Sanctum has been installed and configured for API authentication.

**Package Details:**
- **Package**: `laravel/sanctum: ^4.0`
- **Purpose**: Provides lightweight authentication system for SPAs, mobile applications, and simple token-based APIs
- **Configuration**: Sanctum is registered in the application service providers

### 2. Database Setup

The application uses PostgreSQL as the database with the following configuration:

**Database Tables:**

#### Users Table
- `id` - Primary key
- `first_name` - User's first name
- `middle_name` - User's middle name (nullable)
- `last_name` - User's last name
- `email` - Unique email address
- `email_verified` - Boolean flag for email verification
- `password` - Hashed password
- `role` - User role (admin, user, etc.)
- `remember_token` - For "remember me" functionality
- `deleted_at` - Soft deletes timestamp
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

#### Additional Tables
- `password_reset_tokens` - For password reset functionality
- `sessions` - For session management
- `cache` - Laravel cache storage
- `jobs` - Queue jobs
- `search_histories` - User search history
- `personal_access_tokens` - Sanctum tokens

### 3. Database Seeding

Database seeding has been implemented to populate initial data.

**UserSeeder Features:**
- Creates default admin user
- Creates sample regular users
- Uses proper password hashing
- Sets appropriate user roles

**Default Admin Credentials:**
- **Email**: `admin@example.com`
- **Password**: `password123`
- **Role**: `admin`

**Seeding Commands:**
```bash
# Run migrations and seed
docker compose exec php php artisan migrate:fresh --seed

# Run only seeders
docker compose exec php php artisan db:seed
```

### 4. Authentication API Endpoint

#### Login Endpoint

**URL**: `http://localhost:8090/api/login`  
**Method**: `POST`  
**Content-Type**: `application/json`

**Request Body:**
```json
{
    "email": "admin@example.com",
    "password": "password123"
}
```

**Validation Rules:**
- `email`: Required, must be valid email format
- `password`: Required, minimum 6 characters

**Success Response (200):**
```json
{
    "message": "Login successful",
    "user": {
        "id": 1,
        "first_name": "System",
        "middle_name": null,
        "last_name": "Admin",
        "email": "admin@example.com",
        "email_verified": false,
        "role": "admin"
    }
}
```

**Error Response (401):**
```json
{
    "message": "The provided credentials are incorrect.",
    "errors": {
        "email": ["The provided credentials are incorrect."]
    }
}
```

### 5. Additional API Endpoints

#### Get Current User
**URL**: `http://localhost:8090/api/me`  
**Method**: `GET`  
**Authentication**: Required

#### Logout
**URL**: `http://localhost:8090/api/logout`  
**Method**: `POST`  
**Authentication**: Required

#### Get User Profile
**URL**: `http://localhost:8090/api/user`  
**Method**: `GET`  
**Authentication**: Required

## 🧪 Testing

### Postman Testing

The login endpoint has been successfully tested using Postman:

**Test Configuration:**
- **URL**: `http://localhost:8090/api/login`
- **Method**: `POST`
- **Headers**: `Content-Type: application/json`
- **Body**: 
  ```json
  {
      "email": "admin@example.com",
      "password": "password123"
  }
  ```

**Test Results**: ✅ Success - Returns 200 status with user data

### Manual Testing Steps

1. Start the application:
   ```bash
   docker compose up -d --build
   ```

2. Run migrations and seeding:
   ```bash
   docker compose exec php php artisan migrate:fresh --seed
   ```

3. Test login endpoint using curl:
   ```bash
   curl -X POST http://localhost:8090/api/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@example.com","password":"password123"}'
   ```

## 🔧 Configuration

### Environment Variables

The following environment variables are configured for the application:

- `DB_CONNECTION=pgsql`
- `DB_HOST=postgres`
- `DB_PORT=5432`
- `DB_DATABASE=jlabs_exam`
- `DB_USERNAME=postgres`
- `DB_PASSWORD=password`

### Docker Configuration

The backend runs in a Docker container with:
- **PHP**: 8.2
- **Laravel**: 12.0
- **Database**: PostgreSQL
- **Web Server**: Nginx
- **Port**: 8090

## 📁 File Structure

```
backend/
├── app/
│   ├── Http/
│   │   └── Controllers/
│   │       └── AuthController.php    # Authentication logic
│   └── Models/
│       └── User.php                  # User model
├── database/
│   ├── migrations/
│   │   └── 0001_01_01_000000_create_users_table.php
│   └── seeders/
│       ├── DatabaseSeeder.php        # Main seeder
│       └── UserSeeder.php           # User data seeder
├── routes/
│   └── api.php                      # API routes definition
└── composer.json                    # Dependencies including Sanctum
```

## 🚀 Next Steps

Suggested next implementations:
1. Token-based authentication using Sanctum tokens
2. Email verification functionality
3. Password reset functionality
4. User registration endpoint
5. Role-based access control
6. API rate limiting
7. API documentation with Swagger/OpenAPI

## 🐛 Troubleshooting

### Common Issues

1. **Database Connection Error**
   - Ensure PostgreSQL container is running
   - Check environment variables
   - Verify database credentials

2. **Migration Errors**
   - Run `docker compose exec php php artisan migrate:fresh`
   - Check for table conflicts

3. **Seeding Issues**
   - Ensure migrations are run first
   - Check UserSeeder for data conflicts

### Logs

View Laravel logs:
```bash
docker compose exec php tail -f storage/logs/laravel.log
```