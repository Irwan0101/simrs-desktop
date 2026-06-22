import { Router } from 'express';
import { resolveTenantCredentials } from '../middleware/credentialResolver.js';
import { rateLimitPerTenant } from '../middleware/rateLimit.js';
import { generateTimestamp, generateSignature, decryptResponse } from '../lib/crypto.js';
import { logSync } from '../lib/logger.js';

const router = Router({ mergeParams: true });
router.use(resolveTenantCredentials, rateLimitPerTenant);

// Proxy: semua request VClaim
router.all('/*', async (req, res) => {
  const { tenant } = req;
  const path = req.params[0] || '';
  const targetUrl = `${tenant.vclaimBaseUrl}/${path}`;

  const timestamp = generateTimestamp();
  const signature = generateSignature(tenant.creds.consId, tenant.creds.secretKey, timestamp);

  const headers = {
    'X-cons-id': tenant.creds.consId,
    'X-timestamp': String(timestamp),
    'X-signature': signature,
    'user_key': tenant.creds.vclaimUserKey || tenant.creds.antreanUserKey,
    'Content-Type': 'application/json',
  };

  const method = req.method.toUpperCase();
  const startTime = Date.now();

  try {
    const bpjsRes = await fetch(targetUrl, {
      method,
      headers,
      body: method !== 'GET' && method !== 'HEAD' ? JSON.stringify(req.body) : undefined,
    });

    const rawBody = await bpjsRes.text();
    const duration = Date.now() - startTime;

    let parsedBody;
    let isEncrypted = false;

    if (rawBody.startsWith('{')) {
      try { parsedBody = JSON.parse(rawBody); } catch { parsedBody = rawBody; }
    } else if (rawBody.length > 0) {
      // Kemungkinan terenkripsi — coba decrypt
      isEncrypted = true;
      try {
        const decrypted = decryptResponse(rawBody, tenant.creds.consId, tenant.creds.consPwd, timestamp);
        parsedBody = JSON.parse(decrypted);
      } catch {
        parsedBody = { raw: rawBody, note: 'Gagal decrypt — mungkin response tidak terenkripsi' };
      }
    }

    const status = bpjsRes.ok ? 'success' : 'error';
    logSync({
      tenantId: tenant.id,
      service: 'vclaim',
      endpoint: `/${path}`,
      method,
      request: req.body,
      response: parsedBody,
      status,
      duration,
      encrypted: isEncrypted,
    });

    res.status(bpjsRes.status).json(parsedBody || {});
  } catch (err) {
    logSync({
      tenantId: tenant.id,
      service: 'vclaim',
      endpoint: `/${path}`,
      method,
      request: req.body,
      response: null,
      status: 'error',
      error: err.message,
      duration: Date.now() - startTime,
    });

    res.status(502).json({
      error: true,
      code: 'UPSTREAM_ERROR',
      message: `Gagal menghubungi BPJS VClaim: ${err.message}`,
    });
  }
});

export default router;
