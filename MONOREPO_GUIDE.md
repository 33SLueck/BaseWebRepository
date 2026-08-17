# BaseWebRepo - Monorepo & Eject Guide

Welcome to the modular workspace foundation for your freelance projects. This repository uses **pnpm workspaces** to split code into shared packages and application templates, so you can develop centrally and ship lightweight standalone codebases to clients.

---

## Workspace Structure

```text
basewebrepo/
├── apps/
│   ├── portfolio/       # Next.js: Portfolio (port 3003)
│   ├── business/        # Next.js: Corporate template (port 3001)
│   ├── shop/            # Next.js: E-commerce (port 3000)
│   ├── admin/           # Next.js: Admin dashboard (port 3002 in the monorepo)
│   └── cms/             # Strapi v5 (port 1337)
├── packages/
│   ├── ui/              # Design system
│   ├── db/              # Prisma 7 / PostgreSQL
│   ├── redis/           # Optional cache & rate limiting
│   └── sentry/          # Optional error logging
├── docs/tutorials/      # Eject tutorials 01–07
├── docker-compose.yml
├── eject.js
├── package.json
└── pnpm-workspace.yaml
```

- **`packages/ui`**: Shared primitives, patterns, hooks, and the Strapi REST helpers (`src/lib/utils/cms.ts`).
- **`apps/*`**: Next.js (and Strapi) templates that import from `@repo/ui` / `@repo/db` in the monorepo.

---

## Development Workflow

### 1. Install Dependencies

```bash
pnpm install
```

Requires **Node.js 22+** and **pnpm 11.13.1+**.

### 2. Run a Specific App

```bash
pnpm --filter portfolio dev
pnpm --filter business dev
pnpm --filter shop dev
pnpm --filter admin dev
pnpm --filter cms develop
```

In the **monorepo**, Admin is `http://localhost:3002`. After `eject.js --with-admin`, Admin is the same Next.js app at `http://localhost:3000/admin`.

### 3. Run Storybook

```bash
pnpm run storybook
```

---

## Client Project Ejecting

Never hand over the entire monorepo. Eject **outside** this repo (`../my-app` or `/tmp/my-app`).

```bash
node eject.js <template> [--with-admin] [--with-cms] [--with-redis] [--with-sentry] <destination>
```

Templates: `portfolio`, `business`, `shop`, `admin`.

```bash
node eject.js portfolio ../client-max-portfolio
node eject.js shop --with-admin --with-cms --with-redis --with-sentry ../client-shop
```

What the script does:

1. Copies the template (including `app/api/health`) and `packages/ui/src` into `src/`.
2. Merges dependencies and **removes all `workspace:*` packages**.
3. Always writes `docker-compose.yml` (service name **`app`**) and a production `Dockerfile`.
4. `--with-redis`: keeps `lib/redis` and `ioredis`. `--with-sentry`: copies `lib/sentry` and adds `@sentry/nextjs`.
5. `--with-cms`: copies `apps/cms`, adds workspace package `apps/cms`, and mounts `docker/init-strapi-schema.sql`.
6. `--with-admin`: mounts Admin at `/admin` on the same Next.js process.
7. `git init` in the destination.

Step-by-step: [docs/tutorials/01-eject-basics.md](docs/tutorials/01-eject-basics.md).

---

## Docker Deployment Options

### Option A: Ejected Compose (recommended for clients)

Every eject includes `docker-compose.yml`. From the ejected folder:

```bash
cd ../client-max-portfolio
docker compose up --build -d
docker compose ps    # wait until app is running (healthy)
curl -s http://localhost:3000/api/health
docker compose stop  # do not use down -v
```

Details: [docs/tutorials/07-docker-and-ci-cd.md](docs/tutorials/07-docker-and-ci-cd.md).

You can still `docker build` / `docker run` the `Dockerfile` alone; Compose is what the tutorials verify.

### Option B: Monorepo Compose

From the repo root:

```bash
docker compose up --build -d
```
