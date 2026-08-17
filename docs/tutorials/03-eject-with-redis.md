# Tutorial 3: Redis Caching & Rate Limiting Ejection (`--with-redis`)

This tutorial explains how to eject standalone applications with Redis caching and rate limiting capabilities using the `--with-redis` flag.

---

## 1. Overview of Redis Feature Flag (`--with-redis`)

Passing `--with-redis` to `eject.js` configures high-performance Redis cache storage and request rate-limiting protection.

### Key Features Added When `--with-redis` Is Enabled:
1. **Redis Client Setup (`lib/redis/config.js`)**: Configures `ioredis` with automatic retries and connection pooling.
2. **Next.js Cache Handler (`lib/redis/cache-handler.js`)**: Provides $O(1)$ tag-based ISR revalidation across container instances.
3. **Proxy Rate Limiting Guard (`proxy.ts`)**: Enforces rate limiting on incoming HTTP requests in Next.js 16 `proxy.ts`.
4. **Documentation & Manifests**: Copies `REDIS.md` and attaches Redis services to generated `docker-compose.yml`.

### Behavior When `--with-redis` Is Omitted:
When `--with-redis` is omitted (e.g. `node eject.js portfolio ...`), `eject.js` automatically strips `ioredis` from `package.json`, deletes `lib/redis/`, and rewrites `proxy.ts` to remove Redis imports and rate-limiting execution blocks, ensuring clean non-Redis compilation.

---

## 2. Ejection Commands with Redis

### Ejecting `shop` Storefront with Redis Support

```bash
node eject.js shop --with-redis ../my-shop-redis
```

### Ejecting `business` App with Admin + Redis

```bash
node eject.js business --with-admin --with-redis ../my-enterprise-app
```

---

## 3. Redis Environment Configuration (`.env`)

Configure your Redis server parameters in `.env`:

```env
# Redis Toggles
USE_REDIS="true"
REQUIRE_REDIS="false"          # Set to true for strict production fail-fast

# Connection Parameters
REDIS_URL="redis://localhost:6379"
REDIS_PASSWORD=""              # Optional authentication password
CACHE_NAMESPACE="my-app-v1"    # Key prefix for cache isolation

# Rate Limiting Parameters
RATE_LIMIT_WINDOW_MS=60000     # Window duration (1 minute)
RATE_LIMIT_MAX_REQUESTS=100    # Max requests per window per IP
RATE_LIMIT_ALL="false"         # Set to true to limit GET requests as well
```

---

## 4. How Redis Operates in the Ejected App

### A. Request Rate Limiting (`proxy.ts`)
Next.js 16 request proxy intercepts incoming calls and checks client IP tokens against sliding window counters in Redis:

```ts
// Ejected proxy.ts snippet (with Redis enabled)
import { rateLimit } from './lib/redis/rate-limit';

export const proxy = async (request: NextRequest) => {
  const rateLimitResponse = await rateLimit(request);
  if (rateLimitResponse) {
    return rateLimitResponse; // Returns 429 Too Many Requests
  }
  // Proceed with response
};
```

### B. In-Memory Graceful Fallback
If `REQUIRE_REDIS="false"` and Redis is unreachable, the client logs a warning and gracefully falls back to memory cache without throwing 500 errors.

---

## 5. Local Development & Testing

Prefer the generated Compose stack (Redis is not published on the host; the Next.js `app` service talks to it on the internal network):

```bash
cd ../my-shop-redis

pnpm install
docker compose up --build -d
docker compose ps   # wait until app and redis are running (healthy)
```

Send rapid HTTP requests to `GET /api/health` to test 429 Rate Limiting (shop rate-limits `/api/` by default; you do not need `RATE_LIMIT_ALL=true`):

```bash
for i in {1..105}; do curl -s -o /dev/null -w "%{http_code}\n" http://localhost:3000/api/health; done
```

You should see HTTP `200` responses followed by `429` once exceeding 100 requests.

For host-side `pnpm dev` instead of Compose, start Redis locally (`docker compose up -d redis` will not expose `6379` on localhost; use `docker run -d -p 6379:6379 --name local-redis redis:7-alpine` or set `REDIS_URL` accordingly), then `pnpm install` and `pnpm dev`.

---

## 6. Next Tutorials

* **[Tutorial 4: Sentry Error Logging (`--with-sentry`)](04-eject-with-sentry.md)**
* **[Tutorial 5: Strapi v5 Headless CMS (`--with-cms`)](05-eject-with-cms.md)**
* **[Tutorial 6: Full-Stack E-Commerce & Corporate Suite](06-eject-full-stack.md)**
* **[Tutorial 7: Docker Containerization & Healthchecks](07-docker-and-ci-cd.md)**
