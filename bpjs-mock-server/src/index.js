import 'dotenv/config';
import express from 'express';
import { readFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { validateHeader } from './middleware/validateHeader.js';
import vclaimRoutes from './routes/vclaim.js';
import antrolRoutes from './routes/antrol.js';
import { getSepList, getAntreanList, resetAll } from './storage/index.js';
import { resetPeserta } from './data/peserta.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = parseInt(process.env.PORT || '4001', 10);
const HOST = process.env.HOST || '127.0.0.1';

// ─── Body parser ───────────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Simulasi Downtime ─────────────────────────────────────────────
app.use((req, res, next) => {
  if (req.path.startsWith('/dashboard')) return next();

  const simulateAll = process.env.MOCK_SIMULATE_DOWNTIME === 'true';
  const rate = parseFloat(process.env.MOCK_DOWNTIME_RATE || '0');
  const shouldFail = simulateAll || (rate > 0 && Math.random() < rate);

  if (shouldFail) {
    return res.status(503).json({
      meta: { code: '503', message: 'Service Unavailable — BPJS server sedang down (simulasi)' },
      response: null,
    });
  }
  next();
});

// ─── Dashboard ─────────────────────────────────────────────────────
app.get('/dashboard', (req, res) => {
  const html = readFileSync(join(__dirname, 'dashboard', 'index.html'), 'utf-8');
  res.type('html').send(html);
});

app.get('/dashboard/data', (req, res) => {
  res.json({
    sepCount: getSepList().length,
    antreanCount: getAntreanList().length,
    encryptMode: process.env.MOCK_ENCRYPT_RESPONSE === 'true',
    config: {
      MOCK_CONS_ID: process.env.MOCK_CONS_ID || '',
      MOCK_CONS_PWD: process.env.MOCK_CONS_PWD || '',
      MOCK_SECRET_KEY: process.env.MOCK_SECRET_KEY || '',
      MOCK_VCLAIM_USER_KEY: process.env.MOCK_VCLAIM_USER_KEY || '',
      MOCK_ANTREAN_USER_KEY: process.env.MOCK_ANTREAN_USER_KEY || '',
      MOCK_ENCRYPT_RESPONSE: process.env.MOCK_ENCRYPT_RESPONSE || 'false',
      MOCK_SIMULATE_DOWNTIME: process.env.MOCK_SIMULATE_DOWNTIME || 'false',
      MOCK_DOWNTIME_RATE: process.env.MOCK_DOWNTIME_RATE || '0',
    },
    seps: getSepList(),
    antreans: getAntreanList(),
  });
});

app.post('/dashboard/reset', (req, res) => {
  resetAll();
  resetPeserta();
  res.json({ message: 'Semua data di-reset ke kondisi awal' });
});

// ─── BPJS VClaim Routes ────────────────────────────────────────────
app.use('/vclaim-rest', validateHeader, vclaimRoutes);

// ─── BPJS Antrean Routes ───────────────────────────────────────────
app.use('/antreanrs', validateHeader, antrolRoutes);

// ─── 404 ───────────────────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    meta: { code: '404', message: `Endpoint tidak ditemukan: ${req.method} ${req.path}` },
    response: null,
  });
});

// ─── Start ─────────────────────────────────────────────────────────
app.listen(PORT, HOST, () => {
  console.log('╔══════════════════════════════════════════════════╗');
  console.log('║         BPJS Mock Server — AONE SIMRS          ║');
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  VClaim:  http://${HOST}:${PORT}/vclaim-rest        ║`);
  console.log(`║  Antrol:  http://${HOST}:${PORT}/antreanrs          ║`);
  console.log(`║  Dashboard: http://${HOST}:${PORT}/dashboard       ║`);
  console.log('╠══════════════════════════════════════════════════╣');
  console.log(`║  Cons ID:    ${process.env.MOCK_CONS_ID || '(not set)'}`);
  console.log(`║  Encrypt:    ${process.env.MOCK_ENCRYPT_RESPONSE === 'true' ? 'ON (AES-256)' : 'OFF (JSON)'}`);
  console.log(`║  Downtime:   ${process.env.MOCK_SIMULATE_DOWNTIME === 'true' ? 'SIMULATED' : 'OFF'}`);
  if (parseFloat(process.env.MOCK_DOWNTIME_RATE || '0') > 0) {
    console.log(`║  Fail rate:  ${(parseFloat(process.env.MOCK_DOWNTIME_RATE) * 100).toFixed(0)}%`);
  }
  console.log('╚══════════════════════════════════════════════════╝');
});
