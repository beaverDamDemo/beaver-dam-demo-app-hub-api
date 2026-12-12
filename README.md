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
- `AWS_REGION`, `AWS_S3_BUCKET`, `AWS_ACCESS_KEY_ID`, `AWS_SECRET_ACCESS_KEY` (avatar uploads; without them uploads return 503 and everything else works)
- `PORT` (optional, default `3000`)

### Avatar storage (AWS S3)

1. Create a bucket and keep **Block all public access** on. Avatars are served through signed URLs that expire after an hour, so the bucket stays private. No bucket CORS is needed because browsers load them with `<img>`.
2. Create an IAM user with only this policy (replace `BUCKET`), then create an access key for it:

   ```json
   {
     "Version": "2012-10-17",
     "Statement": [
       {
         "Effect": "Allow",
         "Action": ["s3:PutObject", "s3:GetObject", "s3:DeleteObject"],
         "Resource": "arn:aws:s3:::BUCKET/demo-portal/avatars/*"
       }
     ]
   }
   ```

3. Set the four `AWS_*` variables in `.env.local` and on Render.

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

### Profile (require `Authorization: Bearer <token>`)

- `GET /demo-portal/profile`: `id`, `email`, `displayName`, `jobTitle`, `location`, `bio`, `avatarUrl` (signed, valid 1 hour), `memberSince`, `stats { todos, completedTodos }`
- `PATCH /demo-portal/profile`: any of `displayName` (max 50), `jobTitle` (max 80), `location` (max 80), `bio` (max 500); an empty string clears a field
- `POST /demo-portal/profile/avatar`: `multipart/form-data`, image in the `avatar` field. JPEG, PNG or WebP up to 5 MB (413 above). The bytes are checked by decoding them, then cropped to 256×256 WebP with EXIF stripped, and stored in S3 under a new key; the previous avatar is deleted.
- `DELETE /demo-portal/profile/avatar`

All four return the updated profile.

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
- `src/projects/demo-portal/profile`: profile and avatar upload (S3)
- `src/projects/demo-portal/flights-to-thailand`: flights data
- `src/projects/demo-portal/tank-radio`: tank radio WebSocket
- `prisma/schema.prisma`: database schema
