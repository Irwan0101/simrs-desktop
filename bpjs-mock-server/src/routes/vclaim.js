import { Router } from 'express';
import { findPesertaByNoKartu, findPesertaByNik } from '../data/peserta.js';
import { findDiagnosa, findPoli, findFaskes } from '../data/referensi.js';
import { createSep, findSep, deleteSep, getSepList } from '../storage/index.js';
import { encryptResponse } from '../crypto.js';

const router = Router();

// Helper: wrap response + optional encrypt
function respond(req, res, payload, httpCode = 200) {
  const body = { meta: { code: String(httpCode), message: 'OK' }, response: payload };

  if (process.env.MOCK_ENCRYPT_RESPONSE === 'true') {
    const encrypted = encryptResponse(
      body,
      req.consId,
      process.env.MOCK_CONS_PWD || '',
      req.validatedTimestamp,
    );
    return res.status(httpCode).send(encrypted);
  }

  return res.status(httpCode).json(body);
}

function respondError(req, res, code, message, httpCode) {
  const body = { meta: { code: String(code), message }, response: null };

  if (process.env.MOCK_ENCRYPT_RESPONSE === 'true') {
    const encrypted = encryptResponse(
      body,
      req.consId,
      process.env.MOCK_CONS_PWD || '',
      req.validatedTimestamp,
    );
    return res.status(httpCode || code).send(encrypted);
  }

  return res.status(httpCode || code).json(body);
}

// ─── Peserta ───────────────────────────────────────────────────────

router.get('/Peserta/nokartu/:noKartu/tglSEP/:tgl', (req, res) => {
  const { noKartu, tgl } = req.params;
  const peserta = findPesertaByNoKartu(noKartu);
  if (!peserta) {
    return respondError(req, res, '404', `Peserta dengan No. Kartu ${noKartu} tidak ditemukan`, 404);
  }
  if (peserta.statusPeserta.kdStatus === 'N') {
    return respondError(req, res, '200', 'OK', 200); // BPJS tetap return 200 tapi data kosong
  }
  return respond(req, res, { peserta });
});

router.get('/Peserta/nik/:nik/tglSEP/:tgl', (req, res) => {
  const { nik, tgl } = req.params;
  const peserta = findPesertaByNik(nik);
  if (!peserta) {
    return respondError(req, res, '404', `Peserta dengan NIK ${nik} tidak ditemukan`, 404);
  }
  if (peserta.statusPeserta.kdStatus === 'N') {
    return respondError(req, res, '200', 'OK', 200);
  }
  return respond(req, res, { peserta });
});

// ─── SEP ───────────────────────────────────────────────────────────

router.post('/SEP/2.0/insert', (req, res) => {
  const body = req.body?.request?.t_sep;
  if (!body) {
    return respondError(req, res, '400', 'Invalid SEP payload — missing request.t_sep', 400);
  }
  // Simulasi validasi: cek apakah pasien punya SEP aktif (rawat inap)
  const existingSep = getSepList().filter(s =>
    s.peserta.noKartu === body.noKartu && s.tglPulang === ''
  );
  if (existingSep.length > 0) {
    return respondError(
      req, res, '400',
      `Pasien masih memiliki SEP aktif: ${existingSep[0].noSep} — selesaikan rawat inap terlebih dahulu`,
      400,
    );
  }
  const sep = createSep({
    noKartu: body.noKartu,
    tglSep: body.tglSep,
    poliKode: body.poli?.kode,
    poliNama: body.poli?.kode ? (findPoli(body.poli.kode)?.nama || '') : '',
    diagnosaKode: body.diagnosa?.kode,
    diagnosaNama: body.diagnosa?.kode ? (findDiagnosa(body.diagnosa.kode)?.nama || '') : '',
    klsRawat: body.klsRawat,
    dpjp: body.dpjp?.kode || '',
    catatan: body.catatan || '',
  });
  return respond(req, res, { sep: { noSep: sep.noSep } });
});

router.get('/SEP/:noSep', (req, res) => {
  const { noSep } = req.params;
  const sep = findSep(noSep);
  if (!sep) {
    return respondError(req, res, '404', `SEP ${noSep} tidak ditemukan`, 404);
  }
  return respond(req, res, { sep });
});

router.delete('/SEP/:noSep', (req, res) => {
  const { noSep } = req.params;
  const ok = deleteSep(noSep);
  if (!ok) {
    return respondError(req, res, '404', `SEP ${noSep} tidak ditemukan`, 404);
  }
  return respond(req, res, { sep: { noSep }, message: 'SEP berhasil dihapus' });
});

// ─── Referensi ─────────────────────────────────────────────────────

router.get('/referensi/diagnosa/:kode', (req, res) => {
  const { kode } = req.params;
  const diagnosa = findDiagnosa(kode);
  if (!diagnosa) {
    return respondError(req, res, '404', `Diagnosa dengan kode ${kode} tidak ditemukan`, 404);
  }
  return respond(req, res, { diagnosa: [diagnosa] });
});

router.get('/referensi/poli/:kode', (req, res) => {
  const { kode } = req.params;
  const poli = findPoli(kode);
  if (!poli) {
    return respondError(req, res, '404', `Poli dengan kode ${kode} tidak ditemukan`, 404);
  }
  return respond(req, res, { poli: [poli] });
});

router.get('/referensi/faskes/:keyword/:jenis', (req, res) => {
  const { keyword, jenis } = req.params;
  const list = findFaskes(keyword);
  return respond(req, res, { faskes: list });
});

export default router;
