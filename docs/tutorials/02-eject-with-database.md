# Tutorial 2: Database Integration & Prisma ORM Ejection

This tutorial guides you through ejecting applications that require PostgreSQL database persistence via Prisma 7 ORM, including seeding initial administrative credentials and model schemas.

---

## 1. Overview of Database Support in Ejected Apps

Certain templates (`shop` storefront, `admin` dashboard, or any app ejected with `--with-admin` or `--with-cms`) include built-in Prisma 7 database integrations.

When ejecting a database-enabled project:
1. Prisma models and schema (`prisma/schema.prisma`) are copied into the ejected root.
2. The Prisma database seed script (`prisma/seed.ts`) is included.
3. `"bcryptjs"` and `"@types/bcryptjs"` are automatically added to `package.json` dependencies to ensure seed password hashing works out of the box.
4. Prisma Client output is configured to generate directly into `./src/db/generated/client`.
5. Standalone `Dockerfile` scripts include conditional `RUN pnpm db:generate` commands during build time.

---

## 2. Ejection Commands with Database Integration

### Ejecting `shop` (Includes Storefront Database by Default)

```bash
node eject.js shop ../my-shop-db
```

### Ejecting `business` with Admin Dashboard & Database (`--with-admin`)

```bash
node eject.js business --with-admin ../my-corporate-suite
```

---

## 3. Database Environment Setup (`.env`)

`eject.js` already writes `.env` from `.env.example`. Host Prisma talks to Compose Postgres on the **published** port (`POSTGRES_PORT`, default **5435**):

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=changeme_use_a_strong_password
POSTGRES_DB=basewebdb
POSTGRES_PORT=5435
PORT=3000

# Host / pnpm db:* (matches the published Compose port)
DATABASE_URL=postgresql://postgres:changeme_use_a_strong_password@localhost:5435/basewebdb?schema=public

# Next.js app container (internal Docker DNS; port 5432)
DATABASE_URL_DOCKER=postgresql://postgres:changeme_use_a_strong_password@postgres:5432/basewebdb?schema=public
```

Change `POSTGRES_PORT` if 5435 is already in use, and keep `DATABASE_URL` in sync. See [DOCKER.md](../../DOCKER.md).

---

## 4. Step-by-Step Database Initialization

Follow these commands in order after ejecting your project:

### Step 1: Install Dependencies
```bash
cd ../my-corporate-suite
pnpm install
```

### Step 2: Start PostgreSQL

Ejected projects include `docker-compose.yml`. Start Postgres before Prisma commands (default host port **5435**; change `POSTGRES_PORT` in `.env` if that port is taken):

```bash
docker compose up -d postgres
```

### Step 3: Generate Prisma Client
Generates TypeScript client types from `prisma/schema.prisma`:
```bash
pnpm db:generate
```

Expected Output:
```
Loaded Prisma config from prisma.config.ts.
Prisma schema loaded from prisma/schema.prisma.
✔ Generated Prisma Client (v7.9.1) to ./src/db/generated/client in 150ms
```

### Step 4: Push Database Schema
Applies database tables, indexes, and relations to your local PostgreSQL instance:
```bash
pnpm db:push
```

### Step 5: Seed Initial Database Records
Executes `prisma/seed.ts` to insert initial categories, sample products, and default admin user credentials (`admin@baseweb.com` / `password123`):
```bash
pnpm db:seed
```

Expected Output:
```
🌱 Seeding database...
✔ Created default admin user (admin@baseweb.com)
✔ Created default categories and sample products
✅ Database seeding completed successfully.
```

---

## 5. Verification & Development

Run the development server to verify database connectivity:

```bash
pnpm dev
```

Visit [http://localhost:3000](http://localhost:3000). With `--with-admin`, the dashboard is the same Next.js app at [http://localhost:3000/admin](http://localhost:3000/admin) (not a second process on port 3002).

---

## 6. Troubleshooting Common Database Issues

* **`PrismaClientInitializationError` / Connection Refused**:
  Ensure PostgreSQL is running locally (`pg_isready` or `docker compose up -d postgres`) and that `DATABASE_URL` in `.env` matches your credentials.
* **`Module not found: @repo/db`**:
  Ejected apps resolve local Prisma clients via `./src/db/generated/client`. Ensure `pnpm db:generate` has been executed.

---

## 7. Next Tutorials

* **[Tutorial 3: Redis Caching & Rate Limiting (`--with-redis`)](03-eject-with-redis.md)**
* **[Tutorial 4: Sentry Error Logging (`--with-sentry`)](04-eject-with-sentry.md)**
* **[Tutorial 5: Strapi v5 Headless CMS (`--with-cms`)](05-eject-with-cms.md)**
* **[Tutorial 6: Full-Stack E-Commerce & Corporate Suite](06-eject-full-stack.md)**
