# Redis Architecture & Integration Guide (@repo/redis)

This package `@repo/redis` provides optional, production-ready Redis integration for **HTTP response caching (ISR & tag-based revalidation)** and **Proxy rate limiting**.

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

## Usage

### 1. Client & Configuration

```typescript
import { redis, getRedisUrl } from '@repo/redis';
```

### 2. Middleware Rate Limiter

```typescript
import { redis, rateLimit } from '@repo/redis';
import { NextRequest } from 'next/server';

export const proxy = async (request: NextRequest) => {
  const blocked = await rateLimit(request, redis);
  if (blocked) return blocked;
  // ...
};
```

### 3. Next.js Cache Handler

In `next.config.ts`:

```typescript
const nextConfig: NextConfig = {
  cacheHandler:
    process.env.USE_REDIS !== 'false' ? require.resolve('./lib/redis/cache-handler.js') : undefined,
  cacheMaxMemorySize: process.env.USE_REDIS !== 'false' ? 0 : undefined,
};
```
