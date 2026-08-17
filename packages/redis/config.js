// Shared Redis configuration helpers (CJS for use by both TS and JS files)
const fs = require('fs');
const path = require('path');

let buildId = '';
try {
  const buildIdPath = path.join(process.cwd(), '.next', 'BUILD_ID');
  if (fs.existsSync(buildIdPath)) {
    buildId = fs.readFileSync(buildIdPath, 'utf8').trim();
  }
} catch (_e) {
  // ignore
}

const isRedisEnabled = () => process.env.USE_REDIS !== 'false';

// When true, do NOT fall back to in-memory — fail fast if Redis is unavailable
const isRedisRequired = () => process.env.REQUIRE_REDIS === 'true';

const getRedisUrl = () => {
  if (!isRedisEnabled()) return null;

  if (process.env.REDIS_URL && process.env.REDIS_URL.trim() !== '') {
    return process.env.REDIS_URL.trim();
  }

  const host = process.env.REDIS_HOST || 'localhost';
  const port = process.env.REDIS_PORT || '6379';
  const password = process.env.REDIS_PASSWORD;

  if (password) {
    return `redis://:${encodeURIComponent(password)}@${host}:${port}`;
  }
  return `redis://${host}:${port}`;
};

const getCacheNamespace = () => {
  const ns = process.env.CACHE_NAMESPACE || process.env.CACHE_VERSION || '';
  if (ns && buildId) return `${ns}:${buildId}`;
  if (ns) return ns;
  if (buildId) return buildId;
  return '';
};

const nsKey = (key) => {
  const ns = getCacheNamespace();
  return ns ? `${ns}:${key}` : key;
};

module.exports = {
  isRedisEnabled,
  isRedisRequired,
  getRedisUrl,
  getCacheNamespace,
  getNamespace: getCacheNamespace,
  nsKey,
};
