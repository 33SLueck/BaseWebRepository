# Tutorial 1: Ejection Fundamentals & Standalone Application Setup

Welcome to the **BaseWebRepo Ejection System** tutorial series. This guide covers fundamental ejection concepts, how the `eject.js` CLI script extracts monorepo templates into self-contained standalone projects, and basic usage without optional feature flags.

---

## 1. Overview & Core Ejection Concept

`BaseWebRepo` is designed as a modular monorepo template generator. Rather than delivering a complex monorepo to clients, `eject.js` allows developers to extract individual web applications (`portfolio`, `business`, `shop`, or `admin`) into clean, independent repositories with zero monorepo overhead.

When an app is ejected:
1. Application source code (`apps/<template>`) is copied to the root of the destination folder.
2. Shared design primitives and components (`packages/ui/src`) are copied directly into `src/` inside the destination.
3. Monorepo import paths (`@repo/ui`, `@/`) are automatically re-mapped to local source directories.
4. Tailwind CSS v4 `@source` directives are updated to scan both `./app/` and `./src/` components.
5. Standalone tooling files (`package.json`, `tsconfig.json`, `next.config.ts`, `Dockerfile`, `.env.example`, `.gitignore`) are generated.
6. A clean, isolated Git repository is initialized automatically.

---

## 2. Basic Ejection Syntax & Available Templates

Ejection commands are executed from the monorepo root using Node.js:

```bash
node eject.js <template> <destination> [options]
```

### Available Base Templates

| Template | Description | Recommended Scope |
| :--- | :--- | :--- |
| `portfolio` | Fast, lightweight static/SSR portfolio showcase with Framer Motion animations | Personal sites, agency showcases |
| `business` | Modern corporate landing page and service overview app | Corporate client web applications |
| `shop` | Feature-rich e-commerce storefront with product catalog, cart, and checkout | Online stores, digital product sales |
| `admin` | Comprehensive management dashboard with metrics, orders, user role access | Internal client back-office tools |

---

## 3. Minimal Ejection Examples (Without Flags)

### Ejecting the `portfolio` Template

```bash
node eject.js portfolio ../my-portfolio-app
```

**Output:**
```
🚀 Ejecting "portfolio" to "/home/user/my-portfolio-app"...
Copying application files for portfolio...
Copying shared UI source components...
Copying Prisma database schema and models...
Copying tooling configs and deployment manifests...
Building package.json dependency manifest...
Configuring local TypeScript module mapping...
Initializing git repository...
Success! Standalone "portfolio" ejected successfully to:
👉 /home/user/my-portfolio-app
```

### Ejecting the `business` Template

```bash
node eject.js business ../my-business-app
```

### Ejecting the `shop` Template

```bash
node eject.js shop ../my-shop-app
```

### Ejecting the `admin` Template

```bash
node eject.js admin ../my-admin-dashboard
```

---

## 4. Resulting Standalone Project Structure

> **Eject outside this monorepo.** Use `../my-app` or `/tmp/my-app`, not a folder inside `basewebrepo/`. Ejecting into the workspace makes pnpm inherit the parent `pnpm-workspace.yaml` and can skip real installs (`workspace:*` packages, lint plugins).

After ejecting `portfolio` to `../my-portfolio-app`, the directory structure is organized as follows:

```
my-portfolio-app/
├── app/                      # Next.js 16 App Router routes & pages
│   ├── api/health/route.ts   # GET /api/health
│   ├── layout.tsx            # Root layout
│   ├── page.tsx              # Primary landing page
│   └── globals.css           # Tailwind v4 stylesheet (@source app + src)
├── src/                      # Ejected UI components & utilities
│   ├── components/ui/        # Button, Card, Dialog, Form primitives
│   ├── lib/utils/            # Utility functions (cn, formatters)
│   └── styles/               # CSS design tokens & prose utilities
├── public/                   # Static images and public assets (when present)
├── .env.example              # Pre-configured environment template
├── .gitignore                # Standard Git ignore rules
├── Dockerfile                # Standalone multi-stage Docker build with HEALTHCHECK
├── docker-compose.yml        # Always generated (portfolio: app service only)
├── next.config.ts            # Next.js 16 standalone configuration
├── package.json              # Standalone dependencies (no workspace references)
├── proxy.ts                  # Next.js 16 Proxy handler for security headers
└── tsconfig.json             # TypeScript path mappings (@/* -> app/*, src/*)
```

---

## 5. Getting Started with an Ejected Project

Navigate to your newly ejected directory, install dependencies, and launch the development server:

```bash
cd ../my-portfolio-app

# 1. Install dependencies
pnpm install

# 2. Start development server
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to inspect your running application. Health check: [http://localhost:3000/api/health](http://localhost:3000/api/health).

Every eject also ships `docker-compose.yml` (service name `app`). After `pnpm install`:

```bash
docker compose up --build -d
docker compose ps   # wait until app is running (healthy)
curl -s http://localhost:3000/api/health
docker compose stop # do not use -v; keep volumes
```

---

## 6. Next Steps & Recommended Reading

Now that you understand basic ejection, explore adding backend services and infrastructure features:

* **[Tutorial 2: Database Integration & Prisma ORM Ejection](02-eject-with-database.md)**
* **[Tutorial 3: Redis Caching & Rate Limiting Ejection (`--with-redis`)](03-eject-with-redis.md)**
* **[Tutorial 4: Sentry Error Logging (`--with-sentry`)](04-eject-with-sentry.md)**
* **[Tutorial 5: Strapi v5 Headless CMS (`--with-cms`)](05-eject-with-cms.md)**
* **[Tutorial 6: Full-Stack E-Commerce & Corporate Suite](06-eject-full-stack.md)**
* **[Tutorial 7: Docker Containerization & Healthchecks](07-docker-and-ci-cd.md)**
