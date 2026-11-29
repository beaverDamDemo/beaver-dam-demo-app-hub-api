# Demo App Hub API

NestJS + Prisma (PostgreSQL) backend for the Demo Portal, a collection of small demo apps. It provides user registration and JWT login, per-user todo lists, and sample flights-to-Thailand data.

The `demo-portal-web` frontend uses this API.

## Setup

### Local development

Requires Docker Desktop running (`start:dev` starts PostgreSQL via Docker Compose).

```bash
npm install
# copy .env.example to .env.local and fill in values
npm run start:dev
npx prisma migrate deploy
```

### Production

Deployed on [Render](https://render.com) ([dashboard](https://dashboard.render.com/web/srv-danqcg3tqb8s73cpnu1g)), redeployed on every push to `master`. PostgreSQL is hosted on [Aiven](https://aiven.io).

Set `NODE_ENV=remote` to load `.env.remote`, or provide the variables through the platform. Do not commit secrets.

Required variables:

- `DB_HOST`, `DB_PORT`, `DB_USERNAME`, `DB_PASSWORD`, `DB_DATABASE`, `DB_SSL`
- `DATABASE_URL`
- `JWT_SECRET`, `JWT_EXPIRES_IN`
- `AVIATION_STACK_API_KEY`
- `PORT` (optional, default `3000`)

```powershell
$env:NODE_ENV = "remote"
npm run build
npx prisma migrate deploy
npm run start:prod
```

## API routes

Base URL locally: `http://localhost:3000`

### Public

- `GET /`
- `GET /health`
- `GET /demo-portal/health`
- `POST /demo-portal/auth/register`
- `POST /demo-portal/auth/login`
- `GET /demo-portal/flights-to-thailand`

### Todos (require `Authorization: Bearer <token>`)

- `GET /demo-portal/todos`
- `GET /demo-portal/todos/:id`
- `POST /demo-portal/todos`
- `PATCH /demo-portal/todos/:id`
- `PUT /demo-portal/todos/:id/completed`
- `DELETE /demo-portal/todos/:id`

### WebSocket (Socket.IO)

Namespace `/demo-portal/tank-radio` (public): fictional WW2 tank radio chatter. Two scripted battles ("Hill 312", "Tiger at the crossroads") loop for all connected clients at once, and pause when nobody is connected. The listener plays company HQ (Hammer 6).

- Channels: `intercom`, `platoon`, `company`, `artillery` (all joined on connect)
- Server → client:
  - `history`: last 50 messages, sent on connect and after `join`
  - `message`: a new message
  - `acknowledged` `{ messageId }`
- Client → server (result returned in the ack callback):
  - `join` `{ channels: [...] | 'all' }`
  - `acknowledge` `{ messageId }`: for messages with `requiresAck`; HQ's reply is broadcast
- Message: `id`, `timestamp`, `scenario { id, title }`, `channel`, `from { callsign, role }`, `to`, `priority`, `text`, `requiresAck`, `acknowledged`, `source` (`script` | `listener`), `replyTo?`
- `TANK_RADIO_SPEED` (optional env) plays faster, e.g. `10`

```ts
const socket = io(`${API_URL}/demo-portal/tank-radio`);
socket.on('message', (m) => console.log(m.from.callsign, m.text));
```

Battles are in `src/projects/demo-portal/tank-radio/tank-radio.script.ts`.

## Other commands

```bash
npm run build
npm test
npm run test:e2e
```

## Project layout

- `src/projects/demo-portal/auth`: registration, login, JWT
- `src/projects/demo-portal/todo`: todos
- `src/projects/demo-portal/flights-to-thailand`: flights data
- `src/projects/demo-portal/tank-radio`: tank radio WebSocket
- `prisma/schema.prisma`: database schema
