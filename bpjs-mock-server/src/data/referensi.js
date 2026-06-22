export const diagnosaList = [
  { kode: 'I10', nama: 'Essential (primary) hypertension' },
  { kode: 'E11.9', nama: 'Type 2 diabetes mellitus without complications' },
  { kode: 'J15.9', nama: 'Unspecified bacterial pneumonia' },
  { kode: 'N18.5', nama: 'Chronic kidney disease stage 5' },
  { kode: 'I50.9', nama: 'Heart failure, unspecified' },
  { kode: 'A90', nama: 'Dengue fever [classical dengue]' },
  { kode: 'I21.0', nama: 'ST elevation (STEMI) myocardial infarction anterior' },
  { kode: 'J45.9', nama: 'Asthma, unspecified' },
  { kode: 'K29.5', nama: 'Chronic gastritis, unspecified' },
  { kode: 'M54.5', nama: 'Low back pain' },
];

export const poliList = [
  { kode: 'INT', nama: 'Penyakit Dalam' },
  { kode: 'OG',  nama: 'Kandungan & Kebidanan' },
  { kode: 'BED', nama: 'Bedah Umum' },
  { kode: 'AN',  nama: 'Anak' },
  { kode: 'MAT', nama: 'Mata' },
  { kode: 'SAR', nama: 'Saraf' },
  { kode: 'JNT', nama: 'Jantung & Pembuluh Darah' },
  { kode: 'THT', nama: 'THT-KL' },
  { kode: 'KUL', nama: 'Kulit & Kelamin' },
];

export const faskesList = [
  { kode: '0123R001', nama: 'RS AOne Pendidikan' },
  { kode: '0123R002', nama: 'Puskesmas Pancoran' },
  { kode: '0123R003', nama: 'Klinik Sehat Sentosa' },
  { kode: '0123F001', nama: 'Puskesmas Tebet' },
  { kode: '0123R004', nama: 'RS Umum Daerah' },
];

export const kelasRawatList = [
  { kode: '1',   nama: 'Kelas 1' },
  { kode: '2',   nama: 'Kelas 2' },
  { kode: '3',   nama: 'Kelas 3' },
  { kode: 'VP',  nama: 'VIP' },
  { kode: 'VV',  nama: 'VVIP' },
  { kode: 'ICU', nama: 'ICU' },
  { kode: 'PICU',nama: 'PICU' },
  { kode: 'NICU',nama: 'NICU' },
];

export function findDiagnosa(kode) {
  return diagnosaList.find(d => d.kode === kode) || null;
}

export function findPoli(kode) {
  return poliList.find(p => p.kode === kode) || null;
}

export function findFaskes(keyword) {
  const kw = keyword.toLowerCase();
  return faskesList.filter(f =>
    f.kode.toLowerCase().includes(kw) || f.nama.toLowerCase().includes(kw)
  );
}
