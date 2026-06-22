import { getTenantCredentials } from '../tenants/store.js';

export function resolveTenantCredentials(req, res, next) {
  const { tenantId } = req.params;
  const creds = getTenantCredentials(tenantId);

  if (!creds) {
    return res.status(404).json({
      error: true,
      code: 'TENANT_NOT_FOUND',
      message: `Tenant "${tenantId}" tidak ditemukan. Register tenant terlebih dahulu.`,
    });
  }

  // Tentukan base URL sesuai mode
  const mode = creds.mode || process.env.BPJS_MODE || 'mock';
  let vclaimBaseUrl, antreanBaseUrl;

  if (mode === 'mock' || creds.mode === 'mock') {
    vclaimBaseUrl = creds.vclaimBaseUrl || process.env.BPJS_MOCK_VCLAIM_URL || 'http://127.0.0.1:4001/vclaim-rest';
    antreanBaseUrl = creds.antreanBaseUrl || process.env.BPJS_MOCK_ANTREAN_URL || 'http://127.0.0.1:4001/antreanrs';
  } else if (mode === 'development') {
    vclaimBaseUrl = creds.vclaimBaseUrl || process.env.BPJS_MOCK_VCLAIM_URL || 'http://127.0.0.1:4001/vclaim-rest';
    antreanBaseUrl = creds.antreanBaseUrl || process.env.BPJS_MOCK_ANTREAN_URL || 'http://127.0.0.1:4001/antreanrs';
  } else {
    vclaimBaseUrl = creds.vclaimBaseUrl || process.env.BPJS_PROD_VCLAIM_URL || 'https://apijkn.bpjs-kesehatan.go.id/vclaim-rest';
    antreanBaseUrl = creds.antreanBaseUrl || process.env.BPJS_PROD_ANTREAN_URL || 'https://apijkn.bpjs-kesehatan.go.id/antreanrs';
  }

  req.tenant = {
    id: tenantId,
    creds,
    mode,
    vclaimBaseUrl,
    antreanBaseUrl,
  };

  next();
}
