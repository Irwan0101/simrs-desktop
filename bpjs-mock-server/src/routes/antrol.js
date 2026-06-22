import { Router } from 'express';
import { getJadwalByPoli, incrementOccupancy } from '../data/jadwal.js';
import { createAntrean, getAntreanList } from '../storage/index.js';
import { encryptResponse } from '../crypto.js';

const router = Router();

function respond(req, res, payload, httpCode = 200) {
  const body = { meta: { code: String(httpCode), message: 'OK' }, response: payload };
  if (process.env.MOCK_ENCRYPT_RESPONSE === 'true') {
    const encrypted = encryptResponse(body, req.consId, process.env.MOCK_CONS_PWD || '', req.validatedTimestamp);
    return res.status(httpCode).send(encrypted);
  }
  return res.status(httpCode).json(body);
}

function respondError(req, res, code, message, httpCode) {
  const body = { meta: { code: String(code), message }, response: null };
  if (process.env.MOCK_ENCRYPT_RESPONSE === 'true') {
    const encrypted = encryptResponse(body, req.consId, process.env.MOCK_CONS_PWD || '', req.validatedTimestamp);
    return res.status(httpCode || code).send(encrypted);
  }
  return res.status(httpCode || code).json(body);
}

// ─── Ambil Antrean ─────────────────────────────────────────────────

router.post('/antrean/add', (req, res) => {
  const { noKartu, kodePoli, kodeDokter, tanggal } = req.body || {};
  if (!noKartu || !kodePoli || !kodeDokter || !tanggal) {
    return respondError(req, res, '400', 'Missing required fields: noKartu, kodePoli, kodeDokter, tanggal', 400);
  }
  incrementOccupancy(kodeDokter, tanggal);
  const antrean = createAntrean({ noKartu, kodePoli, kodeDokter, tanggal });
  return respond(req, res, {
    nomorAntrean: antrean.nomorAntrean,
    sisaKuota: antrean.sisaKuota,
    estimasiDilayani: antrean.estimasiDilayani,
    kodePoli: antrean.kodePoli,
  });
});

// ─── Jadwal Dokter ─────────────────────────────────────────────────

router.get('/antrean/jadwal/dokter/:kodePoli/:tanggal', (req, res) => {
  const { kodePoli, tanggal } = req.params;
  const jadwal = getJadwalByPoli(kodePoli, tanggal);
  return respond(req, res, { jadwal });
});

// ─── Update Status Panggil ─────────────────────────────────────────

router.put('/antrean/updatewaktu', (req, res) => {
  const { noAntrean, kodePoli, waktuTunggu } = req.body || {};
  if (!noAntrean || !kodePoli) {
    return respondError(req, res, '400', 'Missing required fields', 400);
  }
  return respond(req, res, { status: 'Updated', noAntrean, kodePoli, waktuTunggu });
});

export default router;
