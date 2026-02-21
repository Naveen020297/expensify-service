# Expensify Service Backend

Production-grade, scalable expense management backend built with Node.js, Express, TypeScript, Prisma, and NeonDB.

## Tech Stack

- **Node.js (LTS)**
- **Express.js**: Web framework
- **TypeScript**: Language
- **NeonDB**: Serverless PostgreSQL
- **Prisma**: ORM
- **JWT**: Authentication
- **Zod**: Validation
- **Pino**: Structured Logging

## Setup Instructions

### 1. NeonDB Setup
1. Create an account at [neon.tech](https://neon.tech).
2. Create a new project named `expensify`.
3. Go to the "Dashboard" and copy the connection string (PostgreSQL).
4. Ensure it includes `?sslmode=require`.

### 2. Local Configuration
1. Clone the repository.
2. Copy `.env.example` to `.env`.
   ```bash
   cp .env.example .env
   ```
3. Update `DATABASE_URL` in `.env` with your NeonDB connection string.
4. Set a secure `JWT_SECRET`.

### 3. Installation & Migrations
```bash
npm install
npx prisma generate
npx prisma migrate dev --name init
```

### 4. Running the App
- Dev Mode: `npm run dev`
- Build: `npm run build`
- Start: `npm run start`

## API Documentation

The API follows the contracts defined in `expensify/docs/backend-api-design.md`.

### Core Endpoints
- `POST /auth/signup`: User registration
- `POST /auth/login`: User login
- `GET /categories`: Fetch categories
- `POST /categories`: Create custom category
- `GET /groups`: Fetch groups
- `POST /groups`: Create group
- `POST /expenses/personal`: Create personal expense
- `POST /expenses/shared`: Create shared expense

## Frontend Integration

See `docs/frontend-integration.md` for details on how to connect the React Native frontend to this service.
