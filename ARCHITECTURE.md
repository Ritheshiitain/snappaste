# SnapPaste — Architecture Overview

## System Overview

SnapPaste is a three-tier web application composed of a React SPA (frontend), an Express REST API (backend), and a PostgreSQL database. In production all three run as Docker containers orchestrated by Docker Compose.

```
Browser
  │
  │  HTTP / HTTPS
  ▼
┌─────────────────────────────┐
│  Frontend (Nginx + Vite)    │  port 80
│  nginx.conf                 │
│  - Serves /dist (SPA)       │
│  - Proxies /api → backend   │
│  - Proxies /health          │
└────────────┬────────────────┘
             │  HTTP (internal Docker network)
             ▼
┌─────────────────────────────┐
│  Backend (Node.js/Express)  │  port 4000
│  - REST API (TypeScript)    │
│  - Prisma ORM               │
│  - Helmet, CORS, Morgan     │
│  - Rate limiting (POST)     │
│  - Zod validation           │
│  - Swagger UI at /api-docs  │
└────────────┬────────────────┘
             │  TCP (internal Docker network)
             ▼
┌─────────────────────────────┐
│  PostgreSQL 16              │  port 5432
│  Named volume: pgdata       │
│  Single table: Paste        │
└─────────────────────────────┘
```

---

## Database Schema

### `Paste` Table

| Column | Type | Description |
|--------|------|-------------|
| `id` | `UUID` PK | Auto-generated v4 UUID |
| `title` | `TEXT` nullable | Optional display name |
| `content` | `TEXT` NOT NULL | The paste body (up to 500 KB) |
| `language` | `TEXT` default `'plaintext'` | Language for syntax highlighting |
| `ownerToken` | `TEXT` NOT NULL | UUID stored client-side in `localStorage`; used to authorize DELETE |
| `createdAt` | `TIMESTAMPTZ` | Creation time (indexed DESC for list queries) |
| `expiresAt` | `TIMESTAMPTZ` nullable | NULL = never expires; indexed for expiry filtering |
| `views` | `INT` default 0 | Incremented on each GET /api/pastes/:id |

Indexes on `createdAt DESC` (for sorted listing) and `expiresAt` (for expiry filtering).

---

## Request Lifecycle

### Creating a Paste

1. **Browser** submits the editor form → calls `POST /api/pastes` with `{ content, language, expiresIn, title? }`.
2. **Nginx** (Docker) transparently proxies `/api/*` to `backend:4000`.
3. **Express** middleware stack runs: `helmet → cors → morgan → json body parser`.
4. **Rate limiter** checks the IP — allows if < 10 requests/min.
5. **Zod validation** parses and coerces the request body; returns 400 on failure.
6. **`createPaste` controller** runs:
   - Generates a `ownerToken` (UUID v4)
   - Calculates `expiresAt` from `expiresIn` string (`null` for `never`)
   - Inserts a row via `prisma.paste.create()`
   - Returns the full paste object (including `ownerToken`) with HTTP 201
7. **Frontend** stores `{ id, ownerToken }` in `localStorage.myPastes`, copies the paste URL to clipboard, and navigates to `/paste/:id`.

### Viewing a Paste

1. **Browser** navigates to `/paste/:id` → React Router renders `<PasteView>` → `usePaste(id)` calls `GET /api/pastes/:id`.
2. **`getPaste` controller** runs:
   - Queries `prisma.paste.findUnique({ where: { id } })`
   - If not found or expired (`expiresAt < now()`): returns 404
   - Otherwise: fires off an async `prisma.paste.update({ views: { increment: 1 } })` (non-blocking), then returns the paste
3. **Frontend** renders the response with `react-syntax-highlighter` (Prism).

### Deleting a Paste

1. **Browser** sends `DELETE /api/pastes/:id` with `X-Owner-Token` header (read from `localStorage`).
2. **`deletePaste` controller** checks header presence → queries paste → compares `ownerToken` → deletes or returns 403/404.
3. **Frontend** removes the entry from `localStorage.myPastes` and redirects to `/`.

---

## Docker Service Topology

```
docker-compose.yml
├── postgres          (postgres:16-alpine)
│   ├── Healthcheck: pg_isready (5s interval, 10 retries)
│   └── Volume: pgdata (named, persistent)
│
├── backend           (node:20-alpine, multi-stage build)
│   ├── Stage 1 (builder):
│   │   ├── apk add openssl   ← required by Prisma binary
│   │   ├── npm ci
│   │   ├── npx prisma generate   ← baked into image at BUILD time
│   │   └── npx tsc
│   ├── Stage 2 (runner):
│   │   ├── apk add openssl   ← required at runtime by Prisma query engine
│   │   └── CMD: sh -c "npx prisma migrate deploy && node dist/server.js"
│   │              ↑ migrate deploy runs at STARTUP (needs live DB)
│   └── depends_on: postgres (condition: service_healthy)
│
└── frontend          (node:20-alpine builder → nginx:stable-alpine runner)
    ├── Stage 1 (builder): npm ci && vite build → /dist
    ├── Stage 2 (runner):  nginx serves /dist, proxies /api to backend:4000
    └── depends_on: backend
```

### Key Design Decisions

**`prisma generate` at build time, `prisma migrate deploy` at startup:**
`prisma generate` creates the TypeScript/JS client from `schema.prisma` — it's deterministic and needs no database, so it runs in the Dockerfile builder stage and is baked into the image. `prisma migrate deploy` applies pending SQL migrations and requires a live database connection, so it runs as the first command on container startup (before `node dist/server.js`).

**`apk add openssl` in both Dockerfile stages:**
Prisma embeds a native query engine binary that dynamically links to OpenSSL. Alpine Linux does not ship OpenSSL by default. Adding it to _both_ builder (for the build-time `prisma generate`) and runner (for the query engine at runtime) prevents `libssl not found` errors.

**`ownerToken` pattern (not real auth):**
SnapPaste intentionally has no user accounts. Instead, each paste gets a server-generated UUID `ownerToken` that is returned exactly once at creation. The client stores it in `localStorage`. This makes the app fully stateless for auth while still enabling the creator to delete their paste from the same browser. The token is never exposed in list responses.

**Nginx SPA fallback:**
`try_files $uri $uri/ /index.html` allows React Router to handle client-side routes like `/paste/abc123` — Nginx serves `index.html` and React Router takes over.
