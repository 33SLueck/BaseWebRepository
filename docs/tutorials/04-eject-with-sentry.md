# Tutorial 4: Sentry Error Logging & Performance Monitoring (`--with-sentry`)

This tutorial demonstrates how to eject standalone applications equipped with Sentry real-time exception tracking and performance tracing using the `--with-sentry` flag. Sentry is **optional**. Live Sentry SaaS is not required: an empty DSN still boots and logs to the console.

---

## 1. Overview of Sentry Integration (`--with-sentry`)

Enabling `--with-sentry` attaches a production-ready Sentry integration layer to your ejected application.

### With `--with-sentry`:
1. **Sentry Utility Module (`lib/sentry/index.ts`)**: Copied from `packages/sentry`. `captureException` / `captureMessage` dynamically import `@sentry/nextjs` when a DSN is set.
2. **SDK dependency**: Adds `@sentry/nextjs` to `package.json`. Workspace protocol packages (`@repo/sentry`) are never left in the ejected manifest.
3. **Graceful Fallbacks**: If `USE_SENTRY="false"` or `SENTRY_DSN` is empty, operations log to `console` without breaking runtime.
4. **Documentation**: Attaches `SENTRY.md` and keeps `SENTRY_*` in `.env.example`.

### Without `--with-sentry`:
`eject.js` does **not** copy `lib/sentry`, does **not** add `@sentry/nextjs`, strips Sentry env from `.env.example`, and rewrites shop/admin call sites so the app still compiles.

---

## 2. Ejection Commands with Sentry

### Ejecting `portfolio` App with Sentry Monitoring

```bash
node eject.js portfolio --with-sentry ../my-portfolio-sentry
```

### Ejecting `shop` App with Sentry Monitoring

```bash
node eject.js shop --with-sentry ../my-shop-sentry
```

### Same templates without Sentry (default)

```bash
node eject.js shop ../my-shop-no-sentry
```

---

## 3. Sentry Environment Variables (`.env`)

Configure your Sentry DSN parameters in `.env` (only present when the flag was used):

```env
# Sentry Feature Toggles
USE_SENTRY="true"

# Sentry DSN Identifiers
SENTRY_DSN="https://your-key@o0.ingest.sentry.io/0"
NEXT_PUBLIC_SENTRY_DSN="https://your-key@o0.ingest.sentry.io/0"

# Performance Tracing Sample Rate (0.0 to 1.0)
SENTRY_TRACES_SAMPLE_RATE="0.1"
```

Leave `SENTRY_DSN` empty (or set `USE_SENTRY=false`) to keep the console fallback. The Next.js app still starts.

---

## 4. Capturing Errors in Application Code

The ejected `lib/sentry/index.ts` is imported via the `@repo/sentry` path alias (mapped to `./lib/sentry/index.ts`):

```ts
import { captureException, captureMessage } from '@repo/sentry';

try {
  // Execute business logic
} catch (error) {
  captureException(error, { extra: { userId: '123', action: 'checkout' } });
}

captureMessage('User completed subscription upgrade', { level: 'info' });
```

---

## 5. Testing Sentry Setup Locally

1. Set `USE_SENTRY="true"` and optionally a valid `SENTRY_DSN` in `.env`.
2. Start the app: `pnpm install` then `pnpm dev`, or `docker compose up --build -d`.
3. Trigger an uncaught error or call `captureException(new Error("Test Sentry Error"))`.
4. With a real DSN, inspect your Sentry dashboard. With an empty DSN, confirm console fallback and that `/` and `/api/health` still respond.

---

## 6. Next Tutorials

* **[Tutorial 5: Strapi v5 Headless CMS (`--with-cms`)](05-eject-with-cms.md)**
* **[Tutorial 6: Full-Stack E-Commerce & Corporate Suite](06-eject-full-stack.md)**
* **[Tutorial 7: Docker Containerization & Healthchecks](07-docker-and-ci-cd.md)**
