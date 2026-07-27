# Parcel Management — Frontend

Next.js operations console for parcel logistics. Talks to the Django API over JWT.

## Stack

- Next.js (App Router) + TypeScript
- Tailwind CSS
- Axios (JWT attach + refresh interceptors)
- TanStack Query (server state)
- React Hook Form + Zod (forms)
- Context API (auth/session)

## Project layout

```
src/
  app/                 # routes (landing, login, dashboard)
  components/          # UI + providers + AuthGuard
  context/             # AuthContext
  hooks/               # TanStack Query hooks
  lib/                 # axios, env, query client, token storage
  schemas/             # Zod schemas
  services/            # API modules
  types/               # shared TS types
```

## Responsibility split

| Concern | Tool |
|---------|------|
| Auth session (user, login, logout, tokens) | Context API |
| Server resources / health / lists | TanStack Query |
| Forms | React Hook Form + Zod |
| HTTP | Axios |

## Setup

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

App runs at [http://localhost:3000](http://localhost:3000).

Ensure the backend is running at the URL in `NEXT_PUBLIC_API_URL` (default `http://127.0.0.1:8000`).

## Environment

| Variable | Purpose |
|----------|---------|
| `NEXT_PUBLIC_API_URL` | Django API base URL |

## Routes

| Path | Description |
|------|-------------|
| `/` | Landing |
| `/login` | Sign-in (redirects SuperAdmin → `/admin`) |
| `/admin/*` | Super Admin console (auth + `SUPER_ADMIN` required) |
| `/manager/*` | Manager (branch admin) console (auth + `MANAGER` required) |
| `/customer/*` | Customer / merchant console (auth + `CUSTOMER` required) |
| `/deliveryman/*` | Deliveryman console (auth + `DELIVERY_MAN` required) |
| `/receiver/*` | Receiver console (auth + `RECEIVER` required) |
| `/dashboard` | Generic authenticated shell (fallback) |

Protected routes use Next middleware (cookie gate) plus client `AuthGuard` (JWT session + role). Unauthenticated visits redirect to `/login`.


## Scripts

```bash
npm run dev      # development
npm run build    # production build
npm run start    # serve production build
npm run lint     # eslint
```

## Auth flow

1. Login form posts to `/api/auth/login/`
2. Access + refresh tokens stored in `localStorage`
3. Axios attaches `Authorization: Bearer <access>` on requests
4. On 401, interceptor refreshes once via `/api/auth/refresh/`
5. `AuthGuard` protects dashboard routes via `AuthContext`
