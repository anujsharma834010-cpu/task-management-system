# Task Management System - Backend

A RESTful backend for managing personal tasks, built with Node.js, Express.js, PostgreSQL, and JWT authentication.

## Tech Stack
- **Node.js + Express.js** - server and routing
- **PostgreSQL** - relational database
- **JWT (jsonwebtoken)** - stateless authentication
- **bcryptjs** - password hashing
- **dotenv** - environment variable management

## Architecture Overview

```
Client → Express Router → (Auth Middleware, if protected) → Controller → PostgreSQL → Response
```

- **routes/** - defines URL endpoints and which controller function handles them
- **controllers/** - business logic (talks to the database, builds responses)
- **middleware/** - the JWT verification gatekeeper for protected routes
- **config/db.js** - PostgreSQL connection pool
- **db/schema.sql** - table definitions

## Database Schema

**users**
| column | type | notes |
|---|---|---|
| id | SERIAL PK | |
| name | VARCHAR(100) | |
| email | VARCHAR(150) | UNIQUE |
| password | VARCHAR(255) | bcrypt hash, never plain text |
| created_at | TIMESTAMP | default NOW() |

**tasks**
| column | type | notes |
|---|---|---|
| id | SERIAL PK | |
| user_id | INTEGER | FK → users.id, ON DELETE CASCADE |
| title | VARCHAR(150) | NOT NULL |
| description | TEXT | |
| status | VARCHAR(20) | CHECK: pending / in-progress / completed |
| priority | VARCHAR(10) | CHECK: low / medium / high |
| due_date | DATE | |
| created_at | TIMESTAMP | |
| updated_at | TIMESTAMP | |

One user → many tasks (one-to-many), enforced via foreign key. `ON DELETE CASCADE` means deleting a user auto-deletes their tasks.

## Authentication Flow

1. **Signup** (`POST /api/auth/signup`) - password is hashed with bcrypt (10 salt rounds) before being stored. Plain text password is never saved.
2. **Login** (`POST /api/auth/login`) - password compared against stored hash via `bcrypt.compare()`. On success, a JWT is signed containing `{ id, email }`, expiring per `JWT_EXPIRES_IN`.
3. **Protected requests** - client sends the JWT in the header: `Authorization: Bearer <token>`. The `authMiddleware.js` verifies the signature and expiry using `JWT_SECRET`, then attaches the decoded payload to `req.user` so controllers know who's making the request.
4. **Authorization** - every task query filters by `WHERE user_id = req.user.id`, so a valid token only ever grants access to that user's own tasks - never anyone else's.

## API Endpoints

### Auth (public)
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | /api/auth/signup | name, email, password | Register a new user |
| POST | /api/auth/login | email, password | Log in, returns JWT |

### Tasks (protected - requires `Authorization: Bearer <token>`)
| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | /api/tasks | title, description, status, priority, due_date | Create a task |
| GET | /api/tasks | - | Get all tasks for logged-in user (supports `?status=` and `?priority=` filters) |
| GET | /api/tasks/:id | - | Get a single task |
| PUT | /api/tasks/:id | any subset of task fields | Partially update a task |
| DELETE | /api/tasks/:id | - | Delete a task |

## Setup Instructions

1. Clone the repo, run `npm install`
2. Create a PostgreSQL database: `CREATE DATABASE task_manager;`
3. Run the schema: `psql -U postgres -d task_manager -f db/schema.sql`
4. Copy `.env.example` to `.env` and fill in your DB credentials + a random `JWT_SECRET`
5. Start the server: `npm run dev`

## Example Requests

**Signup**
```json
POST /api/auth/signup
{
  "name": "Anuj",
  "email": "anuj@example.com",
  "password": "securepass123"
}
```

**Create task**
```json
POST /api/tasks
Headers: Authorization: Bearer <token>
{
  "title": "Finish assignment",
  "priority": "high",
  "due_date": "2026-07-25"
}
```
