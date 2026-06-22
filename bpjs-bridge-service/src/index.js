import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { getSyncLogs, clearLogs } from './lib/logger.js';
import { getAllTenants } from './tenants/store.js';
import vclaimRouter from './routes/vclaim.js';
import antrolRouter from './routes/antrol.js';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = parseInt(process.env.PORT || '4002', 10);
const HOST = process.env.HOST || '127.0.0.1';

app.use(express.json({ limit: '5mb' }));

// Health check
app.get('/health', (_req, res) => res.json({ status: 'ok', service: 'bpjs-bridge', mode: process.env.BPJS_MODE || 'mock' }));

// Admin endpoints
app.get('/admin/tenants', (_req, res) => res.json({ tenants: getAllTenants() }));
app.get('/admin/logs', (req, res) => {
  const limit = parseInt(req.query.limit, 10) || 50;
  const tenantId = req.query.tenantId || null;
  res.json({ logs: getSyncLogs(limit, tenantId) });
});
app.post('/admin/logs/clear', (_req, res) => { clearLogs(); res.json({ ok: true }); });

// BPJS proxy routes
app.use('/api/bpjs/:tenantId/vclaim', vclaimRouter);
app.use('/api/bpjs/:tenantId/antrean', antrolRouter);

// Dashboard (dev-only)
const dashboardHtml = path.join(__dirname, '..', 'dashboard', 'index.html');
app.get('/dashboard', (_req, res) => res.sendFile(dashboardHtml));
app.get('/dashboard/data', (_req, res) => {
  const logs = getSyncLogs(100);
  res.json({
    tenantCount: getAllTenants().length,
    recentLogs: logs,
    mode: process.env.BPJS_MODE || 'mock',
  });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error('[BPJS Bridge Error]', err);
  res.status(500).json({
    error: true,
    code: 'BRIDGE_ERROR',
    message: err.message || 'Internal bridge error',
  });
});

app.listen(PORT, HOST, () => {
  console.log(`\n┌──────────────────────────────────────────────┐`);
  console.log(`│  BPJS Bridge Service                        │`);
  console.log(`│  Running on http://${HOST}:${PORT}              │`);
  console.log(`│  Mode: ${(process.env.BPJS_MODE || 'mock').padEnd(35)}│`);
  console.log(`│  Dashboard: http://${HOST}:${PORT}/dashboard    │`);
  console.log(`│  Health:    http://${HOST}:${PORT}/health       │`);
  console.log(`└──────────────────────────────────────────────┘\n`);
});
