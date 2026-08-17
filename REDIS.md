# Redis Architecture & Integration Guide

This repository and ejected applications include production-ready Redis integration for **HTTP response caching (ISR & tag-based revalidation)** and **Proxy rate limiting**.

The setup is available both as a monorepo workspace package ([`packages/redis`](file:///home/dci-student/Dokumente/basewebrepo/packages/redis)) (`@repo/redis`) and as a self-contained module in each application and ejected codebase.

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
                                 (lib/redis/config.js)
                                 (lib/redis/index.ts)
                                           |
                    +----------------------+----------------------+
                    |                                             |
             (REQUIRE_REDIS=true)                       (REQUIRE_REDIS=false)
                    |                                             |
           +--------+--------+                           +--------+--------+
           | Redis Server    |                           | In-Memory Map   |
           | (Strict Mode)   |                           | Fallback        |
           +-----------------+                           +-----------------+
```

---

## Shared Module Structure

- **Monorepo Package**: `packages/redis` (`@repo/redis`)
  - `config.js`: Shared CommonJS configuration module (`getRedisUrl`, `isRedisRequired`, `nsKey`, `getCacheNamespace`).
  - `src/index.ts`: Shared Redis client singleton lazy manager with startup connection logging and strict mode error handling.
  - `src/rate-limit.ts`: IP-based sliding/fixed window rate limiter helper (returns 503 in strict mode if Redis is down).
  - `cache-handler.js`: Custom Next.js `cacheHandler` implementation with namespaced keys and $O(1)$ tag-based invalidation.

---

## Key Features & Configuration

### 1. Strict Mode (`REQUIRE_REDIS=true`)

When `REQUIRE_REDIS=true` is set in `.env`:

- Connection failures on app startup throw explicit errors rather than silently degrading.
- Rate limiting middleware returns HTTP `503 Service Unavailable` if Redis becomes unreachable.
- The cache handler throws an explicit error when attempting cache operations without an active Redis connection.

### 2. Deployment Cache Namespacing (`CACHE_NAMESPACE`)

To prevent serving HTML that points to outdated JavaScript chunk names after a redeployment:

- Set `CACHE_NAMESPACE` (e.g., `CACHE_NAMESPACE=deploy-v2`) or derive it from build commit IDs.
- All Redis cache keys and tag revalidation markers are automatically prefixed with the namespace (`${ns}:${key}`).
- Operational cache reset in development:
  ```bash
  docker compose exec -T redis redis-cli FLUSHALL
  ```

### 3. Expanded Proxy Rate Limiting (`RATE_LIMIT_ALL`)

- By default, rate limiting applies to authentication endpoints, server actions, and mutating HTTP methods (`POST`, `PUT`, `DELETE`, `PATCH`).
- Setting `RATE_LIMIT_ALL=true` additionally rate-limits GET requests to `/api/**` and `/admin/**` (excluding `/admin/login`).

---

## Deployment Models

### 1. Docker Setup (Recommended for VPS / Containerized Deployments)

`docker-compose.yml`:

```yaml
services:
  redis:
    image: redis:7-alpine
    container_name: ${APP_NAME}-redis
    restart: always
    command: redis-server --save 60 1 --loglevel warning ${REDIS_PASSWORD:+--requirepass "${REDIS_PASSWORD}"}
    volumes:
      - redis_data:/data
    healthcheck:
      test: ['CMD', 'redis-cli', 'ping']
      interval: 5s
      timeout: 5s
      retries: 5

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
      - REQUIRE_REDIS=true
      - REDIS_URL=${REDIS_URL_DOCKER:-redis://redis:6379}
      - CACHE_NAMESPACE=deploy-v2
    depends_on:
      redis:
        condition: service_healthy

volumes:
  redis_data:
```

### 2. Non-Docker / Host Development Setup

In local development or direct host builds:

```env
USE_REDIS=true
REQUIRE_REDIS=false
REDIS_URL=redis://localhost:6379
CACHE_NAMESPACE=dev-v1
```
