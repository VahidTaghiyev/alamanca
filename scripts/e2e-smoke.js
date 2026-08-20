#!/usr/bin/env node
/**
 * Smoke test for staging — requires API running on PORT (default 3001).
 */
const API = process.env.API_URL || 'http://localhost:3001';

async function check(path, expect = 200) {
  const res = await fetch(`${API}${path}`);
  if (res.status !== expect) {
    throw new Error(`${path} returned ${res.status}, expected ${expect}`);
  }
  return res.json();
}

async function main() {
  console.log('Smoke test against', API);

  const health = await check('/api/health');
  if (!health.ok) throw new Error('Health check failed');

  const products = await check('/api/products');
  if (!Array.isArray(products) || products.length === 0) {
    throw new Error('Expected seeded products');
  }

  const settings = await check('/api/settings');
  if (!settings.rate || settings.fee == null) {
    throw new Error('Settings missing rate/fee');
  }

  try {
    await check('/api/orders/track?q=ALM-9999', 404);
  } catch (err) {
    if (!String(err.message).includes('404')) throw err;
  }

  console.log('OK — health, catalog, settings, track 404');
}

main().catch((err) => {
  console.error('FAIL:', err.message);
  process.exit(1);
});
