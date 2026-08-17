# Sentry Error Logging and Performance Monitoring Guide

This repository includes optional **Sentry** integration for error logging and performance monitoring.

- **Monorepo:** import from `@repo/sentry` ([`packages/sentry`](packages/sentry)). The wrapper dynamically loads `@sentry/nextjs` when a DSN is set; otherwise it logs to the console.
- **Ejected apps:** `lib/sentry/` and `@sentry/nextjs` are included **only** when you pass `--with-sentry`. Without the flag, eject strips Sentry imports so the project still compiles.

---

## Architecture Overview

```text
                      +------------------------------------------+
                      |               Next.js App                |
                      +--------------------+---------------------+
                                           |
                   +-----------------------+-----------------------+
                   |                                               |
         [proxy.ts Middleware]                             [app/error.tsx]
                   |                                               |
        (lib/sentry/index.ts)                           (captureException)
                   |                                               |
                   +-----------------------+-----------------------+
                                           |
                                 (isSentryConfigured?)
                                           |
                    +----------------------+----------------------+
                    |                                             |
             (SENTRY_DSN set?)                            (Fallback)
                    |                                             |
           +--------+--------+                           +--------+--------+
           | Sentry SaaS /   |                           | Standard Console|
           | Self-Hosted DSN |                           | Error Logging   |
           +-----------------+                           +-----------------+
```

---

## Environment Variables

To enable Sentry error tracking in production, add your Sentry DSN to your `.env` file:

```env
# Server-side & Edge DSN
SENTRY_DSN=https://your-dsn-key@o0.ingest.sentry.io/0

# Client-side Browser DSN
NEXT_PUBLIC_SENTRY_DSN=https://your-dsn-key@o0.ingest.sentry.io/0

# Performance Monitoring Traces Sample Rate (0.0 to 1.0)
SENTRY_TRACES_SAMPLE_RATE=0.1

# Optional master toggle (set to "false" to disable tracking)
USE_SENTRY=true
```

---

## Usage in Applications

### 1. Capturing Server Exceptions (`captureException`)

```typescript
import { captureException } from '@repo/sentry';

try {
  await processPayment();
} catch (error) {
  captureException(error, {
    tags: { section: 'checkout' },
    extra: { orderId: 'ORD-12345' },
    user: { id: 'usr_99' },
  });
}
```

### 2. Capturing Warning or Info Messages (`captureMessage`)

```typescript
import { captureMessage } from '@repo/sentry';

captureMessage('High rate limit burst detected', {
  level: 'warning',
  tags: { ip: '192.168.1.1' },
});
```

### 3. Global Error Boundary Integration (`app/error.tsx`)

```tsx
'use client';

import { useEffect } from 'react';
import { captureException } from '@repo/sentry';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    captureException(error, { tags: { boundary: 'global-error' } });
  }, [error]);

  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={() => reset()}>Try again</button>
    </div>
  );
}
```

---

## Standalone Ejection (`eject.js`)

When extracting an application with `eject.js`, pass `--with-sentry` to bundle Sentry:

```bash
node eject.js shop --with-admin --with-redis --with-sentry ../my-ecommerce-store
```

With `--with-sentry`, eject copies `packages/sentry/src` to `lib/sentry/`, adds `@sentry/nextjs`, copies `SENTRY.md`, and keeps `SENTRY_*` in `.env.example`. Call sites keep importing `@repo/sentry` (mapped to `./lib/sentry/index.ts`).

Without `--with-sentry`, eject does **not** copy `lib/sentry/`, does **not** add `@sentry/nextjs`, strips Sentry env vars, and rewrites shop/admin call sites.

Empty `SENTRY_DSN` (or `USE_SENTRY=false`) still boots; the wrapper uses console fallback. Live Sentry SaaS is not required. See [Tutorial 4](docs/tutorials/04-eject-with-sentry.md).
