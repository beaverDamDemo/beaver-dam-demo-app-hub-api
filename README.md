# Demo App Hub API

NestJS API for the Demo Portal, including authentication, todo management, and flights-to-Thailand data.

## Setup

### Local development

Docker Desktop must be running locally. The API needs PostgreSQL, and the `start:dev` command starts the configured database container through Docker Compose.

```bash
npm install
```

Copy `.env.example` to `.env.local` and set the required values. Then start the API:

```bash
npm run start:dev
```

The development start command also starts PostgreSQL with Docker Compose. Apply Prisma migrations when needed:

```bash
npx prisma migrate deploy
```

### Production

Production needs Node.js, a reachable PostgreSQL database, and the production environment variables. Docker is not required if PostgreSQL is hosted separately.

Set `NODE_ENV=remote` so the app loads `.env.remote`, or provide the same variables through your deployment platform. Do not commit production secrets.

Required variables:

- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `DB_SSL`
- `DATABASE_URL` for Prisma migrations and database access
- `JWT_SECRET` and `JWT_EXPIRES_IN`
- `AVIATION_STACK_API_KEY`
- `PORT` (optional; defaults to `3000`)

Build and run the compiled application:

Make sure `DATABASE_URL` is also available to the shell or deployment platform before running the Prisma migration command.

```powershell
$env:NODE_ENV = "remote"
npm run build
npx prisma migrate deploy
npm run start:prod
```

## API routes

The API listens on `http://localhost:3000` by default.

### Public routes

- `GET /` - basic API response
- `POST /demo-portal/auth/register` - register a user
- `POST /demo-portal/auth/login` - log in and receive a JWT
- `GET /demo-portal/flights-to-thailand` - retrieve flight data

### Authenticated todo routes

Send `Authorization: Bearer <token>` with these requests.

- `GET /demo-portal/todos` - list the current user's todos
- `GET /demo-portal/todos/:id` - get one todo
- `POST /demo-portal/todos` - create a todo
- `PUT /demo-portal/todos/:id/completed` - toggle todo completion
- `DELETE /demo-portal/todos/:id` - delete a todo

## Other commands

```bash
# Build
npm run build

# Unit tests
npm test

# End-to-end tests
npm run test:e2e
```

## Project layout

- `src/projects/demo-portal/auth`: registration, login, and JWT authentication
- `src/projects/demo-portal/todo`: todo endpoints
- `src/projects/demo-portal/flights-to-thailand`: flights data endpoints
- `prisma/schema.prisma`: database schema and migrations
