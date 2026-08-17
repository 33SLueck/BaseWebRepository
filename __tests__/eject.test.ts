import { describe, it, expect, afterEach } from 'vitest';
import { execSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

describe('Standalone Ejector CLI (eject.js)', () => {
  const ejectScript = path.resolve(__dirname, '../eject.js');
  const tmpDirs: string[] = [];

  const ejectToTmp = (cliArgs: string): string => {
    const dest = path.join(
      os.tmpdir(),
      `bwr-eject-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
    );
    execSync(`node "${ejectScript}" ${cliArgs} "${dest}"`, { stdio: 'pipe' });
    tmpDirs.push(dest);
    return dest;
  };

  const read = (dest: string, rel: string) => fs.readFileSync(path.join(dest, rel), 'utf8');

  afterEach(() => {
    for (const dir of tmpDirs.splice(0)) {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('fails with status code 1 when invoked without required arguments', () => {
    try {
      execSync(`node "${ejectScript}"`, { stdio: 'pipe' });
      expect.fail('Should have thrown an error');
    } catch (err: unknown) {
      const execErr = err as { status: number; stderr: Buffer };
      expect(execErr.status).toBe(1);
      const stderr = execErr.stderr.toString();
      expect(stderr).toContain('Error: Missing arguments.');
    }
  });

  it('fails with status code 1 when given an invalid template name', () => {
    try {
      execSync(`node "${ejectScript}" invalid-template ./dest-path`, { stdio: 'pipe' });
      expect.fail('Should have thrown an error');
    } catch (err: unknown) {
      const execErr = err as { status: number; stderr: Buffer };
      expect(execErr.status).toBe(1);
      const stderr = execErr.stderr.toString();
      expect(stderr).toContain('Error: Invalid template "invalid-template"');
    }
  });

  it('ejects portfolio with compose, no workspace protocol, and no Sentry SDK', () => {
    const dest = ejectToTmp('portfolio');
    const pkg = JSON.parse(read(dest, 'package.json')) as {
      dependencies: Record<string, string>;
      scripts: Record<string, string>;
    };

    expect(fs.existsSync(path.join(dest, 'docker-compose.yml'))).toBe(true);
    expect(read(dest, 'docker-compose.yml')).toContain('  app:');
    expect(read(dest, 'docker-compose.yml')).not.toContain('  postgres:');
    expect(JSON.stringify(pkg.dependencies)).not.toContain('workspace:');
    expect(pkg.dependencies['@repo/sentry']).toBeUndefined();
    expect(pkg.dependencies['@sentry/nextjs']).toBeUndefined();
    expect(fs.existsSync(path.join(dest, 'lib', 'sentry'))).toBe(false);
    expect(read(dest, 'eslint.config.mjs')).not.toMatch(/eslint-plugin-storybook/);
    expect(read(dest, 'eslint.config.mjs')).not.toContain('storybook/no-renderer-packages');
    expect(pkg.scripts['db:push']).toBe('prisma db push');
    expect(read(dest, 'app/page.tsx')).not.toContain('@repo/sentry');
    expect(read(dest, '.env.example')).not.toContain('SENTRY_DSN');
  });

  it('adds @sentry/nextjs and lib/sentry only with --with-sentry', () => {
    const dest = ejectToTmp('shop --with-sentry');
    const pkg = JSON.parse(read(dest, 'package.json')) as {
      dependencies: Record<string, string>;
    };

    expect(pkg.dependencies['@repo/sentry']).toBeUndefined();
    expect(pkg.dependencies['@sentry/nextjs']).toBeDefined();
    expect(fs.existsSync(path.join(dest, 'lib', 'sentry', 'index.ts'))).toBe(true);
    expect(fs.existsSync(path.join(dest, 'SENTRY.md'))).toBe(true);
    expect(read(dest, 'lib/sentry/index.ts')).toContain('@sentry/nextjs');
    expect(read(dest, 'docker-compose.yml')).toContain('SENTRY_DSN');
    expect(read(dest, '.env.example')).toContain('SENTRY_DSN');
  });

  it('writes Strapi schema init SQL and cms workspace when --with-cms', () => {
    const dest = ejectToTmp('shop --with-cms');
    const workspace = read(dest, 'pnpm-workspace.yaml');
    const compose = read(dest, 'docker-compose.yml');

    expect(workspace).toContain('packages:');
    expect(workspace).toContain("'apps/cms'");
    expect(read(dest, 'docker/init-strapi-schema.sql')).toContain(
      'CREATE SCHEMA IF NOT EXISTS strapi'
    );
    expect(compose).toContain('init-strapi-schema.sql');
    expect(compose).toContain('  cms:');
  });

  it('strips the unused rate-limit block when --with-admin is used without Redis', () => {
    const dest = ejectToTmp('business --with-admin');
    const proxy = read(dest, 'proxy.ts');
    const pkg = JSON.parse(read(dest, 'package.json')) as {
      dependencies: Record<string, string>;
    };

    expect(proxy).not.toContain('rateLimit');
    expect(proxy).not.toContain("from './lib/redis'");
    expect(proxy).not.toContain('const limit =');
    expect(proxy).not.toContain('const windowMs');
    expect(proxy).toContain('NextAuth');
    expect(pkg.dependencies.ioredis).toBeUndefined();
    expect(read(dest, 'app/admin/error.tsx')).not.toContain('@repo/sentry');
  });

  it('keeps Redis rate limiting on /api/health when --with-redis is set', () => {
    const dest = ejectToTmp('shop --with-redis');
    const proxy = read(dest, 'proxy.ts');
    const compose = read(dest, 'docker-compose.yml');

    expect(proxy).toContain('rateLimit');
    expect(proxy).toContain("pathname.startsWith('/api/')");
    expect(fs.existsSync(path.join(dest, 'app', 'api', 'health', 'route.ts'))).toBe(true);
    expect(compose).toContain('  redis:');
    expect(compose).toContain('USE_REDIS=true');
  });
});
