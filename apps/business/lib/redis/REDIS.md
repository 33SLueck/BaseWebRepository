# Redis Architecture & Integration Guide

This application includes optional, production-ready Redis integration for **HTTP response caching (ISR & tag-based revalidation)** and **Proxy rate limiting**.

The setup is designed for dual deployment models:

1. **Docker Setup (Recommended for VPS / Large Applications)**
2. **Non-Docker Setup (Direct Builds / Single-Page Sites / Managed Redis)**

---

## Architecture Overview

```
                      +------------------------------------------+
                      |               Next.js App                |
                      +--------------------+---------------------+
                                           |
                   +-----------------------+-----------------------+
                   |                                               |
         [proxy.ts Middleware]                             [next.config.ts]
                   |                                               |
        (lib/redis/rate-limit.ts)              (lib/redis/cache-handler.js)
                   |                                               |
                   +-----------------------+-----------------------+
                                           |
                                  (lib/redis/index.ts)
                                           |
                    +----------------------+----------------------+
                    |                                             |
             (USE_REDIS=true?)                             (Fallback)
                    |                                             |
           +--------+--------+                           +--------+--------+
           | Redis Server    |                           | In-Memory Map   |
           | (Docker / Host) |                           | Cache & Limit   |
           +-----------------+                           +-----------------+
```

---

## Deployment Models

### 1. Docker Setup (VPS with Docker Compose)

In a containerized setup, Redis runs as an isolated service inside the internal Docker network.

`docker-compose.yml`:

```yaml
services:
  redis:
    image: redis:7-alpine
    container_name: ${APP_NAME}-redis
    restart: always
    # Secured inside internal Docker network (port 6379 not exposed externally)
    command: redis-server --save 60 1 --loglevel warning ${REDIS_PASSWORD:+--requirepass "${REDIS_PASSWORD}"}
    volumes:
      - redis_data:/data

  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: ${APP_NAME}-app
    restart: always
    ports:
      - '${PORT:-3000}:3000'
    environment:
      - NODE_ENV=production
      - USE_REDIS=true
      - REDIS_URL=${REDIS_URL_DOCKER:-redis://redis:6379}
    depends_on:
      - redis

volumes:
  redis_data:
```

### 2. Non-Docker Setup (Host / Managed Redis)

If you are running the project directly on a VPS via `pnpm build && pnpm start`, or connecting to a Managed Redis service (e.g. Upstash, Redis Labs):

1. **Local Systemd Redis (Ubuntu / Debian)**:
   ```bash
   sudo apt update
   sudo apt install redis-server
   sudo systemctl enable --now redis-server
   ```
2. **Environment Configuration (`.env`)**:
   ```env
   USE_REDIS=true
   REDIS_URL=redis://localhost:6379
   # Or using separate parameters:
   # REDIS_HOST=localhost
   # REDIS_PORT=6379
   # REDIS_PASSWORD=your_password
   ```

---

## Features & Usage

### 1. Custom HTTP Cache Handler (`cache-handler.js`)

Next.js 16 delegates ISR and revalidation caching to `cache-handler.js`.

- **O(1) Tag-Based Revalidation**: When `revalidateTag('products')` is called, Redis sets `tag:reval:products = Date.now()`. Cached items check tag timestamps on fetch using `MGET`.
- **Graceful Fallback**: If Redis becomes unreachable, the handler seamlessly degrades to an in-memory cache without crashing requests.

### 2. Middleware Rate Limiting (`lib/redis/rate-limit.ts` & `proxy.ts`)

The `proxy.ts` request handler limits request bursts per IP address using a sliding/fixed window counter (`ratelimit:<IP>:<window>`).

- Returns HTTP status `429 Too Many Requests` when limits are exceeded.
- Configurable via `.env`:
  ```env
  RATE_LIMIT_MAX_REQUESTS=100
  RATE_LIMIT_WINDOW_MS=60000
  ```

---

## Extending the Stack (Laravel & PostgreSQL)

The Redis and Docker setup is designed so that future services can easily hook into the same infrastructure.

### Adding a Laravel Backend

To add a Laravel API or worker:

1. Attach Laravel to the same Docker network in `docker-compose.yml`.
2. Set Laravel's `.env`:
   ```env
   REDIS_HOST=redis
   REDIS_PORT=6379
   REDIS_PASSWORD=null
   ```
3. Laravel can now share Redis for queued jobs, broadcast events, or session storage.

### Adding PostgreSQL

Uncomment or attach a `postgres` service:

```yaml
postgres:
  image: postgres:16-alpine
  container_name: ${APP_NAME}-postgres
  restart: always
  environment:
    POSTGRES_USER: ${POSTGRES_USER}
    POSTGRES_PASSWORD: ${POSTGRES_PASSWORD}
    POSTGRES_DB: ${POSTGRES_DB}
  volumes:
    - postgres_data:/var/lib/postgresql/data
```
