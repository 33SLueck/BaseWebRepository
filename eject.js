#!/usr/bin/env node

/**
 * eject.js
 * Advanced Standalone & Combined Packager for Monorepo Applications.
 * Supports ejecting standalone apps (portfolio, business, shop, admin),
 * combined storefront + admin projects (--with-admin), optional Strapi CMS (--with-cms),
 * and optional Redis caching & rate limiting (--with-redis).
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const args = process.argv.slice(2);
const withAdminFlag = args.includes('--with-admin');
const withCmsFlag = args.includes('--with-cms');
const withRedisFlag = args.includes('--with-redis');
const withSentryFlag = args.includes('--with-sentry');
const filteredArgs = args.filter(
  (a) => a !== '--with-admin' && a !== '--with-cms' && a !== '--with-redis' && a !== '--with-sentry'
);

const template = filteredArgs[0];
const destPathArg = filteredArgs[1];

const validTemplates = ['portfolio', 'business', 'shop', 'admin'];

if (!template || !destPathArg) {
  console.error('\x1b[31mError: Missing arguments.\x1b[0m');
  console.log(
    'Usage: node eject.js <template-name> [--with-admin] [--with-cms] [--with-redis] [--with-sentry] <destination-path>'
  );
  console.log('Valid templates: portfolio, business, shop, admin');
  console.log('Examples:');
  console.log('  node eject.js admin ../my-admin-dashboard');
  console.log('  node eject.js shop --with-admin --with-redis --with-sentry ../my-ecommerce-store');
  console.log('  node eject.js business --with-cms --with-redis ../my-client-business-site');
  process.exit(1);
}

if (!validTemplates.includes(template)) {
  console.error(`\x1b[31mError: Invalid template "${template}".\x1b[0m`);
  console.log(`Valid options are: ${validTemplates.join(', ')}`);
  process.exit(1);
}

const destPath = path.resolve(destPathArg);
const srcAppPath = path.join(__dirname, 'apps', template);
const srcAdminPath = path.join(__dirname, 'apps', 'admin');
const srcUiPath = path.join(__dirname, 'packages', 'ui');
const srcDbPath = path.join(__dirname, 'packages', 'db');

if (fs.existsSync(destPath)) {
  console.error(`\x1b[31mError: Destination path "${destPath}" already exists.\x1b[0m`);
  console.log('Please choose a non-existent or empty directory.');
  process.exit(1);
}

// Helpers
const mkdir = (dir) => {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
};

const copyFile = (src, dest) => {
  if (fs.existsSync(src)) {
    mkdir(path.dirname(dest));
    fs.copyFileSync(src, dest);
  }
};

const copyDir = (src, dest) => {
  if (!fs.existsSync(src)) return;
  mkdir(dest);
  const entries = fs.readdirSync(src, { withFileTypes: true });

  for (let entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);

    if (entry.isDirectory()) {
      if (entry.name !== 'node_modules' && entry.name !== '.next') {
        copyDir(srcPath, destPath);
      }
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
};

const walkFiles = (dir, visitor) => {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'node_modules' || entry.name === '.next') continue;
      walkFiles(fullPath, visitor);
    } else {
      visitor(fullPath);
    }
  }
};

const stripSentryFromSourceFile = (filePath) => {
  if (!/\.(ts|tsx|js|jsx)$/.test(filePath)) return;
  let src = fs.readFileSync(filePath, 'utf8');
  if (!src.includes('@repo/sentry')) return;
  src = src.replace(/import\s*\{[^}]*\}\s*from\s*['"]@repo\/sentry['"];\n?/g, '');
  src = src.replace(/\n[ \t]*capture(?:Exception|Message)\([\s\S]*?\);/g, '');
  fs.writeFileSync(filePath, src, 'utf8');
};

const stripRateLimitFromProxy = (proxyStr) => {
  let result = proxyStr
    .replace(/import\s*\{\s*redis\s*\}\s*from\s*['"]\.\/lib\/redis['"];\n?/g, '')
    .replace(/import\s*\{\s*rateLimit\s*\}\s*from\s*['"]\.\/lib\/redis\/rate-limit['"];\n?/g, '');

  result = result.replace(
    /\n[ \t]*\/\/ Rate Limiting Guard\n[\s\S]*?\n[ \t]*if \(rateLimitResponse\) \{\n[ \t]*return rateLimitResponse;\n[ \t]*\}\n(?:[ \t]*\}\n)?/,
    '\n'
  );

  result = result.replace(
    /\n[ \t]*const isAuthRoute = pathname\.startsWith\('\/api\/auth'\);\n[\s\S]*?if \(shouldRateLimit\) \{\n[\s\S]*?if \(rateLimitResponse\) \{\n[ \t]*return rateLimitResponse;\n[ \t]*\}\n[ \t]*\}\n/,
    '\n'
  );

  return result;
};

try {
  const flagsLabel = [
    withAdminFlag ? 'Admin Dashboard' : '',
    withCmsFlag ? 'Strapi CMS' : '',
    withRedisFlag ? 'Redis Caching & Rate Limiting' : '',
    withSentryFlag ? 'Sentry Error Logging & Performance Monitoring' : '',
  ]
    .filter(Boolean)
    .join(' + ');

  console.log(
    `\x1b[36m🚀 Ejecting "${template}"${flagsLabel ? ` (${flagsLabel})` : ''} to "${destPath}"...\x1b[0m`
  );

  // 1. Create destination directory
  mkdir(destPath);

  // 2. Copy Main App code
  console.log(`Copying application files for ${template}...`);
  copyDir(path.join(srcAppPath, 'app'), path.join(destPath, 'app'));
  copyDir(path.join(srcAppPath, 'public'), path.join(destPath, 'public'));
  copyFile(path.join(srcAppPath, 'next.config.ts'), path.join(destPath, 'next.config.ts'));
  copyFile(path.join(srcAppPath, 'postcss.config.mjs'), path.join(destPath, 'postcss.config.mjs'));
  copyFile(path.join(srcAppPath, 'proxy.ts'), path.join(destPath, 'proxy.ts'));

  if (template === 'admin') {
    copyFile(path.join(srcAppPath, 'auth.ts'), path.join(destPath, 'auth.ts'));
    copyFile(path.join(srcAppPath, 'auth.config.ts'), path.join(destPath, 'auth.config.ts'));
  }

  copyDir(path.join(srcAppPath, 'lib'), path.join(destPath, 'lib'));
  if (withRedisFlag) {
    copyFile(
      path.join(__dirname, 'packages', 'redis', 'config.js'),
      path.join(destPath, 'lib', 'redis', 'config.js')
    );
    copyFile(
      path.join(__dirname, 'packages', 'redis', 'cache-handler.js'),
      path.join(destPath, 'lib', 'redis', 'cache-handler.js')
    );
  } else if (fs.existsSync(path.join(destPath, 'lib', 'redis'))) {
    fs.rmSync(path.join(destPath, 'lib', 'redis'), { recursive: true, force: true });
  }

  const destSentryDir = path.join(destPath, 'lib', 'sentry');
  if (withSentryFlag) {
    if (fs.existsSync(destSentryDir)) {
      fs.rmSync(destSentryDir, { recursive: true, force: true });
    }
    copyDir(path.join(__dirname, 'packages', 'sentry', 'src'), destSentryDir);
  } else if (fs.existsSync(destSentryDir)) {
    fs.rmSync(destSentryDir, { recursive: true, force: true });
  }

  // Ensure ejected next.config.ts handles output & Redis configuration
  const destNextConfig = path.join(destPath, 'next.config.ts');
  if (fs.existsSync(destNextConfig)) {
    let nextConfigContent = fs.readFileSync(destNextConfig, 'utf8');
    nextConfigContent = nextConfigContent.replace(/transpilePackages:\s*\["@repo\/ui"\],?\n?/g, '');
    if (
      !nextConfigContent.includes("output: 'standalone'") &&
      !nextConfigContent.includes('output: "standalone"')
    ) {
      nextConfigContent = nextConfigContent.replace(
        /const nextConfig:\s*NextConfig\s*=\s*\{/,
        "const nextConfig: NextConfig = {\n  output: 'standalone',"
      );
    }
    if (!withRedisFlag) {
      // Remove cacheHandler configuration if Redis is disabled
      nextConfigContent = nextConfigContent
        .replace(/\s*cacheHandler:\s*.*,\n?/g, '\n')
        .replace(/\s*cacheMaxMemorySize:\s*.*,\n?/g, '\n');
    }
    fs.writeFileSync(destNextConfig, nextConfigContent, 'utf8');
  }

  const hasPostgres = ['shop', 'admin', 'business'].includes(template) || withCmsFlag;

  // Write standalone Dockerfile
  const dbGenerateStep = hasPostgres ? 'RUN pnpm db:generate || true\n' : '';
  const dbCopyStep = hasPostgres
    ? 'COPY --from=builder --chown=nextjs:nodejs /app/src/db/generated/client ./src/db/generated/client\n\nENV PRISMA_QUERY_ENGINE_LIBRARY=/app/src/db/generated/client/libquery_engine-linux-musl-openssl-3.0.x.so.node\n'
    : '';

  const standaloneDockerfile = `FROM node:22-alpine AS base

FROM base AS builder
WORKDIR /app
RUN npm install -g pnpm

COPY package.json pnpm-workspace.yaml pnpm-lock.yaml* ./
RUN pnpm install --no-frozen-lockfile --ignore-scripts

COPY . .
RUN pnpm install --no-frozen-lockfile --ignore-scripts
RUN mkdir -p public

ENV NEXT_TELEMETRY_DISABLED=1
ENV USE_REDIS=false
ENV CI=false
${dbGenerateStep}RUN pnpm build

FROM base AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nextjs

RUN mkdir .next
RUN chown nextjs:nodejs .next

COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
COPY --from=builder --chown=nextjs:nodejs /app/public ./public
${dbCopyStep}
USER nextjs

EXPOSE 3000

ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

HEALTHCHECK --interval=30s --timeout=3s --start-period=40s --retries=3 \
  CMD node -e "require('http').get('http://localhost:' + (process.env.PORT || 3000) + '/', (res) => process.exit(res.statusCode < 400 ? 0 : 1)).on('error', () => process.exit(1))"

CMD ["node", "server.js"]
`;
  fs.writeFileSync(path.join(destPath, 'Dockerfile'), standaloneDockerfile, 'utf8');

  // 3. Handle combined --with-admin ejection
  if (withAdminFlag && template !== 'admin') {
    console.log('Attaching Admin Dashboard modules under /app/admin...');
    copyDir(path.join(srcAdminPath, 'app'), path.join(destPath, 'app', 'admin'));
    copyFile(path.join(srcAdminPath, 'proxy.ts'), path.join(destPath, 'proxy.ts'));
    copyFile(path.join(srcAdminPath, 'auth.ts'), path.join(destPath, 'app', 'auth.ts'));
    copyFile(
      path.join(srcAdminPath, 'auth.config.ts'),
      path.join(destPath, 'app', 'auth.config.ts')
    );

    // Fix nested layout for /app/admin/layout.tsx
    const destAdminLayout = path.join(destPath, 'app', 'admin', 'layout.tsx');
    const adminLayoutContent = `import * as React from 'react';
import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Nexus CMS & Admin Dashboard',
  description: 'Administrative content management system and store analytics dashboard.',
};

const AdminLayout = ({ children }: { children: React.ReactNode }) => {
  return <div className="min-h-screen bg-background text-foreground">{children}</div>;
};

export default AdminLayout;
`;
    fs.writeFileSync(destAdminLayout, adminLayoutContent, 'utf8');

    // Fix signIn page path in auth.config.ts
    const destAuthConfig = path.join(destPath, 'app', 'auth.config.ts');
    if (fs.existsSync(destAuthConfig)) {
      let authConfigStr = fs.readFileSync(destAuthConfig, 'utf8');
      authConfigStr = authConfigStr.replace("signIn: '/login'", "signIn: '/admin/login'");
      fs.writeFileSync(destAuthConfig, authConfigStr, 'utf8');
    }

    // Create NextAuth API route handler
    mkdir(path.join(destPath, 'app', 'api', 'auth', '[...nextauth]'));
    fs.writeFileSync(
      path.join(destPath, 'app', 'api', 'auth', '[...nextauth]', 'route.ts'),
      "import { handlers } from '../../../auth';\nexport const { GET, POST } = handlers;\n",
      'utf8'
    );

    const destProxy = path.join(destPath, 'proxy.ts');
    const combinedRateLimitBlock = withRedisFlag
      ? `import { redis } from './lib/redis';
import { rateLimit } from './lib/redis/rate-limit';
`
      : '';
    const combinedRateLimitGuard = withRedisFlag
      ? `
  const isAuthRoute = pathname.startsWith('/api/auth');
  const isApiRoute = pathname.startsWith('/api');
  const isAdminRoute = pathname.startsWith('/admin');
  const isHealthRoute = pathname === '/api/health';
  const isServerAction = request.method === 'POST' && request.headers.has('next-action');
  const isMutatingMethod =
    request.method === 'POST' ||
    request.method === 'PUT' ||
    request.method === 'PATCH' ||
    request.method === 'DELETE';

  const rateAll = process.env.RATE_LIMIT_ALL === 'true';
  const shouldRateLimit =
    isAuthRoute ||
    isServerAction ||
    isMutatingMethod ||
    isHealthRoute ||
    (rateAll && (isApiRoute || (isAdminRoute && pathname !== '/admin/login')));

  if (shouldRateLimit) {
    const limit = isAuthRoute || isServerAction ? 20 : 100;
    const windowMs = 60000;

    const rateLimitResponse = await rateLimit(request, redis, { limit, windowMs });
    if (rateLimitResponse) {
      return rateLimitResponse;
    }
  }
`
      : '';
    const combinedProxyContent = `import { NextResponse } from 'next/server';
${combinedRateLimitBlock}import NextAuth from 'next-auth';
import { authConfig } from './app/auth.config';

const { auth } = NextAuth(authConfig);

export const proxy = auth(async (request) => {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith('/_next') ||
    pathname === '/_not-found' ||
    pathname === '/_global-error' ||
    pathname.includes('.')
  ) {
    return NextResponse.next();
  }
${combinedRateLimitGuard}
  const session = request.auth;
  const isLoggedIn = !!session?.user;
  const isAdmin = session?.user?.role === 'ADMIN';

  const isAuthRequired = process.env.REQUIRE_ADMIN_AUTH === 'true';

  if (isAuthRequired && (pathname.startsWith('/admin') || pathname === '/admin')) {
    if (!isLoggedIn && pathname !== '/admin/login') {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('callbackUrl', pathname);
      return NextResponse.redirect(loginUrl);
    }

    if (isLoggedIn && !isAdmin && pathname !== '/admin/login') {
      return NextResponse.redirect(new URL('/', request.url));
    }

    if (isLoggedIn && isAdmin && pathname === '/admin/login') {
      return NextResponse.redirect(new URL('/admin', request.url));
    }
  }

  const nonce = crypto.randomUUID();
  const response = NextResponse.next();

  response.headers.set('x-nonce', nonce);
  response.headers.set('X-Content-Type-Options', 'nosniff');
  response.headers.set('X-Frame-Options', 'DENY');
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
  response.headers.set('X-DNS-Prefetch-Control', 'off');
  response.headers.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

  return response;
});

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
`;
    fs.writeFileSync(destProxy, combinedProxyContent, 'utf8');

    // Rewrite default callback URL in login page.tsx
    const destLoginPage = path.join(destPath, 'app', 'admin', 'login', 'page.tsx');
    if (fs.existsSync(destLoginPage)) {
      let loginPageContent = fs.readFileSync(destLoginPage, 'utf8');
      loginPageContent = loginPageContent.replace(
        /callbackUrl\s*=\s*searchParams\.get\(['"]callbackUrl['"]\)\s*\|\|\s*['"]\/['"]/g,
        "callbackUrl = searchParams.get('callbackUrl') || '/admin'"
      );
      fs.writeFileSync(destLoginPage, loginPageContent, 'utf8');
    }

    // Rewrite logout redirect callbackUrl in AdminLayoutWrapper.tsx
    const destLayoutWrapper = path.join(
      destPath,
      'app',
      'admin',
      'components',
      'AdminLayoutWrapper.tsx'
    );
    if (fs.existsSync(destLayoutWrapper)) {
      let layoutWrapperContent = fs.readFileSync(destLayoutWrapper, 'utf8');
      layoutWrapperContent = layoutWrapperContent.replace(
        /signOut\(\{\s*callbackUrl:\s*['"]\/login['"]\s*\}\)/g,
        "signOut({ callbackUrl: '/admin/login' })"
      );
      fs.writeFileSync(destLayoutWrapper, layoutWrapperContent, 'utf8');
    }
  }

  if (withCmsFlag) {
    console.log('Attaching Strapi CMS application files under /apps/cms...');
    copyDir(path.join(__dirname, 'apps', 'cms'), path.join(destPath, 'apps', 'cms'));
    mkdir(path.join(destPath, 'docker'));
    fs.writeFileSync(
      path.join(destPath, 'docker', 'init-strapi-schema.sql'),
      'CREATE SCHEMA IF NOT EXISTS strapi;\n',
      'utf8'
    );
  }

  // Rewrite proxy.ts to strip Redis imports and the entire rate-limiting block when --with-redis is false
  if (!withRedisFlag) {
    const destProxy = path.join(destPath, 'proxy.ts');
    if (fs.existsSync(destProxy)) {
      const proxyStr = fs.readFileSync(destProxy, 'utf8');
      fs.writeFileSync(destProxy, stripRateLimitFromProxy(proxyStr), 'utf8');
    }
  }

  if (!withSentryFlag) {
    walkFiles(path.join(destPath, 'app'), stripSentryFromSourceFile);
  }

  // Rewrite globals.css stylesheet imports to point to local src folder and scan app routes
  const rewriteGlobalsCss = (filePath, targetPrefix, appPrefix) => {
    if (fs.existsSync(filePath)) {
      let cssContent = fs.readFileSync(filePath, 'utf8');
      cssContent = cssContent.replace(/\.\.\/\.\.\/\.\.\/packages\/ui\/src\//g, targetPrefix);
      cssContent = cssContent.replace(
        /@source\s+['"]\.\.\/\*\*\/\*\.\{ts,tsx\}['"];?/g,
        `@source '${appPrefix}**/*.{ts,tsx}';\n@source '${targetPrefix}**/*.{ts,tsx}';`
      );
      if (!cssContent.includes(`${appPrefix}**/*.{ts,tsx}`)) {
        cssContent = cssContent.replace(
          /@import 'tailwindcss';/g,
          `@import 'tailwindcss';\n@source '${appPrefix}**/*.{ts,tsx}';\n@source '${targetPrefix}**/*.{ts,tsx}';`
        );
      }
      fs.writeFileSync(filePath, cssContent, 'utf8');
    }
  };

  rewriteGlobalsCss(path.join(destPath, 'app', 'globals.css'), '../src/', '../app/');
  rewriteGlobalsCss(path.join(destPath, 'app', 'admin', 'globals.css'), '../../src/', '../../app/');

  // 4. Copy Shared UI & Database source code
  console.log('Copying shared UI source components...');
  copyDir(path.join(srcUiPath, 'src'), path.join(destPath, 'src'));

  if (fs.existsSync(srcDbPath)) {
    console.log('Copying Prisma database schema and models...');
    copyDir(path.join(srcDbPath, 'prisma'), path.join(destPath, 'prisma'));
    copyFile(path.join(srcDbPath, 'prisma.config.ts'), path.join(destPath, 'prisma.config.ts'));
    copyDir(path.join(srcDbPath, 'src'), path.join(destPath, 'src', 'db'));

    const destSchema = path.join(destPath, 'prisma', 'schema.prisma');
    if (fs.existsSync(destSchema)) {
      let schemaContent = fs.readFileSync(destSchema, 'utf8');
      schemaContent = schemaContent.replace(
        /output\s*=\s*"[^"]*"/g,
        'output   = "../src/db/generated/client"'
      );
      if (!schemaContent.includes('binaryTargets')) {
        schemaContent = schemaContent.replace(
          /provider\s*=\s*"prisma-client-js"/g,
          'provider      = "prisma-client-js"\n  binaryTargets = ["native", "linux-musl-openssl-3.0.x"]'
        );
      }
      fs.writeFileSync(destSchema, schemaContent, 'utf8');
    }

    const destSeed = path.join(destPath, 'prisma', 'seed.ts');
    if (fs.existsSync(destSeed)) {
      let seedContent = fs.readFileSync(destSeed, 'utf8');
      seedContent = seedContent
        .replace(/'\.\.\/src\/generated\/client'/g, "'../src/db/generated/client'")
        .replace(/'\.\.\/src\/index'/g, "'../src/db'")
        .replace(/'\.\.\/src'/g, "'../src/db'");
      fs.writeFileSync(destSeed, seedContent, 'utf8');
    }
  }

  // 5. Copy tooling & deployment configs
  console.log('Copying tooling configs and deployment manifests...');
  copyFile(path.join(__dirname, '.gitignore'), path.join(destPath, '.gitignore'));
  copyFile(path.join(__dirname, '.dockerignore'), path.join(destPath, '.dockerignore'));
  copyFile(path.join(__dirname, '.prettierrc'), path.join(destPath, '.prettierrc'));
  copyFile(path.join(__dirname, '.prettierignore'), path.join(destPath, '.prettierignore'));
  copyFile(path.join(__dirname, '.npmrc'), path.join(destPath, '.npmrc'));
  const cmsWorkspaceEntry = withCmsFlag ? "  - 'apps/cms'\n" : '';
  const ejectedWorkspaceYaml = `packages:\n  - '.'\n${cmsWorkspaceEntry}\nallowBuilds:\n  '@prisma/client': true\n  '@prisma/engines': true\n  '@sentry/cli': true\n  '@strapi/strapi': true\n  '@swc/core': true\n  core-js-pure: true\n  esbuild: true\n  prisma: true\n  sharp: true\n  unrs-resolver: true\n`;
  fs.writeFileSync(path.join(destPath, 'pnpm-workspace.yaml'), ejectedWorkspaceYaml, 'utf8');
  let eslintConfigContent = fs.readFileSync(path.join(__dirname, 'eslint.config.mjs'), 'utf8');
  eslintConfigContent = eslintConfigContent
    .replace(
      /^\/\/ For more info, see https:\/\/github.com\/storybookjs\/eslint-plugin-storybook.*\n+/m,
      ''
    )
    .replace(/import storybook from ['"]eslint-plugin-storybook['"];\n?/g, '')
    .replace(/,?\s*\.\.\.storybook\.configs\[['"']flat\/recommended['"']\]/g, '')
    .replace(
      /,?\s*\{\s*rules:\s*\{\s*['"]storybook\/no-renderer-packages['"]:\s*['"]off['"],?\s*\},?\s*\}/g,
      ''
    );
  fs.writeFileSync(path.join(destPath, 'eslint.config.mjs'), eslintConfigContent, 'utf8');
  const templatePorts = { shop: '3000', business: '3001', admin: '3002', portfolio: '3003' };
  const targetPort = templatePorts[template] || '3000';
  let envExampleContent = fs.readFileSync(path.join(__dirname, '.env.example'), 'utf8');
  envExampleContent = envExampleContent.replace(
    /NEXTAUTH_URL=http:\/\/localhost:3002/g,
    `NEXTAUTH_URL=http://localhost:${withAdminFlag ? '3000' : targetPort}`
  );
  if (withAdminFlag) {
    envExampleContent = envExampleContent.replace(
      /NEXTAUTH_URL=http:\/\/localhost:\d+/g,
      'NEXTAUTH_URL=http://localhost:3000'
    );
  }
  if (!withSentryFlag) {
    envExampleContent = envExampleContent.replace(
      /\n# --- Sentry Error Logging[\s\S]*?(?=\n# --- )/g,
      '\n'
    );
  }
  fs.writeFileSync(path.join(destPath, '.env.example'), envExampleContent, 'utf8');
  fs.writeFileSync(path.join(destPath, '.env'), envExampleContent, 'utf8');
  copyFile(path.join(__dirname, 'SECURITY.md'), path.join(destPath, 'SECURITY.md'));
  if (withRedisFlag) {
    copyFile(path.join(__dirname, 'REDIS.md'), path.join(destPath, 'REDIS.md'));
  }
  if (withSentryFlag) {
    copyFile(path.join(__dirname, 'SENTRY.md'), path.join(destPath, 'SENTRY.md'));
  }

  // Generate standalone docker-compose.yml for every eject (app-only for static templates)
  const hasRedis = withRedisFlag;
  const appName = path.basename(destPath);
  const services = [];
  const volumes = [];
  const appDependsOn = [];

  if (hasPostgres) {
    const cmsInitVolume = withCmsFlag
      ? `\n      - ./docker/init-strapi-schema.sql:/docker-entrypoint-initdb.d/01-init-strapi-schema.sql:ro`
      : '';
    services.push(`  postgres:
    image: postgres:16-alpine
    container_name: ${appName}-postgres
    restart: always
    environment:
      POSTGRES_USER: \${POSTGRES_USER:?POSTGRES_USER is required}
      POSTGRES_PASSWORD: \${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}
      POSTGRES_DB: \${POSTGRES_DB:?POSTGRES_DB is required}
    ports:
      - '\${POSTGRES_PORT:?POSTGRES_PORT is required}:5432'
    volumes:
      - postgres_data:/var/lib/postgresql/data${cmsInitVolume}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U $$POSTGRES_USER -d $$POSTGRES_DB"]
      interval: 5s
      timeout: 5s
      retries: 5`);
    volumes.push('  postgres_data:');
    appDependsOn.push(`      postgres:
        condition: service_healthy`);
  }

  if (hasRedis) {
    services.push(`  redis:
    image: redis:7-alpine
    container_name: ${appName}-redis
    restart: always
    # Isolated inside internal docker network (port 6379 not exposed externally)
    command: redis-server --save 60 1 --loglevel warning \${REDIS_PASSWORD:+--requirepass "\${REDIS_PASSWORD}"}
    volumes:
      - redis_data:/data
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 5s
      timeout: 5s
      retries: 5`);
    volumes.push('  redis_data:');
    appDependsOn.push(`      redis:
        condition: service_healthy`);
  }

  if (withCmsFlag) {
    services.push(`  cms:
    build:
      context: .
      dockerfile: apps/cms/Dockerfile
    container_name: ${appName}-cms
    restart: always
    ports:
      - '\${STRAPI_PORT:?STRAPI_PORT is required}:1337'
    environment:
      # ⚠️  DEV-ONLY fallback secrets — replace with strong, unique values in production!
      JWT_SECRET: \${JWT_SECRET:-devJwtSecret_CHANGE_IN_PRODUCTION_1234567890}
      ADMIN_JWT_SECRET: \${ADMIN_JWT_SECRET:-devAdminJwtSecret_CHANGE_IN_PRODUCTION_1234567890}
      APP_KEYS: \${APP_KEYS:-devKey1_CHANGE,devKey2_CHANGE,devKey3_CHANGE,devKey4_CHANGE}
      API_TOKEN_SALT: \${API_TOKEN_SALT:-devApiTokenSalt_CHANGE_IN_PRODUCTION_1234567890}
      TRANSFER_TOKEN_SALT: \${TRANSFER_TOKEN_SALT:-devTransferTokenSalt_CHANGE_IN_PRODUCTION_1234567890}
      DATABASE_CLIENT: postgres
      DATABASE_HOST: postgres
      DATABASE_PORT: 5432
      DATABASE_NAME: \${POSTGRES_DB:?POSTGRES_DB is required}
      DATABASE_USERNAME: \${POSTGRES_USER:?POSTGRES_USER is required}
      DATABASE_PASSWORD: \${POSTGRES_PASSWORD:?POSTGRES_PASSWORD is required}
      DATABASE_SSL: 'false'
      DATABASE_SCHEMA: 'strapi'
      # Bootstrap flags (see apps/cms/src/index.js)
      STRAPI_ENABLE_PUBLIC_READ: \${STRAPI_ENABLE_PUBLIC_READ:-true}
      CMS_AUTO_SEED: \${CMS_AUTO_SEED:-true}
    depends_on:
      postgres:
        condition: service_healthy
    healthcheck:
      test: ["CMD", "node", "-e", "const http = require('http'); const req = http.request('http://localhost:1337/admin', { method: 'HEAD', timeout: 2000 }, (res) => { process.exit(res.statusCode === 200 ? 0 : 1); }); req.on('error', () => process.exit(1)); req.end();"]
      interval: 10s
      timeout: 5s
      retries: 8
      start_period: 60s`);
  }

  const appEnv = ['      - NODE_ENV=production'];
  if (hasPostgres) {
    appEnv.push('      - DATABASE_URL=${DATABASE_URL_DOCKER:?DATABASE_URL_DOCKER is required}');
  }
  appEnv.push('      - STRIPE_SECRET_KEY=${STRIPE_SECRET_KEY:-}');
  appEnv.push('      - STRIPE_WEBHOOK_SECRET=${STRIPE_WEBHOOK_SECRET:-}');
  appEnv.push('      - REQUIRE_ADMIN_AUTH=${REQUIRE_ADMIN_AUTH:-false}');
  appEnv.push(
    `      - STRAPI_URL=${withCmsFlag ? 'http://cms:1337' : '${STRAPI_URL:-http://localhost:1337}'}`
  );
  appEnv.push('      - STRAPI_API_TOKEN=${STRAPI_API_TOKEN:-}');
  if (withAdminFlag || template === 'admin') {
    appEnv.push('      - NEXTAUTH_URL=http://localhost:${PORT}');
    appEnv.push('      - AUTH_SECRET=${AUTH_SECRET:-}');
    appEnv.push('      - AUTH_TRUST_HOST=${AUTH_TRUST_HOST:-true}');
  }
  if (hasRedis) {
    appEnv.push('      - USE_REDIS=true');
    appEnv.push('      - REQUIRE_REDIS=${REQUIRE_REDIS:-false}');
    appEnv.push('      - REDIS_URL=${REDIS_URL_DOCKER:-redis://redis:6379}');
    appEnv.push('      - CACHE_NAMESPACE=${CACHE_NAMESPACE:-deploy-v2}');
    appEnv.push('      - RATE_LIMIT_MAX_REQUESTS=${RATE_LIMIT_MAX_REQUESTS:-100}');
    appEnv.push('      - RATE_LIMIT_WINDOW_MS=${RATE_LIMIT_WINDOW_MS:-60000}');
    appEnv.push('      - RATE_LIMIT_ALL=${RATE_LIMIT_ALL:-false}');
  }
  if (withSentryFlag) {
    appEnv.push('      - USE_SENTRY=${USE_SENTRY:-false}');
    appEnv.push('      - SENTRY_DSN=${SENTRY_DSN:-}');
    appEnv.push('      - NEXT_PUBLIC_SENTRY_DSN=${NEXT_PUBLIC_SENTRY_DSN:-}');
  }

  const dependsOnBlock =
    appDependsOn.length > 0 ? `\n    depends_on:\n${appDependsOn.join('\n')}` : '';
  const volumesBlock = volumes.length > 0 ? `\nvolumes:\n${volumes.join('\n')}\n` : '';

  const standaloneDockerCompose = `services:
${services.join('\n\n')}

  app:
    build:
      context: .
      dockerfile: Dockerfile
    container_name: ${appName}-app
    restart: always
    ports:
      - '\${PORT:?PORT is required}:3000'
    environment:
${appEnv.join('\n')}${dependsOnBlock}
${volumesBlock}`;

  fs.writeFileSync(path.join(destPath, 'docker-compose.yml'), standaloneDockerCompose, 'utf8');

  // 6. Merge dependencies and create standalone package.json
  console.log('Building package.json dependency manifest...');
  const rootPkg = JSON.parse(fs.readFileSync(path.join(__dirname, 'package.json'), 'utf8'));
  const appPkg = JSON.parse(fs.readFileSync(path.join(srcAppPath, 'package.json'), 'utf8'));
  const uiPkg = JSON.parse(fs.readFileSync(path.join(srcUiPath, 'package.json'), 'utf8'));

  const standalonePkg = {
    name: path.basename(destPath),
    version: '0.1.0',
    private: true,
    scripts: {
      dev: 'next dev',
      build: 'next build',
      start: 'next start',
      lint: 'eslint .',
      'lint:fix': 'eslint . --fix',
      format: 'prettier . --write',
      typecheck: 'tsc --noEmit',
      'db:generate': 'prisma generate',
      'db:push': 'prisma db push',
      'db:seed': 'tsx prisma/seed.ts',
      postinstall: 'prisma generate',
    },
    dependencies: {
      next: appPkg.dependencies.next || rootPkg.dependencies.next,
      react: appPkg.dependencies.react || rootPkg.dependencies.react,
      'react-dom': appPkg.dependencies['react-dom'] || rootPkg.dependencies['react-dom'],
      '@prisma/adapter-pg': '^7.0.0',
      '@prisma/client': '^7.0.0',
      '@prisma/client-runtime-utils': '^7.0.0',
      dotenv: '^16.4.7',
      pg: '^8.13.1',
      ...uiPkg.dependencies,
      ...appPkg.dependencies,
    },
    devDependencies: {
      '@types/pg': '^8.11.10',
      prisma: '^7.0.0',
      tsx: '^4.19.2',
      ...rootPkg.devDependencies,
    },
  };

  // Clean workspace-only and dev-tool dependencies not needed in ejected projects
  delete standalonePkg.dependencies['@repo/ui'];
  delete standalonePkg.dependencies['@repo/db'];
  delete standalonePkg.dependencies['@repo/sentry'];
  delete standalonePkg.dependencies['@repo/redis'];

  if (!withRedisFlag) {
    delete standalonePkg.dependencies['ioredis'];
  }

  if (withSentryFlag) {
    standalonePkg.dependencies['@sentry/nextjs'] = '^9.46.0';
  } else {
    delete standalonePkg.dependencies['@sentry/nextjs'];
  }

  // Merge database/auth dependencies
  if (
    fs.existsSync(path.join(destPath, 'prisma', 'seed.ts')) ||
    fs.existsSync(path.join(destPath, 'prisma', 'seed.js')) ||
    hasPostgres
  ) {
    standalonePkg.dependencies['bcryptjs'] = '^3.0.3';
    standalonePkg.devDependencies['@types/bcryptjs'] = '^3.0.0';
  }

  if (withAdminFlag) {
    standalonePkg.dependencies['next-auth'] = '5.0.0-beta.32';
  }

  // Remove Storybook, Chromatic, and all @storybook/* packages
  for (const key of Object.keys(standalonePkg.devDependencies)) {
    if (
      key === 'storybook' ||
      key.startsWith('@storybook/') ||
      key === 'eslint-plugin-storybook' ||
      key === 'chromatic' ||
      key === '@chromatic-com/storybook'
    ) {
      delete standalonePkg.devDependencies[key];
    }
  }
  // Remove monorepo-only tools
  delete standalonePkg.devDependencies['turbo'];

  fs.writeFileSync(
    path.join(destPath, 'package.json'),
    JSON.stringify(standalonePkg, null, 2),
    'utf8'
  );

  // 7. Write standalone tsconfig.json mapping `@repo/ui` and `@repo/db` to local `./src/`
  console.log('Configuring local TypeScript module mapping...');
  const standaloneTsconfig = {
    compilerOptions: {
      target: 'ES2017',
      lib: ['dom', 'dom.iterable', 'esnext'],
      allowJs: true,
      skipLibCheck: true,
      strict: true,
      noEmit: true,
      esModuleInterop: true,
      module: 'esnext',
      moduleResolution: 'bundler',
      resolveJsonModule: true,
      isolatedModules: true,
      jsx: 'react-jsx',
      incremental: true,
      plugins: [{ name: 'next' }],
      paths: {
        '*': ['./*'],
        '@/*': ['./app/*', './src/*'],
        '@repo/ui': ['./src/index.ts'],
        '@repo/db': ['./src/db/index.ts'],
        ...(withRedisFlag ? { '@repo/redis': ['./lib/redis/index.ts'] } : {}),
        ...(withSentryFlag ? { '@repo/sentry': ['./lib/sentry/index.ts'] } : {}),
      },
    },
    include: [
      'next-env.d.ts',
      '**/*.ts',
      '**/*.tsx',
      '.next/types/**/*.ts',
      'src/**/*.ts',
      'src/**/*.tsx',
    ],
    exclude: ['node_modules', '**/*.stories.ts', '**/*.stories.tsx'],
  };
  fs.writeFileSync(
    path.join(destPath, 'tsconfig.json'),
    JSON.stringify(standaloneTsconfig, null, 2),
    'utf8'
  );

  // 8. Write a comprehensive README with post-eject checklist
  const dbSteps = hasPostgres
    ? `
2. **Configure environment variables**:
   \`\`\`bash
   cp .env.example .env
   # Edit .env with your actual values
   \`\`\`

3. **Start infrastructure** (Docker required):
   \`\`\`bash
   docker compose up -d postgres${withRedisFlag ? ' redis' : ''}
   \`\`\`

4. **Push the Prisma schema and seed**:
   \`\`\`bash
   pnpm db:generate
   pnpm db:push
   pnpm db:seed
   \`\`\`

5. **Run the development server**:
   \`\`\`bash
   pnpm dev
   \`\`\`
`
    : `
2. **Configure environment variables**:
   \`\`\`bash
   cp .env.example .env
   \`\`\`

3. **Run the development server**:
   \`\`\`bash
   pnpm dev
   \`\`\`
`;

  const cmsChecklist = withCmsFlag
    ? `
- [ ] Configure \`STRAPI_URL\` and \`STRAPI_API_TOKEN\` in \`.env\` for live CMS content
- [ ] Log in to Strapi Admin at \`http://localhost:1337/admin\` to manage content
`
    : '';

  const redisChecklist = withRedisFlag
    ? `
- [ ] Configure \`USE_REDIS=true\` and \`REDIS_URL\` in \`.env\` (see [REDIS.md](./REDIS.md))
`
    : '';

  const sentryChecklist = withSentryFlag
    ? `
- [ ] Configure \`SENTRY_DSN\` and \`NEXT_PUBLIC_SENTRY_DSN\` in \`.env\` (see [SENTRY.md](./SENTRY.md))
`
    : '';

  const readme = `# ${path.basename(destPath)} — Ejected from basewebrepo

Standalone Next.js project (template: **${template}**${flagsLabel ? ` + ${flagsLabel}` : ''}).

> **Eject outside the monorepo.** Destination must not sit inside \`basewebrepo/\` (use \`../my-app\` or \`/tmp/my-app\`). Otherwise pnpm may resolve the parent workspace and skip installing real packages.

## 🚀 Getting Started

1. **Install dependencies**:
   \`\`\`bash
   pnpm install
   \`\`\`
${dbSteps}
## 🐳 Docker Deployment

Every eject includes \`docker-compose.yml\` (service name: \`app\`).

\`\`\`bash
docker compose up --build -d
docker compose ps
\`\`\`

Wait until \`app\` (and postgres/redis/cms when present) show \`running (healthy)\`, then:

\`\`\`bash
curl -s -o /dev/null -w "%{http_code}\\n" http://localhost:\${PORT:-3000}/
curl -s http://localhost:\${PORT:-3000}/api/health
\`\`\`

Stop without deleting volumes:

\`\`\`bash
docker compose stop
# or: docker compose down
\`\`\`

## ✅ Pre-Launch Security Checklist

Before handing this project to a client or going live:

- [ ] Copy \`.env.example\` → \`.env\` and fill in all values
- [ ] Set a strong \`POSTGRES_PASSWORD\` (20+ chars)${cmsChecklist}${redisChecklist}${sentryChecklist}
- [ ] Configure \`STRIPE_SECRET_KEY\` and \`STRIPE_WEBHOOK_SECRET\` (shop only)
- [ ] Set \`ADMIN_EMAIL\`, \`ADMIN_PASSWORD\`, and \`ADMIN_SECRET\` (admin only)
- [ ] Replace the email mock with a real provider (Resend, Nodemailer — see SECURITY.md)
- [ ] Set \`NODE_ENV=production\` in your deployment environment
- [ ] Enable HTTPS and configure HSTS at your reverse proxy
- [ ] Run \`pnpm audit\` and resolve any high/critical vulnerabilities
- [ ] Review \`SECURITY.md\` for full hardening guide

## 📄 Documentation

See [SECURITY.md](./SECURITY.md) for the full post-eject security hardening guide.
${withRedisFlag ? 'See [REDIS.md](./REDIS.md) for Redis caching & rate limiting configuration.\n' : ''}${withSentryFlag ? 'See [SENTRY.md](./SENTRY.md) for Sentry error logging & monitoring configuration.\n' : ''}`;
  fs.writeFileSync(path.join(destPath, 'README.md'), readme, 'utf8');

  // 9. Git init
  try {
    console.log('Initializing git repository...');
    execSync('git init', { cwd: destPath, stdio: 'ignore' });
  } catch {
    // Ignore git init errors
  }

  console.log(`\n\x1b[32mSuccess! Standalone "${template}" ejected successfully to:\x1b[0m`);
  console.log(`👉 ${destPath}\n`);
  console.log('Run the following commands to get started:');
  console.log(`  cd ${path.relative(process.cwd(), destPath)}`);
  console.log('  pnpm install');
  console.log('  pnpm dev\n');
} catch (error) {
  console.error('\x1b[31mEject process failed:\x1b[0m', error.message);
  process.exit(1);
}
