# Base Web Repository (Monorepo)

[![Next.js 16](https://img.shields.io/badge/Next.js-16.2.10-black?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React 19](https://img.shields.io/badge/React-19.2.4-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript 5](https://img.shields.io/badge/TypeScript-5.9.3-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind_CSS-v4.3.3-38B2AC?style=flat-square&logo=tailwind-css)](https://tailwindcss.com/)
[![Prisma ORM](https://img.shields.io/badge/Prisma-7.0.0-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![PostgreSQL 16](https://img.shields.io/badge/PostgreSQL-16-4169E1?style=flat-square&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Strapi v5 CMS](https://img.shields.io/badge/Strapi-Headless_CMS_5.50-4945FF?style=flat-square&logo=strapi)](https://strapi.io/)
[![Redis 7](https://img.shields.io/badge/Redis-7.0-DC382D?style=flat-square&logo=redis)](https://redis.io/)
[![Vitest 4](https://img.shields.io/badge/Vitest-4.1.10-6E9F18?style=flat-square&logo=vitest&logoColor=white)](https://vitest.dev/)
[![Sentry](https://img.shields.io/badge/Sentry-Optional_Logging-362D59?style=flat-square&logo=sentry&logoColor=white)](https://sentry.io/)
[![pnpm 11](https://img.shields.io/badge/pnpm-11.13-F69220?style=flat-square&logo=pnpm)](https://pnpm.io/)
[![Docker Compose](https://img.shields.io/badge/Docker-Compose-2496ED?style=flat-square&logo=docker)](https://www.docker.com/)

An enterprise-grade **Next.js 16 Monorepo Foundation** featuring built-in **Strapi Headless CMS Integration**, shared design systems with **Tailwind CSS v4**, a PostgreSQL database layer via **Prisma ORM**, optional **Redis HTTP Caching & Rate Limiting**, and a zero-dependency **Standalone Client Ejector CLI** (`eject.js`).

---

## Table of Contents

- [Overview and Architecture](#overview-and-architecture)
- [Key Features](#key-features)
- [Workspace Applications and Packages](#workspace-applications-and-packages)
- [Port Matrix and Access URLs](#port-matrix-and-access-urls)
- [Quick Start and Local Development](#quick-start-and-local-development)
- [Standalone Client Ejection CLI (`eject.js`)](#standalone-client-ejection-cli-ejectjs)
- [Redis Caching and Proxy Rate Limiting](#redis-caching-and-proxy-rate-limiting)
- [Headless CMS Integration (Strapi v5)](#headless-cms-integration-strapi-v5)
- [Essential Documentation and Tutorials](#essential-documentation-and-tutorials)
- [Pre-Launch Production Hardening](#pre-launch-production-hardening)
- [Quality Assurance and Verification](#quality-assurance-and-verification)

---

## Overview and Architecture

`basewebrepo` serves as a unified digital platform engineering foundation. It allows teams to rapidly develop, preview, and test modern web applications in a monorepo workspace while providing an automated mechanism (`eject.js`) to package and deliver self-contained, lightweight client repositories.

```text
basewebrepo/
├── apps/
│   ├── shop/              # Next.js 16 E-Commerce Storefront (Port 3000)
│   ├── business/          # Next.js 16 B2B Corporate Showcase (Port 3001)
│   ├── admin/             # Next.js 16 CMS & Analytics Admin Panel (Port 3002)
│   ├── portfolio/         # Next.js 16 Developer Portfolio & Lead Capture (Port 3003)
│   └── cms/               # Self-hosted Strapi v5 Headless CMS (Port 1337)
├── packages/
│   ├── ui/                # Shared Design System & Strapi CMS Client (@repo/ui)
│   ├── db/                # Shared Prisma ORM Database Package (@repo/db)
│   ├── redis/             # Shared Redis Caching & Rate Limiting Package (@repo/redis)
│   └── sentry/            # Shared Sentry Error Logging Package (@repo/sentry)
├── docs/tutorials/        # Step-by-Step Ejection & Setup Guides
├── .github/workflows/     # Automated CI/CD Pipeline
├── docker-compose.yml     # Container Orchestration (PostgreSQL + Strapi + Redis + Apps)
├── eject.js               # Standalone Client Ejector CLI Engine
├── REDIS.md               # Redis Setup, Caching & Dual Deployment Architecture Guide
├── SENTRY.md              # Sentry Error Logging & Performance Monitoring Guide
└── SECURITY.md            # Security Hardening & Input Sanitization Policies
```

---

## Key Features

- **Next.js 16 & React 19 Engine**: Built on Next.js 16 App Router, Turbopack bundling, Server Components, and Server Actions.
- **Tailwind CSS v4 Design Tokens**: Unified styling system via `@repo/ui` with Framer Motion animations and dark mode support.
- **Redis Caching & Rate Limiting**: Shared `@repo/redis` package with custom Next.js `cacheHandler`, $O(1)$ tag-based revalidation, IP rate limiting in Next.js 16 `proxy.ts`, and in-memory fallbacks for both Docker & Non-Docker deployments.
- **Headless CMS Integration**: Type-safe REST client for Strapi v5 with automatic fallback to database or static mock data.
- **Universal Ejector CLI (`eject.js`)**: Instantly package any monorepo template into a standalone single-repo client application with optional `--with-admin`, `--with-cms`, `--with-redis`, and `--with-sentry` flags. Eject **outside** this repository (`../my-app`).
- **PostgreSQL + Prisma ORM**: Unified database schema covering users, accounts, e-commerce products, orders, categories, and contact messages.
- **Built-in Security Guards**: Server-side input sanitization (`sanitizeInput`), proxy auth guards, CSP nonce generation, and sliding-window rate limiting.

---

## Workspace Applications and Packages

| Path                                 | Name                 | Description                                                                           | Tech Stack                             |
| ------------------------------------ | -------------------- | ------------------------------------------------------------------------------------- | -------------------------------------- |
| [`apps/shop`](apps/shop)             | **Storefront**       | E-commerce shop with product catalog, cart drawer, and Stripe checkout                | Next.js 16, Tailwind v4, Stripe, Redis |
| [`apps/admin`](apps/admin)           | **Admin Dashboard**  | Product management, order fulfillment, and store metrics                              | Next.js 16, Tailwind v4, Lucide, Redis |
| [`apps/business`](apps/business)     | **Corporate B2B**    | Corporate marketing site with service catalog and lead capture                        | Next.js 16, Framer Motion, Redis       |
| [`apps/portfolio`](apps/portfolio)   | **Portfolio**        | Developer portfolio, project showcase, and contact form                               | Next.js 16, Tailwind v4, Redis         |
| [`apps/cms`](apps/cms)               | **Strapi CMS**       | Self-hosted Strapi v5 Headless CMS with custom schemas & auto-seeding                 | Strapi 5.50, Node.js, Vips             |
| [`packages/ui`](packages/ui)         | **UI Design System** | Shared UI primitives, Tailwind styles, and Strapi REST client (`@repo/ui`)            | React 19, Tailwind v4                  |
| [`packages/db`](packages/db)         | **Database Layer**   | Shared Prisma ORM client, schemas, migrations, and seed scripts (`@repo/db`)          | Prisma 7, PostgreSQL                   |
| [`packages/redis`](packages/redis)   | **Redis Layer**      | Shared Redis client, rate-limiting helper, and custom Next.js cache handler           | ioredis, TypeScript                    |
| [`packages/sentry`](packages/sentry) | **Sentry Logging**   | Shared error tracking, exception capture, and performance monitoring (`@repo/sentry`) | Sentry SDK, TypeScript                 |

---

## Port Matrix and Access URLs

| Application / Service            | Local Dev URL                 | Internal Docker Port | Host Docker Port         |
| -------------------------------- | ----------------------------- | -------------------- | ------------------------ |
| **Shop Storefront**              | `http://localhost:3000`       | `3000`               | `3000` / `3001` / `3005` |
| **Business B2B Showcase**        | `http://localhost:3001`       | `3000`               | `3001`                   |
| **Admin Dashboard**              | `http://localhost:3002`       | `3002`               | `3002`                   |
| **Developer Portfolio**          | `http://localhost:3003`       | `3000`               | `3003`                   |
| **Strapi CMS Admin Panel**       | `http://localhost:1337/admin` | `1337`               | `1337` / `1338`          |
| **Strapi CMS REST API**          | `http://localhost:1337/api`   | `1337`               | `1337` / `1338`          |
| **PostgreSQL Database**          | `localhost:5435`              | `5432`               | `5435` / `5434`          |
| **Redis Cache / KV Store**       | `localhost:6379`              | `6379`               | `6379`                   |
| **Storybook Component Explorer** | `http://localhost:6006`       | `6006`               | `6006`                   |

---

## Quick Start and Local Development

### 1. Prerequisites

Ensure you have the following installed locally:

- **Node.js**: `v22.x` (`engines.node` is `>=22`)
- **pnpm**: `v11.13.1+` (`npm install -g pnpm`)
- **Docker Compose**: `v2.x`

### 2. Install Workspace Dependencies

```bash
pnpm install
```

### 3. Setup Environment Variables

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

### 4. Launch Containerized Services (PostgreSQL + Strapi CMS + Redis)

```bash
docker compose up --build -d
```

### 5. Initialize Database Schema & Seed Data

```bash
pnpm --filter @repo/db run db:generate
pnpm --filter @repo/db run db:push
pnpm --filter @repo/db run db:seed
```

### 6. Run Development Servers

```bash
# Option A: Run all applications concurrently
pnpm dev

# Option B: Run specific applications
pnpm --filter shop dev       # Storefront at http://localhost:3000
pnpm --filter business dev   # Business App at http://localhost:3001
pnpm --filter admin dev      # Admin CMS at http://localhost:3002
pnpm --filter portfolio dev  # Portfolio at http://localhost:3003
pnpm run storybook           # Storybook UI at http://localhost:6006
```

---

## Standalone Client Ejection CLI (`eject.js`)

When delivering client projects, use `eject.js` to extract any template from the monorepo into an isolated, self-contained single-repository codebase. **Always eject outside this monorepo** (`../my-app` or `/tmp/my-app`). Paths inside `basewebrepo/` inherit the parent pnpm workspace and can break `pnpm install`.

### Ejection Commands

```bash
# 1. Eject standalone Developer Portfolio App
node eject.js portfolio ../my-portfolio-app

# 2. Eject Corporate Business App with attached Admin Dashboard & Redis
node eject.js business --with-admin --with-redis ../my-business-app

# 3. Eject E-Commerce Storefront with Admin, Strapi CMS, Redis & optional Sentry
node eject.js shop --with-admin --with-cms --with-redis --with-sentry ../my-ecommerce-store
```

Every eject writes `docker-compose.yml` (service name `app`). Follow [docs/tutorials](docs/tutorials/01-eject-basics.md); Tutorial 7 covers `docker compose up --build -d` and `running (healthy)`.

### What `eject.js` Handles Automatically:

1. **Dependency Trimming**: Strips unused monorepo dependencies and `workspace:*` packages (`@repo/ui`, `@repo/db`, `@repo/sentry`, `@repo/redis`). Includes `ioredis` only with `--with-redis` and `@sentry/nextjs` only with `--with-sentry`.
2. **Import Alias Rewriting**: Replaces `@repo/ui` imports with `./src` and `@repo/db` imports with `./src/db`.
3. **Tailwind v4 Scanning**: Updates `@source` directives in `app/globals.css` and `app/admin/globals.css` so Tailwind scans all local TSX component paths.
4. **Prisma Engine Resolution**: Sets Prisma binary targets (`native`, `linux-musl-openssl-3.0.x`) and generates container-compatible output paths (`./src/db/generated/client`).
5. **Standalone Docker Manifests**: Always writes `docker-compose.yml` (service name `app`) plus a multi-stage `Dockerfile`. Internal DNS: `http://cms:1337`, `postgres:5432`, `redis:6379`.
6. **Redis Configuration**: Copies `lib/redis/` when `--with-redis` is specified, or strips `cacheHandler` and the unused rate-limit block from `proxy.ts` when omitted.
7. **Sentry Configuration**: With `--with-sentry`, copies `lib/sentry/` (dynamic `@sentry/nextjs` import) and `SENTRY.md`. Without the flag, call sites are stripped so the app still compiles.

---

## Redis Caching and Proxy Rate Limiting

The monorepo and ejected projects feature optional, self-hosted Redis support for both **Docker** and **Non-Docker (systemd/managed)** deployments.

- **Custom Cache Handler (`cache-handler.js`)**: Implements Next.js 16 `cacheHandler` interface with $O(1)$ tag-based invalidation (`tag:reval:<tag>`).
- **Proxy Rate Limiting (`lib/rate-limit.ts` & `proxy.ts`)**: Limits client IP bursts in the Next.js 16 Node.js proxy layer.
- **Graceful Degradation**: Automatically falls back to in-memory caching and rate limiting if Redis is disabled (`USE_REDIS=false`) or unreachable.

See [REDIS.md](REDIS.md) for full deployment diagrams, configuration flags, and guidance on expanding the infrastructure to Laravel or PostgreSQL.

---

## Headless CMS Integration (Strapi v5)

The Headless CMS integration resides in [`packages/ui/src/lib/utils/cms.ts`](packages/ui/src/lib/utils/cms.ts).

### Provider Fallback & Graceful Degradation

`fetchStrapiCollection` and `fetchStrapiSingleBySlug` implement a 3-tier fallback strategy:

1. **Strapi CMS (First Choice)**: If `STRAPI_URL` is set and Strapi is reachable, live content is fetched.
2. **Prisma Database (Second Choice)**: If Strapi returns empty or encounters a connection timeout, the server action queries PostgreSQL via `@repo/db`.
3. **Static Mock Fixtures (Final Fallback)**: If neither CMS nor Database returns content, static fallback data is served to guarantee zero page downtime.

### Authentication & Authorization Modes

- **Development Mode (`STRAPI_ENABLE_PUBLIC_READ=true`)**:
  Strapi's bootstrap script automatically assigns `find` and `findOne` permissions to the Public role. `STRAPI_API_TOKEN=""` can remain empty during local development.
- **Production Mode (`STRAPI_ENABLE_PUBLIC_READ=false`)**:
  Create a **Read-Only** API Token under Strapi Admin (**Settings** → **API Tokens**) and configure `STRAPI_API_TOKEN` in `.env`.
- **HTTP 401 Protection**: If an invalid token header is provided, Strapi returns `401 Unauthorized`. The CMS utility safely catches the error and falls back to database/mock content without throwing uncaught SSR exceptions.

---

## Essential Documentation and Tutorials

For detailed walkthroughs and architectural guides, refer to the following documentation files:

- **[DOCKER.md](DOCKER.md)**: Environment variables, Docker Compose, and infrastructure guide.
- **[REDIS.md](REDIS.md)**: Redis setup, caching, rate limiting, Docker vs. Non-Docker deployments, and Laravel/Postgres extension guide.
- **[SENTRY.md](SENTRY.md)**: Sentry error logging, exception capture, performance monitoring, and graceful fallback guide.
- **[ONBOARDING.md](ONBOARDING.md)**: Complete developer onboarding guide and project structure.
- **[MONOREPO_GUIDE.md](MONOREPO_GUIDE.md)**: Workspace scripts, package dependencies, and pnpm filters.
- **[SECURITY.md](SECURITY.md)**: Security posture, input sanitization, rate limiting, and CSP policies.

### Step-by-Step Ejection Tutorials (`docs/tutorials/`)
- **[Tutorial 1: Ejection Fundamentals & Setup](docs/tutorials/01-eject-basics.md)**
- **[Tutorial 2: Database Integration & Prisma ORM](docs/tutorials/02-eject-with-database.md)**
- **[Tutorial 3: Redis Caching & Rate Limiting (`--with-redis`)](docs/tutorials/03-eject-with-redis.md)**
- **[Tutorial 4: Sentry Error Logging (`--with-sentry`)](docs/tutorials/04-eject-with-sentry.md)**
- **[Tutorial 5: Strapi v5 Headless CMS (`--with-cms`)](docs/tutorials/05-eject-with-cms.md)**
- **[Tutorial 6: Full-Stack E-Commerce & Corporate Suite](docs/tutorials/06-eject-full-stack.md)**
- **[Tutorial 7: Docker Containerization & CI/CD Deployment](docs/tutorials/07-docker-and-ci-cd.md)**

---

## Pre-Launch Production Hardening

Before deploying client applications to live production environments:

1. **Configure Read-Only Strapi API Tokens**:
   Generate a Read-Only API token in Strapi Admin (**Settings** → **API Tokens**), set `STRAPI_API_TOKEN` in `.env`, and disable `STRAPI_ENABLE_PUBLIC_READ=false`.
2. **Configure Redis Production Credentials**:
   Set `USE_REDIS=true`, `REDIS_PASSWORD` (if authentication is enabled), and ensure `REDIS_URL` or `REDIS_HOST` points to your Redis instance or Docker network container.
3. **Production Secrets & Database Credentials**:
   Generate strong, unique values for `POSTGRES_PASSWORD`, `JWT_SECRET`, `ADMIN_JWT_SECRET`, `TRANSFER_TOKEN_SALT`, and `API_TOKEN_SALT`.
4. **Stripe API Credentials**:
   Update `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET` with live production credentials.
5. **Email Provider Integration**:
   Replace the mock logger in `packages/ui/src/lib/utils/email.ts` with Resend, Nodemailer, or Postmark.
6. **Admin Route Protection**:
   Set `REQUIRE_ADMIN_AUTH=true` in `.env` and integrate NextAuth.js, Supabase Auth, or Firebase Auth in `apps/admin/proxy.ts`.

---

## Quality Assurance and Verification

Maintain code quality, security, unit test coverage, and type safety using workspace validation scripts:

```bash
# Run Node.js unit and integration tests across all apps and packages
pnpm test

# Run unit tests with V8 coverage report and 80%+ threshold enforcement
pnpm test:coverage

# Run Storybook component interaction tests in headless Playwright browser
pnpm test:storybook

# Typecheck TypeScript across all workspace apps and packages
pnpm typecheck

# Run ESLint static analysis across all workspace packages
pnpm lint

# Format codebase with Prettier
pnpm format

# Run security audit scan across dependencies
pnpm audit --audit-level=high
```

### Vitest Unit & Integration Coverage Summary

The repository enforces **80%+ test coverage** across core business logic, proxy middleware (`proxy.ts`), shared packages (`@repo/redis`, `@repo/ui` validators/utilities), and CLI build tooling (`eject.js`):

- **Lines Coverage**: **82.14%** (Target: 80%+)
- **Functions Coverage**: **91.11%** (Target: 80%+)
- **Statements Coverage**: **80.20%** (Target: 80%+)
- **Passing Tests**: **14 Test Suites / 49 Tests Passed**

### Dependency Security & Audit Summary

- **Runtime Web Applications**: **0 Vulnerabilities** across Next.js apps (`shop`, `admin`, `business`, `portfolio`), Prisma `@repo/db`, and `@repo/ui`.
- **Strapi CMS Engine**: Upgraded to **Strapi v5.50.2**, eliminating all runtime SQL injection and relational filter vulnerabilities.
- **Build-Time Sub-Dependencies**: Remaining transitive advisories reside strictly within Strapi Admin's internal build-time compiler pipeline (`tar` CLI export tools, `vite` dev-server bundler). Zero risk on web runtime environments. See [SECURITY.md](SECURITY.md) for detailed audit breakdowns.
