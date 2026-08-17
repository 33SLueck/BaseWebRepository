# Developer Onboarding & Complete Architecture Guide

Welcome to **BaseWebRepo** — an enterprise-grade Next.js 16 monorepo foundation designed for building, managing, and ejecting high-performance client web applications.

---

## Table of Contents

1. [Overview & Philosophy](#-overview--philosophy)
2. [Tech Stack](#-tech-stack)
3. [Workspace Layout](#-workspace-layout)
4. [Quick Start (Local Development)](#-quick-start-local-development)
5. [Application Breakdown](#-application-breakdown)
6. [Design System & Component Library (`@repo/ui`)](#-design-system--component-library-repoui)
7. [Database & ORM (`@repo/db`)](#-database--orm-repodb)
8. [Client Ejection CLI (`eject.js`)](#-client-ejection-cli-ejectjs)
9. [Infrastructure, Docker & CI/CD](#-infrastructure-docker--cicd)
10. [Troubleshooting & Gotchas](#-troubleshooting--gotchas)

---

## Overview & Philosophy

This repository is built for **speed, scalability, and seamless client delivery**:

- **Centralized Development**: Build components, themes, database schemas, and feature patterns once in shared packages (`@repo/ui`, `@repo/db`).
- **Micro-Application Ecosystem**: Maintain independent storefront, business, portfolio, and admin applications within a single monorepo workspace.
- **Standalone Client Ejection**: Deliver clean, self-contained client repositories without monorepo overhead using the automated `eject.js` CLI script.

---

## Tech Stack

| Layer               | Technology         | Description                                               |
| :------------------ | :----------------- | :-------------------------------------------------------- |
| **Framework**       | Next.js `16.2.10`  | App Router, Server Actions, `proxy.ts` request handlers.  |
| **UI & Logic**      | React `19.2.4`     | Server & Client Components, Framer Motion animations.     |
| **Language**        | TypeScript `5.x`   | Strict type checking across packages and apps.            |
| **Styling**         | Tailwind CSS v4    | HSL CSS custom property tokens + `@source` scanning.      |
| **Database**        | Prisma ORM `7.x`   | PostgreSQL schema, Prisma Client singleton, seed scripts. |
| **Payments**        | Stripe SDK         | Checkout session integration & Webhook listeners.         |
| **Auth**            | NextAuth / Auth.js | Modular authentication & `proxy.ts` route protection.     |
| **Tooling**         | Storybook `10.5`   | Isolated component workbench & visual testing.            |
| **Containers**      | Docker & Compose   | Multi-stage Dockerfiles + PostgreSQL database container.  |
| **Package Manager** | pnpm `11.13`       | Monorepo workspace linking & script execution.            |

---

## Workspace Layout

```text
basewebrepo/
├── apps/
│   ├── admin/             # Next.js App: CMS & Store Control Panel (Port 3002)
│   ├── shop/              # Next.js App: E-Commerce Storefront (Port 3000)
│   ├── business/          # Next.js App: B2B Showcase & Corporate Template (Port 3001)
│   ├── portfolio/         # Next.js App: Developer Portfolio & Lead Capture (Port 3003)
│   └── cms/               # Strapi v5 Headless CMS (Port 1337)
├── packages/
│   ├── ui/                # Shared Design System
│   ├── db/                # Prisma ORM (PostgreSQL)
│   ├── redis/             # Optional cache & rate limiting
│   └── sentry/            # Optional error logging (`@repo/sentry`)
├── docs/tutorials/        # Eject tutorials 01–07
├── .github/workflows/     # CI/CD Pipeline
├── docker-compose.yml     # Postgres, Redis, Strapi, Next apps
├── eject.js               # Standalone Client Ejector CLI
├── pnpm-workspace.yaml
└── ONBOARDING.md
```

---

## Quick Start (Local Development)

### 1. Prerequisites

Ensure you have the following installed on your machine:

- **Node.js**: `>= 22.0.0`
- **pnpm**: `>= 11.13.0` (`npm install -g pnpm`)

### 2. Installation & Workspace Setup

Clone the repository and install dependencies:

```bash
git clone <repo-url> basewebrepo
cd basewebrepo
pnpm install
```

### 3. Generate Database Client

Generate the Prisma ORM client:

```bash
pnpm --filter @repo/db run db:generate
```

### 4. Running Development Servers

| App / Tool           | Command                       | Local URL                     | Description                        |
| :------------------- | :---------------------------- | :---------------------------- | :--------------------------------- |
| **`apps/shop`**      | `pnpm --filter shop dev`      | `http://localhost:3000`       | E-Commerce Storefront              |
| **`apps/business`**  | `pnpm --filter business dev`  | `http://localhost:3001`       | Corporate B2B Showcase             |
| **`apps/admin`**     | `pnpm --filter admin dev`     | `http://localhost:3002`       | Admin dashboard (monorepo process) |
| **`apps/portfolio`** | `pnpm --filter portfolio dev` | `http://localhost:3003`       | Developer Portfolio & Lead Capture |
| **`apps/cms`**       | `pnpm --filter cms develop`   | `http://localhost:1337/admin` | Strapi v5 Headless CMS             |
| **Storybook**        | `pnpm run storybook`          | `http://localhost:6006`       | Shared UI Component Library        |

---

## Application Breakdown

### 1. `apps/admin` (CMS & Control Panel)

- **Overview Dashboard (`/`)**: High-level revenue cards (`StatCard`), dynamic revenue bar chart (`AdminChart`), and recent orders feed.
- **Product Catalog CMS (`/products`)**: Create, edit, and delete products with modal dialog forms (`Modal`, `Input`, `FormField`).
- **Order Management (`/orders`)**: Order status fulfillment workflow (`Pending`, `Processing`, `Shipped`, `Completed`).
- **Inquiry Inbox (`/messages`)**: Support inquiry inbox with email reply modal.
- **Security**: Next.js 16 `proxy.ts` request interceptor ([proxy.ts](file:///home/dci-student/Dokumente/basewebrepo/apps/admin/proxy.ts)).

### 2. `apps/shop` (E-Commerce Storefront)

- Product grid with Framer Motion layout animations.
- Dynamic route handlers: `/products/[slug]` and `/categories/[slug]`.
- Global cart state powered by `CartProvider` and slide-over `CartDrawer`.
- Checkout Server Actions (`checkout.actions.ts`) & Stripe payment checkout helper with webhook listener ([route.ts](file:///home/dci-student/Dokumente/basewebrepo/apps/shop/app/api/webhooks/stripe/route.ts)).

### 3. `apps/portfolio` (Developer Portfolio & Lead Capture)

- **Hero & Project Gallery**: Interactive showcase of selected client projects (`GallerySection`) with smooth animations (`FadeIn`, `PageTransition`).
- **About & Skill Matrix**: Highlighting core competencies, developer background, and technology badges (`SplitSection`, `Badge`).
- **Contact & Lead Capture**: Server Action integration (`submitPortfolioContactAction`) for client inquiries and messaging.

### 4. `apps/business` (Corporate B2B Showcase)

- **Hero & Value Proposition**: High-impact landing page tailored for agency and enterprise service offerings.
- **Features & Statistics**: Key business benefits overview (`BenefitsSection`) and key metric trackers (`StatsSection`).
- **Roadmap & Conversion**: Process timeline steps (`TimelineSection`) and lead generation call-to-action sections (`CtaSection`).

---

## Design System & Component Library (`@repo/ui`)

All visual elements are exported from `@repo/ui`:

- **UI Primitives** (47+): `AdminSidebar`, `StatCard`, `AdminChart`, `DataTable`, `Button`, `Badge`, `Modal`, `Input`, `Drawer`, `Accordion`, `Avatar`, `Toast`, `Tooltip`.
- **Patterns** (24+): `Header`, `Footer`, `CheckoutSection`, `ContactSection`, `ProductCatalogSection`, `ProductDetailView`, `Hero`, `PricingSection`.
- **Providers & Hooks**: `ThemeProvider` (light/dark theme switching), `CartProvider`, `useCart()`, `useTheme()`, `cn()` utility.

---

## Database & ORM (`@repo/db`)

Database models are defined in [schema.prisma](file:///home/dci-student/Dokumente/basewebrepo/packages/db/prisma/schema.prisma):

- **User & Account**: Auth models for NextAuth / Auth.js or Supabase integration.
- **Product & Category**: Storefront catalog data models.
- **Order & OrderItem**: E-commerce order records.
- **ContactMessage**: Support inquiries submitted via contact Server Actions.

To seed the database with sample data:

```bash
pnpm --filter @repo/db run db:seed
```

---

## Client Ejection CLI (`eject.js`)

When delivering a finished application to a client, run `eject.js` to generate a self-contained repository. **Eject outside this monorepo** (`../my-app` or `/tmp/my-app`). Follow [docs/tutorials](docs/tutorials/01-eject-basics.md).

### Ejecting Options

```bash
# Standalone admin (monorepo port 3002; ejected app listens on PORT, default 3000)
node eject.js admin ../my-client-admin

# Storefront + Admin at http://localhost:3000/admin (same Next.js process)
node eject.js shop --with-admin ../my-client-ecommerce

# Optional flags: --with-cms --with-redis --with-sentry
node eject.js shop --with-admin --with-cms --with-redis --with-sentry ../my-fullstack

node eject.js portfolio ../my-client-portfolio
```

### What `eject.js` Handles Automatically:

1. Copies application code and shared `@repo/ui` source into local `./src/`.
2. Copies Prisma schema; ejected `db:push` is `prisma db push` (no `--accept-data-loss`).
3. Always writes `docker-compose.yml` (service name `app`) plus `Dockerfile`.
4. Drops all `workspace:*` deps. `--with-redis` keeps `ioredis`; `--with-sentry` adds `@sentry/nextjs` and `lib/sentry/`.
5. With `--with-admin`, Admin is `/admin` on the same app — not a second process on port 3002.
6. Initializes a fresh `git` repository in the client directory.

---

## Infrastructure, Docker & CI/CD

### 1. Docker Compose

Run the monorepo stack (PostgreSQL, Redis, Strapi, Next apps) with Docker Compose:

```bash
docker compose up --build -d
```

Ejected projects use their own `docker-compose.yml` (service `app`). See [Tutorial 7](docs/tutorials/07-docker-and-ci-cd.md).

### 2. GitHub Actions CI Pipeline

The pipeline [.github/workflows/ci.yml](file:///home/dci-student/Dokumente/basewebrepo/.github/workflows/ci.yml) automatically executes on pull requests:

- `pnpm typecheck` across all workspace targets.
- `pnpm lint` for code quality standards.
- `pnpm build` production compilation check.

---

## Troubleshooting & Gotchas

1. **Prisma Type Resolution**:
   If TypeScript reports missing Prisma types, run `npx prisma generate` inside `packages/db`. Types are output directly to `packages/db/src/generated/client`.

2. **Tailwind CSS v4 Styling**:
   If a component in `@repo/ui` appears unstyled, ensure `app/globals.css` includes the `@source` scan directive:

   ```css
   @source '../../../packages/ui/src/**/*.{ts,tsx}';
   ```

3. **Next.js 16 Request Interception**:
   Use `proxy.ts` in the app root folder instead of `middleware.ts` per Next.js 16 conventions.
