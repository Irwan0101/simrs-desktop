// Pasien dummy — prefix ERIK- agar jelas bukan data asli
const pesertaList = [
  {
    noKartu: '0000000000001',
    nik: '3273011505800001',
    nama: 'ERIK-BUDI SANTOSO',
    tglLahir: '15-05-1980',
    jnsKelamin: 'L',
    noMr: 'RM-00001',
    provUmum: { nmAsuransi: 'BPJS Kesehatan' },
    statusPeserta: { kdStatus: 'A', keterangan: 'Aktif' },
    hakKelas: { kdKls: '3', keterangan: 'Kelas 3' },
    jenisPeserta: { kdJenis: 'PB', keterangan: 'PBI' },
    faskes: { kdFaskes: '0123R001', nmFaskes: 'RS AOne Pendidikan' },
  },
  {
    noKartu: '0000000000002',
    nik: '3273011809880002',
    nama: 'ERIK-SITI MAESAROH',
    tglLahir: '18-09-1988',
    jnsKelamin: 'P',
    noMr: 'RM-00004',
    provUmum: { nmAsuransi: 'BPJS Kesehatan' },
    statusPeserta: { kdStatus: 'A', keterangan: 'Aktif' },
    hakKelas: { kdKls: '2', keterangan: 'Kelas 2' },
    jenisPeserta: { kdJenis: 'PPU', keterangan: 'PPU' },
    faskes: { kdFaskes: '0123R001', nmFaskes: 'RS AOne Pendidikan' },
  },
  {
    noKartu: '0000000000003',
    nik: '3273010506750003',
    nama: 'ERIK-HENDRA GUNAWAN',
    tglLahir: '05-06-1975',
    jnsKelamin: 'L',
    noMr: 'RM-00003',
    provUmum: { nmAsuransi: 'BPJS Kesehatan' },
    statusPeserta: { kdStatus: 'A', keterangan: 'Aktif' },
    hakKelas: { kdKls: '1', keterangan: 'Kelas 1' },
    jenisPeserta: { kdJenis: 'PPU', keterangan: 'PPU' },
    faskes: { kdFaskes: '0123R002', nmFaskes: 'Puskesmas Pancoran' },
  },
  {
    noKartu: '0000000000004',
    nik: '3273012203950004',
    nama: 'ERIK-DEWI SARTIKA',
    tglLahir: '22-03-1995',
    jnsKelamin: 'P',
    noMr: 'RM-00006',
    provUmum: { nmAsuransi: 'BPJS Kesehatan' },
    statusPeserta: { kdStatus: 'A', keterangan: 'Aktif' },
    hakKelas: { kdKls: '3', keterangan: 'Kelas 3' },
    jenisPeserta: { kdJenis: 'PB', keterangan: 'PBI' },
    faskes: { kdFaskes: '0123R001', nmFaskes: 'RS AOne Pendidikan' },
  },
  {
    noKartu: '0000000000005',
    nik: '3273011019650005',
    nama: 'ERIK-AHMAD FAUZI (NONAKTIF)',
    tglLahir: '10-11-1965',
    jnsKelamin: 'L',
    noMr: 'RM-00005',
    provUmum: { nmAsuransi: 'BPJS Kesehatan' },
    statusPeserta: { kdStatus: 'N', keterangan: 'Non-Aktif' },
    hakKelas: { kdKls: '2', keterangan: 'Kelas 2' },
    jenisPeserta: { kdJenis: 'PPU', keterangan: 'PPU' },
    faskes: { kdFaskes: '0123R003', nmFaskes: 'Klinik Sehat Sentosa' },
  },
];

let pesertaStore = [...pesertaList];

export function getPesertaList() {
  return [...pesertaStore];
}

export function findPesertaByNoKartu(noKartu) {
  return pesertaStore.find(p => p.noKartu === noKartu) || null;
}

export function findPesertaByNik(nik) {
  return pesertaStore.find(p => p.nik === nik) || null;
}

export function resetPeserta() {
  pesertaStore = [...pesertaList];
}
