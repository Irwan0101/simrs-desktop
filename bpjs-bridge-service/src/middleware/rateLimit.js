// Simple in-memory rate limiter per tenant
// BPJS asli punya rate limit ~5 request/detik per kredensial

const requestCounts = new Map(); // key: `${tenantId}:${second}` → count
const MAX_RPS = 5; // max request per second per tenant

export function rateLimitPerTenant(req, res, next) {
  const tenantId = req.params.tenantId || 'unknown';
  const now = Math.floor(Date.now() / 1000);
  const key = `${tenantId}:${now}`;

  const count = requestCounts.get(key) || 0;
  if (count >= MAX_RPS) {
    return res.status(429).json({
      error: true,
      code: 'RATE_LIMITED',
      message: `Terlalu banyak request untuk tenant ${tenantId}. Maks ${MAX_RPS}/detik.`,
    });
  }

  requestCounts.set(key, count + 1);

  // Cleanup keys older than 2 seconds
  if (requestCounts.size > 100) {
    const cutoff = now - 2;
    for (const [k] of requestCounts) {
      const ts = parseInt(k.split(':')[1], 10);
      if (ts < cutoff) requestCounts.delete(k);
    }
  }

  next();
}
