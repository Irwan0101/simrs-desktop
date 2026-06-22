// Jadwal dokter dummy
const doctors = [
  { kodeDokter: 'D001', namaDokter: 'dr. Andi Pratama, Sp.PD',  kodePoli: 'INT', jamMulai: '08:00', jamSelesai: '14:00', kuota: 30 },
  { kodeDokter: 'D002', namaDokter: 'dr. Sari Dewi, Sp.OG',    kodePoli: 'OG',  jamMulai: '08:00', jamSelesai: '13:00', kuota: 20 },
  { kodeDokter: 'D003', namaDokter: 'dr. Fajar Nugroho, Sp.B',  kodePoli: 'BED', jamMulai: '09:00', jamSelesai: '15:00', kuota: 15 },
  { kodeDokter: 'D004', namaDokter: 'dr. Lina Marlina, Sp.A',   kodePoli: 'AN',  jamMulai: '08:00', jamSelesai: '14:00', kuota: 25 },
  { kodeDokter: 'D005', namaDokter: 'dr. Rudi Hartono, Sp.M',   kodePoli: 'MAT', jamMulai: '08:00', jamSelesai: '12:00', kuota: 20 },
  { kodeDokter: 'D006', namaDokter: 'dr. Yoga Pratama, Sp.S',   kodePoli: 'SAR', jamMulai: '10:00', jamSelesai: '16:00', kuota: 15 },
  { kodeDokter: 'D007', namaDokter: 'dr. Indra Lesmana, Sp.JP', kodePoli: 'JNT', jamMulai: '09:00', jamSelesai: '14:00', kuota: 18 },
  { kodeDokter: 'D008', namaDokter: 'dr. Bayu Putra, Sp.THT',  kodePoli: 'THT', jamMulai: '08:00', jamSelesai: '13:00', kuota: 15 },
];

// Track jumlah terisi per dokter per tanggal (simulasi kuota)
const occupancy = new Map(); // key: `${kodeDokter}_${tanggal}` → number

export function getJadwalByPoli(kodePoli, tanggal) {
  const filtered = doctors.filter(d => d.kodePoli === kodePoli);
  return filtered.map(d => {
    const key = `${d.kodeDokter}_${tanggal}`;
    const terisi = occupancy.get(key) || Math.floor(Math.random() * 8); // seed random untuk variasi
    return {
      kodePoli: d.kodePoli,
      namaPoli: poliName(d.kodePoli),
      kodeDokter: d.kodeDokter,
      namaDokter: d.namaDokter,
      jamMulai: d.jamMulai,
      jamSelesai: d.jamSelesai,
      kuota: d.kuota,
      terisi,
      sisa: d.kuota - terisi,
    };
  });
}

function poliName(kode) {
  const map = {
    INT: 'Penyakit Dalam', OG: 'Kandungan & Kebidanan', BED: 'Bedah Umum',
    AN: 'Anak', MAT: 'Mata', SAR: 'Saraf', JNT: 'Jantung & Pembuluh Darah',
    THT: 'THT-KL', KUL: 'Kulit & Kelamin',
  };
  return map[kode] || kode;
}

export function incrementOccupancy(kodeDokter, tanggal) {
  const key = `${kodeDokter}_${tanggal}`;
  occupancy.set(key, (occupancy.get(key) || 0) + 1);
}
