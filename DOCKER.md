# Docker & Infrastructure Environment Variable Guide

This document provides a reference for environment variables used across monorepo deployments (`docker compose up --build`) and ejected standalone applications.

**Ejected Compose vs monorepo**

- Ejected service name is **`app`** (not `web`). Postgres is published on `POSTGRES_PORT` (default **5435**). Redis is **not** published on the host; the `app` container uses `REDIS_URL_DOCKER=redis://redis:6379`.
- Monorepo Admin is `http://localhost:3002`. After `--with-admin`, Admin is `http://localhost:3000/admin` and `NEXTAUTH_URL` should match that origin.

---

## 1. General & Core Application Settings

| Variable Name | Purpose | Example Value | Required / Optional |
| :--- | :--- | :--- | :--- |
| `NODE_ENV` | Application environment state | `production` \| `development` | Required |
| `PORT` | HTTP server listening port | `3000` (ejected `app` and shop/business/portfolio). Monorepo Admin uses `3002`. | Required |
| `HOSTNAME` | Bind host address | `0.0.0.0` | Required |
| `NEXT_TELEMETRY_DISABLED` | Disables Next.js anonymous usage telemetry | `1` | Optional (Default: `1`) |

---

## 2. Database Configuration (`packages/db` & PostgreSQL)

| Variable Name | Purpose | Example Value | Required / Optional |
| :--- | :--- | :--- | :--- |
| `POSTGRES_USER` | PostgreSQL superuser username | `postgres` | Required (DB enabled) |
| `POSTGRES_PASSWORD` | PostgreSQL superuser password | `changeme_use_a_strong_password` | Required (DB enabled) |
| `POSTGRES_DB` | PostgreSQL primary database name | `basewebdb` | Required (DB enabled) |
| `POSTGRES_PORT` | PostgreSQL host port binding | `5435` | Required (Docker Compose) |
| `DATABASE_URL` | Prisma connection string (host / `pnpm db:*`) | `postgresql://postgres:changeme_use_a_strong_password@localhost:5435/basewebdb?schema=public` | Required (DB enabled) |
| `DATABASE_URL_DOCKER` | Prisma connection string inside Docker network | `postgresql://postgres:changeme_use_a_strong_password@postgres:5432/basewebdb?schema=public` | Required (Containerized DB) |

---

## 3. Headless Strapi CMS (`apps/cms`)

| Variable Name | Purpose | Example Value | Required / Optional |
| :--- | :--- | :--- | :--- |
| `STRAPI_PORT` | Strapi CMS server port binding | `1337` | Required (CMS enabled) |
| `STRAPI_URL` | Public or internal URL of the Strapi CMS API | `http://localhost:1337` \| `http://cms:1337` | Required (CMS enabled) |
| `STRAPI_API_TOKEN` | Bearer token for authenticating CMS API requests | `eyJhbGciOi...` | Optional (Content fetch) |
| `JWT_SECRET` | Secret key for JWT token signing in Strapi | `random32CharStringHere...` | Required (CMS enabled) |
| `ADMIN_JWT_SECRET` | Secret key for Strapi admin panel authentication | `random32CharStringHere...` | Required (CMS enabled) |
| `APP_KEYS` | Array of keys used for cookie signing | `key1,key2,key3,key4` | Required (CMS enabled) |
| `API_TOKEN_SALT` | Salt used for Strapi API tokens | `random32CharSaltHere...` | Required (CMS enabled) |
| `TRANSFER_TOKEN_SALT` | Salt used for Strapi data transfer tokens | `random32CharSaltHere...` | Required (CMS enabled) |
| `STRAPI_ENABLE_PUBLIC_READ` | Enables unauthenticated GET access for API roles | `true` | Optional (Default: `true`) |
| `CMS_AUTO_SEED` | Automatically seeds default schemas and demo content | `true` | Optional (Default: `true`) |

---

## 4. Redis Caching & Rate Limiting (`packages/redis`)

| Variable Name | Purpose | Example Value | Required / Optional |
| :--- | :--- | :--- | :--- |
| `USE_REDIS` | Toggles Redis cache handler & proxy rate limiter | `true` \| `false` | Required (Default: `false`) |
| `REQUIRE_REDIS` | Strict mode: throws if Redis connection fails | `false` | Optional (Default: `false`) |
| `REDIS_URL` | Connection URL for host development | `redis://localhost:6379` | Optional |
| `REDIS_URL_DOCKER` | Connection URL inside Docker network | `redis://redis:6379` | Optional (Docker Compose) |
| `REDIS_PASSWORD` | Password authentication for Redis server | `secret_redis_password` | Optional |
| `CACHE_NAMESPACE` | Prefix key for ISR and tag revalidation | `deploy-v2` | Optional |
| `RATE_LIMIT_WINDOW_MS` | Sliding window duration in milliseconds | `60000` | Optional (Default: `60000`) |
| `RATE_LIMIT_MAX_REQUESTS` | Max requests allowed within window | `100` | Optional (Default: `100`) |
| `RATE_LIMIT_ALL` | Enforces rate limiting on GET requests | `false` | Optional (Default: `false`) |

---

## 5. NextAuth Authentication (`apps/admin`)

| Variable Name | Purpose | Example Value | Required / Optional |
| :--- | :--- | :--- | :--- |
| `NEXTAUTH_URL` | Canonical URL of the NextAuth endpoint | Monorepo Admin: `http://localhost:3002`. Ejected `--with-admin`: `http://localhost:3000` (Admin is `/admin` on the same app). | Required (Admin enabled) |
| `AUTH_SECRET` | Secret key used to encrypt NextAuth tokens | `random32CharSecretKey...` | Required (Admin enabled) |
| `AUTH_TRUST_HOST` | Trust proxy headers for host header resolution | `true` | Optional (Default: `true`) |
| `REQUIRE_ADMIN_AUTH` | Enforces mandatory admin session check in `proxy.ts` | `false` | Optional (Default: `false`) |

---

## 6. Sentry Error & Performance Monitoring (`packages/sentry`)

| Variable Name | Purpose | Example Value | Required / Optional |
| :--- | :--- | :--- | :--- |
| `USE_SENTRY` | Explicitly enables or disables Sentry tracking | `true` \| `false` | Optional. Present in ejected `.env` only with `--with-sentry`. |
| `SENTRY_DSN` | Server-side Sentry Data Source Name | `https://key@sentry.io/12345` | Optional |
| `NEXT_PUBLIC_SENTRY_DSN` | Client-side Sentry Data Source Name | `https://key@sentry.io/12345` | Optional |
| `SENTRY_TRACES_SAMPLE_RATE` | Transaction sampling rate for performance traces | `0.1` | Optional (Default: `0.1`) |

---

## 7. E-Commerce Stripe Payments (`apps/shop`)

| Variable Name | Purpose | Example Value | Required / Optional |
| :--- | :--- | :--- | :--- |
| `STRIPE_SECRET_KEY` | Secret API key for Stripe checkout sessions | `sk_test_...` | Optional |
| `STRIPE_WEBHOOK_SECRET` | Secret key for validating Stripe webhook signatures | `whsec_...` | Optional |
