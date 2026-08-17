FROM node:22.17-alpine3.22 AS base

# Rebuild the source code only when needed
FROM base AS builder
WORKDIR /app
RUN npm install -g pnpm

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
COPY apps/admin/package.json ./apps/admin/package.json
COPY apps/business/package.json ./apps/business/package.json
COPY apps/cms/package.json ./apps/cms/package.json
COPY apps/portfolio/package.json ./apps/portfolio/package.json
COPY apps/shop/package.json ./apps/shop/package.json
COPY packages/db/package.json ./packages/db/package.json
COPY packages/redis/package.json ./packages/redis/package.json
COPY packages/sentry/package.json ./packages/sentry/package.json
COPY packages/ui/package.json ./packages/ui/package.json

RUN pnpm install --frozen-lockfile

COPY . .

ENV NEXT_TELEMETRY_DISABLED=1
ENV USE_REDIS=false
RUN pnpm --filter @repo/db run db:generate
RUN pnpm --filter admin build

# Production image, copy all the files and run next
FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

COPY --from=builder /app/apps/admin/public ./public

# Set the correct permission for prerender cache
RUN mkdir .next
RUN chown nextjs:nodejs .next

# Automatically leverage output traces to reduce image size
COPY --from=builder --chown=nextjs:nodejs /app/apps/admin/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/apps/admin/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/packages/db/src/generated/client ./packages/db/src/generated/client
COPY --from=builder --chown=nextjs:nodejs /app/packages/db/src/generated/client ./apps/admin/src/generated/client

ENV PRISMA_QUERY_ENGINE_LIBRARY=/app/packages/db/src/generated/client/libquery_engine-linux-musl-openssl-3.0.x.so.node

USER nextjs

EXPOSE 3002

ENV PORT=3002
ENV HOSTNAME="0.0.0.0"

HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:' + (process.env.PORT || 3002) + '/', (res) => process.exit(res.statusCode < 400 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "apps/admin/server.js"]
