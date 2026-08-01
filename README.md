# SnapPaste

> **Instant, syntax-highlighted code & text sharing.** Zero friction, no account required.

## Live Demo
- **App**: https://snappaste-web.onrender.com
- **API Docs (Swagger)**: https://snappaste-api.onrender.com/api-docs
- **Health Check**: https://snappaste-api.onrender.com/health

Note: hosted on Render's free tier — the backend may take 30-60 seconds to wake up on the first request after a period of inactivity.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| **Backend** | Node.js + Express + TypeScript |
| **Database** | PostgreSQL 16 via Prisma ORM |
| **Frontend** | React 18 + Vite 5 + TailwindCSS 3 |
| **UI Components** | shadcn/ui (Radix UI primitives) |
| **Animations** | Framer Motion |
| **3D Hero** | React Three Fiber + @react-three/drei |
| **Syntax Highlighting** | react-syntax-highlighter (Prism) |
| **Toasts** | Sonner |
| **API Docs** | swagger-jsdoc + swagger-ui-express |
| **Containerization** | Docker + docker-compose |

---

## Project Structure

```
snappaste/
├── backend/                    # Node.js API
│   ├── src/
│   │   ├── routes/             # Express routers (pastes, health)
│   │   ├── controllers/        # Business logic
│   │   ├── middleware/         # errorHandler, rateLimiter, validate
│   │   └── utils/             # swagger setup, helpers
│   ├── prisma/
│   │   ├── schema.prisma
│   │   └── migrations/
│   ├── Dockerfile
│   └── .env.example
├── frontend/                   # React SPA
│   ├── src/
│   │   ├── pages/             # Home, PasteView, Browse, NotFound
│   │   ├── components/        # UI components
│   │   ├── hooks/             # useMyPastes, usePaste, usePastes, useMediaQuery
│   │   ├── lib/               # api.ts, utils.ts
│   │   └── three/             # HeroCanvas, ParticleField (R3F)
│   ├── Dockerfile
│   └── nginx.conf
└── docker-compose.yml
```

---

## Architecture

See ARCHITECTURE.md for the full system design writeup and diagram.

---

## Local Development

### Prerequisites

- Node.js 20+
- PostgreSQL 16 running locally (or use Docker)
- npm

### Backend

```bash
cd backend
cp .env.example .env
# Edit .env — set DATABASE_URL to your local PostgreSQL
npm install
npx prisma migrate dev --name init
npm run dev
# API runs at http://localhost:4000
# Swagger UI at http://localhost:4000/api-docs
```

### Frontend

```bash
cd frontend
npm install
npm run dev
# App runs at http://localhost:5173
# /api requests are proxied to http://localhost:4000
```

---

## Docker Setup (Recommended)

> **One command, zero manual steps** (beyond copying the .env file):

```bash
cd snappaste
cp backend/.env.example backend/.env
docker compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost |
| Backend API | http://localhost:4000 |
| Swagger UI | http://localhost:4000/api-docs |
| PostgreSQL | localhost:5432 |

To stop and remove volumes:

```bash
docker compose down -v
```

---

## Deployment

This application is deployed on Render: the frontend is hosted as a Static Site, the backend runs as a Docker Web Service, and PostgreSQL is provisioned as a managed Render database. A `render.yaml` Blueprint exists at the root of the repository to define this infrastructure-as-code.

---

## API Endpoint Summary

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `POST` | `/api/pastes` | Create a paste | None (rate-limited) |
| `GET` | `/api/pastes` | List recent pastes (paginated) | None |
| `GET` | `/api/pastes/:id` | Get one paste (increments views) | None |
| `DELETE` | `/api/pastes/:id` | Delete a paste | `X-Owner-Token` header |
| `GET` | `/health` | Health check | None |
| `GET` | `/api-docs` | Swagger UI | None |

### Create Paste — Request Body

```json
{
  "title": "My Script",           // optional, max 200 chars
  "content": "console.log('hi')", // required, max 500,000 chars
  "language": "javascript",       // optional, default "plaintext"
  "expiresIn": "1d"              // "1h" | "1d" | "7d" | "never"
}
```

### List Pastes — Query Params

| Param | Default | Description |
|-------|---------|-------------|
| `page` | `1` | Page number |
| `limit` | `20` | Items per page (max 100) |

---

## Environment Variables

Copy `backend/.env.example` to `backend/.env`:

```env
DATABASE_URL="postgresql://snappaste:snappaste_secret@localhost:5432/snappaste?schema=public"
PORT=4000
NODE_ENV=development
FRONTEND_ORIGIN=http://localhost:5173
```

> **Docker Compose overrides** `DATABASE_URL` and `FRONTEND_ORIGIN` automatically — you only need the file to exist.

---

## License

MIT
