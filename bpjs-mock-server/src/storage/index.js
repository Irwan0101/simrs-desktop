// In-memory storage untuk SEP dan Antrean yang dibuat selama sesi development

let sepStore = [];
let antreanStore = [];
let sepCounter = 0;
let antreanCounter = 0;

export function getSepList() {
  return [...sepStore];
}

export function createSep(data) {
  sepCounter++;
  const noSep = `0123R${String(Date.now()).slice(-6)}${String(sepCounter).padStart(4, '0')}`;
  const sep = {
    noSep,
    tglSep: data.tglSep || new Date().toISOString().slice(0, 10).replace(/-/g, ''),
    tglPulang: '',
    peserta: {
      noKartu: data.noKartu || '',
      nama: data.nama || '',
    },
    poli: { kode: data.poliKode || '', nama: data.poliNama || '' },
    diagnosa: { kode: data.diagnosaKode || '', nama: data.diagnosaNama || '' },
    klsRawat: data.klsRawat || '3',
    dpjp: data.dpjp || '',
    catatan: data.catatan || '',
    createdAt: new Date().toISOString(),
  };
  sepStore.push(sep);
  return sep;
}

export function findSep(noSep) {
  return sepStore.find(s => s.noSep === noSep) || null;
}

export function deleteSep(noSep) {
  const idx = sepStore.findIndex(s => s.noSep === noSep);
  if (idx === -1) return false;
  sepStore.splice(idx, 1);
  return true;
}

export function getAntreanList() {
  return [...antreanStore];
}

export function createAntrean(data) {
  antreanCounter++;
  const noAntrean = `A-${String(antreanCounter).padStart(2, '0')}`;
  const antrean = {
    id: `ANT${String(antreanCounter).padStart(4, '0')}`,
    nomorAntrean: noAntrean,
    noKartu: data.noKartu || '',
    kodePoli: data.kodePoli || '',
    kodeDokter: data.kodeDokter || '',
    tanggal: data.tanggal || '',
    estimasiDilayani: new Date(Date.now() + 30 * 60000).toISOString(),
    sisaKuota: Math.max(0, 30 - antreanCounter),
    status: 'Menunggu',
    createdAt: new Date().toISOString(),
  };
  antreanStore.push(antrean);
  return antrean;
}

export function resetAll() {
  sepStore = [];
  antreanStore = [];
  sepCounter = 0;
  antreanCounter = 0;
}
