// ─── Peserta ────────────────────────────────────────────────────────
export function mapPesertaResponse(data: any): any {
  if (!data) return null;
  return {
    noKartu: data.noKartu || '',
    nik: data.nik || '',
    nama: data.nama || '',
    tglLahir: data.tglLahir || '',
    jnsKelamin: data.jnsKelamin || '',
    noMr: data.noMr || '',
    provUmum: data.provUmum || {},
    statusPeserta: data.statusPeserta || { keterangan: '' },
    hakKelas: data.hakKelas || { kelas: '' },
    jenisPeserta: data.jenisPeserta || { keterangan: '' },
    asuransi: data.provUmum?.nmAsuransi || '',
    kelas: data.hakKelas?.kelas || '',
    status: data.statusPeserta?.keterangan || '',
    jenisPesertaStr: data.jenisPeserta?.keterangan || '',
  };
}

// ─── SEP ────────────────────────────────────────────────────────────
export function mapSepRequest(data: {
  noKartu: string;
  tglSep: string;
  noRujukan?: string;
  poliKode: string;
  diagnosaKode: string;
  kelasRawat?: string;
  dpjp?: string;
}): any {
  return {
    request: {
      t_sep: {
        noKartu: data.noKartu,
        tglSep: data.tglSep,
        noRujukan: data.noRujukan || '',
        jnsPelayanan: '1', // 1=RJ, 2=IGD, 3=RI
        klsRawat: data.kelasRawat || '3',
        poli: { kode: data.poliKode },
        diagnosa: { kode: data.diagnosaKode },
        dpjp: { kode: data.dpjp || '' },
        catatan: '',
      },
    },
  };
}

export function mapSepResponse(data: any): any {
  if (!data) return null;
  return {
    noSep: data.noSep || '',
    tglSep: data.tglSep || '',
    tglPulang: data.tglPulang || '',
    noKartu: data.peserta?.noKartu || '',
    nama: data.peserta?.nama || '',
    poliKode: data.poli?.kode || '',
    poliNama: data.poli?.nama || '',
    diagnosaKode: data.diagnosa?.kode || '',
    diagnosaNama: data.diagnosa?.nama || '',
    kelasRawat: data.klsRawat || '',
    dpjp: data.dpjp || '',
  };
}

// ─── Antrean ────────────────────────────────────────────────────────
export function mapAntreanRequest(data: {
  noKartu: string;
  kodePoli: string;
  kodeDokter: string;
  tanggal: string;
  jadwalId?: string;
}): any {
  return {
    noKartu: data.noKartu,
    kodePoli: data.kodePoli,
    kodeDokter: data.kodeDokter,
    tanggal: data.tanggal,
    jadwalId: data.jadwalId || '',
  };
}

export function mapAntreanResponse(data: any): any {
  if (!data) return null;
  return {
    nomorAntrean: data.nomorAntrean || '',
    sisaKuota: data.sisaKuota || 0,
    estimasiDilayani: data.estimasiDilayani || '',
    poli: data.poli || '',
  };
}

// ─── Jadwal Dokter ──────────────────────────────────────────────────
export function mapJadwalResponse(data: any): any {
  if (!data) return [];
  if (Array.isArray(data)) return data.map(mapJadwalItem);
  if (data.jadwal) return data.jadwal.map(mapJadwalItem);
  return [];
}

function mapJadwalItem(item: any): any {
  return {
    kodePoli: item.kodePoli || '',
    namaPoli: item.namaPoli || '',
    kodeDokter: item.kodeDokter || '',
    namaDokter: item.namaDokter || '',
    jamMulai: item.jamMulai || '',
    jamSelesai: item.jamSelesai || '',
    kuota: item.kuota || 0,
    terisi: item.terisi || 0,
    sisa: (item.kuota || 0) - (item.terisi || 0),
  };
}

// ─── Internal AONE ↔ BPJS ──────────────────────────────────────────
export function mapInternalToSep(data: {
  noRM?: string;
  nama?: string;
  tglLahir?: string;
  jk?: string;
  poliKode?: string;
  diagnosaKode?: string;
  noKartu?: string;
  dpjpKode?: string;
}): any {
  return {
    noKartu: data.noKartu || '',
    tglSep: new Date().toISOString().slice(0, 10).replace(/-/g, ''),
    poliKode: data.poliKode || '',
    diagnosaKode: data.diagnosaKode || '',
    dpjp: data.dpjpKode || '',
    kelasRawat: '3',
  };
}

export function mapInternalToAntrean(data: {
  noKartu?: string;
  kodePoli?: string;
  kodeDokter?: string;
}): any {
  return {
    noKartu: data.noKartu || '',
    kodePoli: data.kodePoli || '',
    kodeDokter: data.kodeDokter || '',
    tanggal: new Date().toISOString().slice(0, 10).replace(/-/g, ''),
  };
}
