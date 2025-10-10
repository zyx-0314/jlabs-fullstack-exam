# API Documentation

## Base URL
```
http://localhost:8090/api
```

## Authentication

The API uses Laravel's built-in session authentication. After successful login, subsequent requests will use session cookies for authentication.

## Endpoints

### 🔓 Public Endpoints

#### Login
**POST** `/login`

Authenticate a user and create a session.

**Request:**
```json
{
    "email": "string (required, email format)",
    "password": "string (required, min: 6 characters)"
}
```

**Example Request:**
```json
{
    "email": "admin@example.com",
    "password": "password123"
}
```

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

**Validation Error Response (422):**
```json
{
    "message": "The given data was invalid.",
    "errors": {
        "email": ["The email field is required."],
        "password": ["The password field is required."]
    }
}
```

---

### 🔐 Protected Endpoints

*All protected endpoints require authentication. Include session cookies in requests.*

#### Get Current User
**GET** `/me`

Get the authenticated user's information.

**Success Response (200):**
```json
{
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
    "message": "User not authenticated"
}
```

---

#### Get User Profile
**GET** `/user`

Alternative endpoint to get the authenticated user's information.

**Success Response (200):**
```json
{
    "id": 1,
    "first_name": "System",
    "middle_name": null,
    "last_name": "Admin",
    "email": "admin@example.com",
    "email_verified": false,
    "role": "admin",
    "created_at": "2025-10-10T10:00:00.000000Z",
    "updated_at": "2025-10-10T10:00:00.000000Z"
}
```

---

#### Logout
**POST** `/logout`

Log out the authenticated user and destroy the session.

**Success Response (200):**
```json
{
    "message": "Logout successful"
}
```

## Testing with cURL

### Login
```bash
curl -X POST http://localhost:8090/api/login \
  -H "Content-Type: application/json" \
  -H "Accept: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }' \
  -c cookies.txt
```

### Get Current User (with saved cookies)
```bash
curl -X GET http://localhost:8090/api/me \
  -H "Accept: application/json" \
  -b cookies.txt
```

### Logout
```bash
curl -X POST http://localhost:8090/api/logout \
  -H "Accept: application/json" \
  -b cookies.txt
```

## Testing with Postman

1. **Login Request:**
   - Method: `POST`
   - URL: `http://localhost:8090/api/login`
   - Headers: `Content-Type: application/json`
   - Body (raw JSON):
     ```json
     {
         "email": "admin@example.com",
         "password": "password123"
     }
     ```

2. **For Protected Routes:**
   - Postman automatically handles cookies after login
   - Or manually copy session cookies from login response

## Default Users

The following users are available after running the seeder:

| Email | Password | Role | Name |
|-------|----------|------|------|
| `admin@example.com` | `password123` | admin | System Admin |
| `user@example.com` | `password123` | user | John Doe |

## Error Codes

| Code | Description |
|------|-------------|
| 200 | Success |
| 401 | Unauthorized (invalid credentials or not authenticated) |
| 422 | Validation Error (invalid request data) |
| 500 | Internal Server Error |

## Response Format

All responses follow a consistent JSON format:

**Success Response:**
```json
{
    "message": "Success message",
    "user": { /* user object */ },
    "data": { /* additional data */ }
}
```

**Error Response:**
```json
{
    "message": "Error message",
    "errors": {
        "field": ["Error description"]
    }
}
```