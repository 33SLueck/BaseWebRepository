# Tutorial 6: Full-Stack E-Commerce & Corporate Suite Ejection

This tutorial demonstrates how to eject a complete, enterprise-grade full-stack web application combining all feature flags (`--with-admin`, `--with-cms`, `--with-redis`, and `--with-sentry`).

Admin is **the same Next.js app** as the storefront: open `http://localhost:3000/admin`. Do not start a second process on port 3002.

Eject **outside** the monorepo (`../my-fullstack-suite` or `/tmp/...`), not into a subdirectory of `basewebrepo`.

---

## 1. Overview of the Full-Stack Ejection Architecture

Combining all ejection flags produces a fully featured production architecture:

```
                  ┌────────────────────────────────────────────────────────┐
                  │                 Next.js 16 Storefront                  │
                  │              http://localhost:3000                     │
                  │              http://localhost:3000/admin               │
                  └───────────┬────────────────────────┬───────────────────┘
                              │                        │
             ┌────────────────┴───────────┐        ┌───┴────────────────────────┐
             │ NextAuth Admin (same app)  │        │   Strapi v5 Headless CMS   │
             │                            │        │         (apps/cms)         │
             └────────────┬───────────────┘        └───────────┬────────────────┘
                          │                                    │
    ┌─────────────────────┴────────────┐             ┌─────────┴────────────────┐
    │  PostgreSQL Database + Prisma 7  │             │   Redis Cache & Limiter  │
    └──────────────────────────────────┘             └──────────────────────────┘
```

---

## 2. The Complete Full-Stack Ejection Command

Execute the single ejection command from the `BaseWebRepo` root:

```bash
node eject.js shop \
  --with-admin \
  --with-cms \
  --with-redis \
  --with-sentry \
  ../my-fullstack-suite
```

---

## 3. Full-Stack Environment Variable Checklist (`.env`)

`eject.js` already writes `.env` from `.env.example`. Confirm at least:

```env
NODE_ENV="development"
PORT=3000
POSTGRES_PORT=5435
DATABASE_URL="postgresql://postgres:changeme_use_a_strong_password@localhost:5435/basewebdb?schema=public"
DATABASE_URL_DOCKER="postgresql://postgres:changeme_use_a_strong_password@postgres:5432/basewebdb?schema=public"

NEXTAUTH_URL="http://localhost:3000"
REQUIRE_ADMIN_AUTH="false"

STRAPI_PORT=1337
STRAPI_URL="http://localhost:1337"

USE_REDIS="true"
# Host pnpm dev only (Compose Redis is not published on localhost:6379)
REDIS_URL="redis://localhost:6379"
# Next.js app container
REDIS_URL_DOCKER="redis://redis:6379"

USE_SENTRY="false"
SENTRY_DSN=
```

A live Sentry DSN is optional. Empty DSN still boots.

---

## 4. Full-Stack Initialization Steps

### Step 1: Install Dependencies
```bash
cd ../my-fullstack-suite
pnpm install
```

### Step 2: Start infrastructure (PostgreSQL)

Redis in ejected Compose is **internal only** (not mapped to `localhost:6379`). For host `pnpm dev`, start Postgres from Compose and Redis on the host, or skip Redis and use the in-memory fallback.

```bash
docker compose up -d postgres
```

Host Redis (only if you will run `pnpm dev` with `USE_REDIS=true`):

```bash
docker run -d -p 6379:6379 --name local-redis redis:7-alpine
```

### Step 3: Run Database Migrations & Seed Data
```bash
pnpm db:generate
pnpm db:push
pnpm db:seed
```

### Step 4: Launch applications

**Option A — full Compose (storefront, Admin, Redis, CMS):** see [Tutorial 7](07-docker-and-ci-cd.md).

```bash
docker compose up --build -d
```

- Storefront: [http://localhost:3000](http://localhost:3000)
- Admin (same app): [http://localhost:3000/admin](http://localhost:3000/admin)
- Strapi: [http://localhost:1337/admin](http://localhost:1337/admin)
- Rate-limit check: curl `/api/health` in a loop (429 after the Redis window)

**Option B — host Next.js + Compose Postgres/CMS:**

```bash
docker compose up --build -d postgres cms
pnpm dev
```

- Storefront + Admin: [http://localhost:3000](http://localhost:3000) and [http://localhost:3000/admin](http://localhost:3000/admin)
- Strapi: [http://localhost:1337/admin](http://localhost:1337/admin)
- Redis 429 checks need Option A, or a host Redis on `6379` as above

Alternatively run Strapi on the host: `pnpm --filter cms develop` (Postgres must be up; schema `strapi` must exist).

---

## 5. Verification Checklist

1. **Storefront**: Open [http://localhost:3000](http://localhost:3000) to view product catalog.
2. **Admin Panel**: Open [http://localhost:3000/admin](http://localhost:3000/admin). Seed user is `admin@baseweb.com` / `password123` when auth is enabled.
3. **Strapi CMS**: Open [http://localhost:1337/admin](http://localhost:1337/admin) to manage Strapi content.
4. **Health**: `curl -s http://localhost:3000/api/health` returns JSON `{ ok: true, ... }`.
5. **Rate Limiting** (Compose `app` + Redis): send 100+ requests to `/api/health` and expect HTTP 429. Host `pnpm dev` only rate-limits if Redis is listening on `REDIS_URL`.
6. **Sentry**: Optional; empty DSN uses console fallback.

---

## 6. Next Tutorial

* **[Tutorial 7: Docker Containerization & Healthchecks](07-docker-and-ci-cd.md)**
