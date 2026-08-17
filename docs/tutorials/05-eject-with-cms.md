# Tutorial 5: Strapi v5 Headless CMS Integration (`--with-cms`)

This tutorial covers ejecting applications integrated with a self-hosted Strapi v5 Headless Content Management System using the `--with-cms` flag.

---

## 1. Overview of Strapi CMS Ejection (`--with-cms`)

When `--with-cms` is passed to `eject.js`, Strapi v5 Headless CMS source files (`apps/cms`) are bundled into the ejected destination, providing content editors with an admin interface for managing site content.

### What Gets Ejected with `--with-cms`:
1. **CMS Application Source (`apps/cms/`)**: Strapi v5 configuration and content types (**Product**, **Article**, **Project**).
2. **CMS client in the UI package**: After eject, Next.js pages call Strapi via `src/lib/utils/cms.ts` (`fetchStrapiCollection`, `fetchStrapiSingleBySlug`). There is no separate `lib/cms/` folder.
3. **Database Schema Integration**: `apps/cms/config/database.js` uses PostgreSQL schema `strapi`.
4. **Standalone Docker Compose Integration**: `docker-compose.yml` includes Next.js `app`, PostgreSQL (with `docker/init-strapi-schema.sql` creating schema `strapi`), and Strapi CMS.
5. **pnpm workspace**: Ejected `pnpm-workspace.yaml` includes `apps/cms` so `pnpm install` at the root installs CMS dependencies.

---

## 2. Ejection Commands with CMS

### Ejecting `shop` Storefront with Strapi CMS

```bash
node eject.js shop --with-cms ../my-shop-cms
```

### Ejecting `business` App with Corporate Admin + Strapi CMS

```bash
node eject.js business --with-admin --with-cms ../my-enterprise-site
```

---

## 3. Environment Variable Configuration (`.env`)

Configure your Strapi CMS connection parameters in `.env`:

```env
# Strapi CMS Server Parameters
STRAPI_PORT=1337
STRAPI_URL="http://localhost:1337"

# Authentication & Security Keys
STRAPI_API_TOKEN="your_read_only_api_token_here"
JWT_SECRET="super_secret_jwt_key_min_32_chars"
ADMIN_JWT_SECRET="super_secret_admin_jwt_key_min_32_chars"
APP_KEYS="key1,key2,key3,key4"
API_TOKEN_SALT="secret_api_token_salt"
TRANSFER_TOKEN_SALT="secret_transfer_token_salt"

# Content Access Toggles
STRAPI_ENABLE_PUBLIC_READ="true"
CMS_AUTO_SEED="true"
```

---

## 4. Initializing Strapi CMS & Next.js App

### Step 1: Install Dependencies
```bash
cd ../my-shop-cms
pnpm install
```

### Step 2: Start PostgreSQL and Strapi (Compose)

Schema `strapi` is created by `docker/init-strapi-schema.sql` on first Postgres init:

```bash
docker compose up --build -d postgres cms
docker compose ps   # wait until postgres and cms are running (healthy)
```

Strapi Admin: [http://localhost:1337/admin](http://localhost:1337/admin). Create your initial Super Admin user.

### Step 3: Start Next.js (host) or the full stack

Host Next.js (Postgres/CMS already in Compose):

```bash
pnpm dev
```

Or run the Next.js `app` container as well:

```bash
docker compose up --build -d
```

To run Strapi on the host instead of Compose (Postgres must still be up, schema `strapi` must exist):

```bash
pnpm --filter cms develop
```

---

## 5. Production Hardening for Strapi CMS

Before launching Strapi CMS to live production:
1. Log into Strapi Admin (**Settings** → **API Tokens**).
2. Generate a new **Read-Only API Token**.
3. Add token to `.env`: `STRAPI_API_TOKEN="eyJhbG..."`.
4. Set `STRAPI_ENABLE_PUBLIC_READ="false"` in `.env` to restrict public REST routes.

---

## 6. Next Tutorials

* **[Tutorial 6: Full-Stack E-Commerce & Corporate Suite](06-eject-full-stack.md)**
* **[Tutorial 7: Docker Containerization & Healthchecks](07-docker-and-ci-cd.md)**
