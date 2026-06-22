// Sync logger — mencatat semua request ke BPJS
// Dalam produksi: simpan ke database
// Development: log ke console + memory buffer

const logBuffer = [];
const MAX_BUFFER = 200;

export function logSync({ tenantId, service, endpoint, method, request, response, status, error }) {
  const entry = {
    timestamp: new Date().toISOString(),
    tenantId,
    service,
    endpoint,
    method,
    requestPreview: truncate(JSON.stringify(request), 500),
    responsePreview: truncate(JSON.stringify(response), 500),
    status,
    error: error || null,
  };
  logBuffer.unshift(entry);
  if (logBuffer.length > MAX_BUFFER) logBuffer.pop();

  const icon = status === 'success' ? '✓' : '✗';
  console.log(`[BPJS:${icon}] ${tenantId} → ${method} ${endpoint} → ${status}`);
  if (error) console.error(`  Error: ${error}`);
}

export function getSyncLogs(limit = 50, tenantId = null) {
  let logs = logBuffer;
  if (tenantId) logs = logs.filter(l => l.tenantId === tenantId);
  return logs.slice(0, limit);
}

export function clearLogs() {
  logBuffer.length = 0;
}

function truncate(str, max) {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '...' : str;
}
