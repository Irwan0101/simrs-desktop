// Tenant credential store — BPJS credentials per RS klien
// Dalam produksi, data ini disimpan di database.
// Untuk development, pakai file JSON atau env var.

const tenantCredentials = new Map();

// Seed default tenant (development)
tenantCredentials.set('aone-dev', {
  consId: process.env.MOCK_CONS_ID || '12345',
  consPwd: process.env.MOCK_CONS_PWD || 'abc123def456',
  secretKey: process.env.MOCK_SECRET_KEY || 'mockSecretKey123XYZ',
  vclaimUserKey: process.env.MOCK_VCLAIM_USER_KEY || 'mockVclaimUserKey',
  antreanUserKey: process.env.MOCK_ANTREAN_USER_KEY || 'mockAntreanUserKey',
  mode: process.env.BPJS_MODE || 'mock',
  vclaimBaseUrl: '',
  antreanBaseUrl: '',
});

export function getTenantCredentials(tenantId) {
  return tenantCredentials.get(tenantId) || null;
}

export function setTenantCredentials(tenantId, creds) {
  tenantCredentials.set(tenantId, { ...creds });
}

export function removeTenantCredentials(tenantId) {
  tenantCredentials.delete(tenantId);
}

export function getAllTenants() {
  return Array.from(tenantCredentials.keys());
}

// Admin: register tenant baru
export function registerTenant(tenantId, creds) {
  setTenantCredentials(tenantId, {
    consId: creds.consId || '',
    consPwd: creds.consPwd || '',
    secretKey: creds.secretKey || '',
    vclaimUserKey: creds.vclaimUserKey || '',
    antreanUserKey: creds.antreanUserKey || '',
    mode: creds.mode || 'mock',
    vclaimBaseUrl: creds.vclaimBaseUrl || '',
    antreanBaseUrl: creds.antreanBaseUrl || '',
  });
}
