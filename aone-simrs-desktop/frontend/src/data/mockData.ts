export interface Registrasi {
  id: string; noRM: string; nama: string; tglLahir: string; jk: 'L'|'P';
  jenis: 'Baru'|'Lama'; penjamin: 'BPJS'|'Umum'|'Asuransi'; poli: string;
  dokter: string; waktuDaftar: string; status: 'Menunggu'|'Terdaftar'|'Check-in'|'Selesai'; noAntrian: string;
}
export const MOCK_REGISTRASI: Registrasi[] = [
  { id:'R1',noRM:'01-23-45-01',nama:'Slamet Riyadi',tglLahir:'12-03-1980',jk:'L',jenis:'Baru',penjamin:'BPJS',poli:'Penyakit Dalam',dokter:'dr. Andi, Sp.PD',waktuDaftar:'07:15',status:'Menunggu',noAntrian:'A-01' },
  { id:'R2',noRM:'01-23-45-02',nama:'Ratna Dewi',tglLahir:'25-07-1992',jk:'P',jenis:'Lama',penjamin:'BPJS',poli:'Kandungan',dokter:'dr. Sari, Sp.OG',waktuDaftar:'07:22',status:'Check-in',noAntrian:'B-01' },
  { id:'R3',noRM:'01-23-45-03',nama:'Hendra Gunawan',tglLahir:'05-11-1975',jk:'L',jenis:'Lama',penjamin:'Asuransi',poli:'Bedah',dokter:'dr. Fajar, Sp.B',waktuDaftar:'07:30',status:'Terdaftar',noAntrian:'C-01' },
  { id:'R4',noRM:'01-23-45-04',nama:'Siti Maesaroh',tglLahir:'18-09-1988',jk:'P',jenis:'Baru',penjamin:'Umum',poli:'Anak',dokter:'dr. Lina, Sp.A',waktuDaftar:'07:40',status:'Menunggu',noAntrian:'D-01' },
  { id:'R5',noRM:'01-23-45-05',nama:'Ahmad Fauzi',tglLahir:'30-06-1965',jk:'L',jenis:'Lama',penjamin:'BPJS',poli:'Mata',dokter:'dr. Rudi, Sp.M',waktuDaftar:'07:45',status:'Selesai',noAntrian:'E-01' },
  { id:'R6',noRM:'01-23-45-06',nama:'Dewi Sartika',tglLahir:'14-02-1995',jk:'P',jenis:'Baru',penjamin:'BPJS',poli:'Saraf',dokter:'dr. Yoga, Sp.S',waktuDaftar:'07:50',status:'Menunggu',noAntrian:'F-01' },
  { id:'R7',noRM:'01-23-45-07',nama:'Bambang Suprayitno',tglLahir:'22-08-1970',jk:'L',jenis:'Lama',penjamin:'Asuransi',poli:'Jantung',dokter:'dr. Indra, Sp.JP',waktuDaftar:'08:00',status:'Check-in',noAntrian:'G-01' },
  { id:'R8',noRM:'01-23-45-08',nama:'Fitriani Lestari',tglLahir:'09-12-1982',jk:'P',jenis:'Lama',penjamin:'BPJS',poli:'Penyakit Dalam',dokter:'dr. Andi, Sp.PD',waktuDaftar:'08:10',status:'Menunggu',noAntrian:'A-02' },
  { id:'R9',noRM:'01-23-45-09',nama:'Eko Prasetyo',tglLahir:'17-04-1978',jk:'L',jenis:'Baru',penjamin:'Umum',poli:'THT',dokter:'dr. Bayu, Sp.THT-KL',waktuDaftar:'08:15',status:'Terdaftar',noAntrian:'H-01' },
  { id:'R10',noRM:'01-23-45-10',nama:'Winda Aprilia',tglLahir:'03-10-1998',jk:'P',jenis:'Baru',penjamin:'BPJS',poli:'Kulit & Kelamin',dokter:'dr. Tari, Sp.KK',waktuDaftar:'08:20',status:'Menunggu',noAntrian:'I-01' },
];

export interface Antrian {
  id: string; poli: string; dokter: string; noAntrian: string; nama: string;
  estimasi: string; status: 'Menunggu'|'Dipanggil'|'Periksa'|'Selesai';
}
export const MOCK_ANTRIAN: Antrian[] = [
  { id:'A1',poli:'Penyakit Dalam',dokter:'dr. Andi, Sp.PD',noAntrian:'A-01',nama:'Slamet Riyadi',estimasi:'08:30',status:'Dipanggil' },
  { id:'A2',poli:'Penyakit Dalam',dokter:'dr. Andi, Sp.PD',noAntrian:'A-02',nama:'Fitriani Lestari',estimasi:'08:45',status:'Menunggu' },
  { id:'A3',poli:'Penyakit Dalam',dokter:'dr. Andi, Sp.PD',noAntrian:'A-03',nama:'Guntur Wicaksono',estimasi:'09:00',status:'Menunggu' },
  { id:'A4',poli:'Kandungan',dokter:'dr. Sari, Sp.OG',noAntrian:'B-01',nama:'Ratna Dewi',estimasi:'08:35',status:'Periksa' },
  { id:'A5',poli:'Kandungan',dokter:'dr. Sari, Sp.OG',noAntrian:'B-02',nama:'Maya Indah',estimasi:'08:55',status:'Menunggu' },
  { id:'A6',poli:'Bedah',dokter:'dr. Fajar, Sp.B',noAntrian:'C-01',nama:'Hendra Gunawan',estimasi:'09:00',status:'Selesai' },
  { id:'A7',poli:'Anak',dokter:'dr. Lina, Sp.A',noAntrian:'D-01',nama:'Siti Maesaroh',estimasi:'08:40',status:'Menunggu' },
  { id:'A8',poli:'Mata',dokter:'dr. Rudi, Sp.M',noAntrian:'E-01',nama:'Ahmad Fauzi',estimasi:'08:20',status:'Selesai' },
  { id:'A9',poli:'Jantung',dokter:'dr. Indra, Sp.JP',noAntrian:'G-01',nama:'Bambang Suprayitno',estimasi:'09:10',status:'Dipanggil' },
];

export interface Poliklinik {
  id: string; nama: string; dokter: string; dokterUtama: string;
  jadwal: string; pasienHariIni: number;
  antrian: number; status: 'Buka'|'Tutup'|'Istirahat'; kapasitas: number;
  gedung: string; lantai: number; waitingTime: number;
}
export const MOCK_POLIKLINIK: Poliklinik[] = [
  { id:'P1',nama:'Penyakit Dalam',dokter:'dr. Andi, Sp.PD',dokterUtama:'dr. Andi, Sp.PD',jadwal:'Sen-Jum 08:00-14:00',pasienHariIni:12,antrian:3,status:'Buka',kapasitas:30,gedung:'GRJT',lantai:2,waitingTime:14 },
  { id:'P2',nama:'Kandungan & Kebidanan',dokter:'dr. Fitri (Residen)',dokterUtama:'dr. Sari, Sp.OG',jadwal:'Sen-Sab 08:00-13:00',pasienHariIni:8,antrian:2,status:'Buka',kapasitas:20,gedung:'GRJT',lantai:3,waitingTime:22 },
  { id:'P3',nama:'Bedah Umum',dokter:'dr. Fajar, Sp.B',dokterUtama:'dr. Fajar, Sp.B',jadwal:'Sen-Jum 09:00-15:00',pasienHariIni:5,antrian:1,status:'Buka',kapasitas:15,gedung:'GRJT',lantai:2,waitingTime:8 },
  { id:'P4',nama:'Anak',dokter:'dr. Lina, Sp.A',dokterUtama:'dr. Lina, Sp.A',jadwal:'Sen-Jum 08:00-14:00',pasienHariIni:15,antrian:4,status:'Buka',kapasitas:25,gedung:'GRJT',lantai:4,waitingTime:35 },
  { id:'P5',nama:'Mata',dokter:'dr. Rudi, Sp.M',dokterUtama:'dr. Rudi, Sp.M',jadwal:'Sen-Jum 08:00-12:00',pasienHariIni:6,antrian:0,status:'Istirahat',kapasitas:20,gedung:'Gedung Lama',lantai:1,waitingTime:0 },
  { id:'P6',nama:'Saraf',dokter:'dr. Yoga, Sp.S',dokterUtama:'dr. Yoga, Sp.S',jadwal:'Sen-Jum 10:00-16:00',pasienHariIni:4,antrian:1,status:'Buka',kapasitas:15,gedung:'GRJT',lantai:3,waitingTime:18 },
  { id:'P7',nama:'Jantung & Pembuluh Darah',dokter:'dr. Bambang (Residen)',dokterUtama:'dr. Indra, Sp.JP',jadwal:'Sen-Jum 09:00-14:00',pasienHariIni:9,antrian:2,status:'Buka',kapasitas:18,gedung:'GRJT',lantai:5,waitingTime:27 },
  { id:'P8',nama:'THT-KL',dokter:'dr. Bayu, Sp.THT-KL',dokterUtama:'dr. Bayu, Sp.THT-KL',jadwal:'Sen-Jum 08:00-13:00',pasienHariIni:3,antrian:1,status:'Istirahat',kapasitas:15,gedung:'Gedung Lama',lantai:2,waitingTime:0 },
];

export interface RujukanBPJS {
  noRujukan: string; faskesPerujuk: string; diagnosis: string;
  tglMulai: string; tglAkhir: string; status: 'Aktif'|'Kadaluarsa'|'Terpakai';
}
export const MOCK_RUJUKAN: RujukanBPJS[] = [
  { noRujukan:'0123R00106260001',faskesPerujuk:'Puskesmas Pancoran',diagnosis:'DM Tipe 2',tglMulai:'20-06-2026',tglAkhir:'27-06-2026',status:'Aktif' },
  { noRujukan:'0123R00106260002',faskesPerujuk:'Klinik Sehat Sentosa',diagnosis:'Hipertensi',tglMulai:'19-06-2026',tglAkhir:'26-06-2026',status:'Terpakai' },
  { noRujukan:'0123R00106260003',faskesPerujuk:'Puskesmas Tebet',diagnosis:'Dispepsia',tglMulai:'15-06-2026',tglAkhir:'22-06-2026',status:'Kadaluarsa' },
  { noRujukan:'0123R00106260004',faskesPerujuk:'Puskesmas Mampang',diagnosis:'Vertigo',tglMulai:'21-06-2026',tglAkhir:'28-06-2026',status:'Aktif' },
];

export interface SlotDokter {
  poli: string; dokter: string; jamMulai: string; jamSelesai: string;
  slotTersedia: number; slotTerisi: number;
}
export const MOCK_SLOT_DOKTER: SlotDokter[] = [
  { poli:'Penyakit Dalam',dokter:'dr. Andi, Sp.PD',jamMulai:'08:00',jamSelesai:'14:00',slotTersedia:30,slotTerisi:12 },
  { poli:'Kandungan',dokter:'dr. Sari, Sp.OG',jamMulai:'08:00',jamSelesai:'13:00',slotTersedia:20,slotTerisi:8 },
  { poli:'Bedah',dokter:'dr. Fajar, Sp.B',jamMulai:'09:00',jamSelesai:'15:00',slotTersedia:15,slotTerisi:5 },
  { poli:'Anak',dokter:'dr. Lina, Sp.A',jamMulai:'08:00',jamSelesai:'14:00',slotTersedia:25,slotTerisi:15 },
  { poli:'Saraf',dokter:'dr. Yoga, Sp.S',jamMulai:'10:00',jamSelesai:'16:00',slotTersedia:15,slotTerisi:4 },
  { poli:'Jantung',dokter:'dr. Indra, Sp.JP',jamMulai:'09:00',jamSelesai:'14:00',slotTersedia:18,slotTerisi:9 },
];

export interface SEPData {
  noSEP: string; nama: string; noRM: string; poli: string; dokter: string;
  tglTerbit: string; status: 'Aktif'|'Selesai'|'Dibatalkan';
}
export const MOCK_SEP: SEPData[] = [
  { noSEP:'0123R00106260001',nama:'Slamet Riyadi',noRM:'01-23-45-01',poli:'Penyakit Dalam',dokter:'dr. Andi, Sp.PD',tglTerbit:'21-06-2026 07:15',status:'Aktif' },
  { noSEP:'0123R00106260002',nama:'Fitriani Lestari',noRM:'01-23-45-08',poli:'Penyakit Dalam',dokter:'dr. Andi, Sp.PD',tglTerbit:'21-06-2026 08:10',status:'Aktif' },
  { noSEP:'0123R00106260003',nama:'Ratna Dewi',noRM:'01-23-45-02',poli:'Kandungan',dokter:'dr. Sari, Sp.OG',tglTerbit:'21-06-2026 07:22',status:'Aktif' },
  { noSEP:'0123R00106260004',nama:'Dewi Sartika',noRM:'01-23-45-06',poli:'Saraf',dokter:'dr. Yoga, Sp.S',tglTerbit:'21-06-2026 07:50',status:'Aktif' },
];

export interface SISRUTEAmbulans {
  id: string; nama: string; asalRS: string; diagnosisAwal: string;
  eta: string; jarak: string; status: 'Dalam Perjalanan'|'Tiba'|'Batal';
  progress: number;
}
export const MOCK_SISRUTE: SISRUTEAmbulans[] = [
  { id:'S1',nama:'Pasien An. Budiman (Mr. X)',asalRS:'RS Daerah Ciawi',diagnosisAwal:'Cedera Kepala Berat + Kecelakaan Lalin',eta:'12:05',jarak:'18 km',status:'Dalam Perjalanan',progress:65 },
  { id:'S2',nama:'Ny. Sumarni',asalRS:'Puskesmas Cimanggis',diagnosisAwal:'Post Partum Perdarahan',eta:'12:25',jarak:'12 km',status:'Dalam Perjalanan',progress:40 },
];

export interface IGDRegistrasi {
  id: string; noRM: string; nama: string; identitas: 'Lengkap'|'Anonim'|'Sebagian';
  penjamin: string; diisiOleh: 'Medis'|'Keluarga'|'Admin';
  waktuMasuk: string; triase: string; statusSEP: 'Belum'|'Sudah'|'Menyusul';
}
export const MOCK_IGD_REG: IGDRegistrasi[] = [
  { id:'IG1',noRM:'IGD-001',nama:'Mr. X (Trauma)',identitas:'Anonim',penjamin:'-',diisiOleh:'Medis',waktuMasuk:'07:45',triase:'Merah',statusSEP:'Menyusul' },
  { id:'IG2',noRM:'01-23-45-11',nama:'Nurhayati',identitas:'Lengkap',penjamin:'BPJS',diisiOleh:'Keluarga',waktuMasuk:'08:15',triase:'Kuning',statusSEP:'Belum' },
  { id:'IG3',noRM:'01-23-45-12',nama:'Rudi Hartono',identitas:'Lengkap',penjamin:'Umum',diisiOleh:'Admin',waktuMasuk:'08:30',triase:'Hijau',statusSEP:'Sudah' },
  { id:'IG4',noRM:'IGD-002',nama:'Tn. X (Anonim Syok)',identitas:'Anonim',penjamin:'-',diisiOleh:'Medis',waktuMasuk:'09:00',triase:'Merah',statusSEP:'Menyusul' },
  { id:'IG5',noRM:'01-23-45-13',nama:'Agus Salim',identitas:'Lengkap',penjamin:'Asuransi',diisiOleh:'Admin',waktuMasuk:'09:20',triase:'Kuning',statusSEP:'Sudah' },
  { id:'IG6',noRM:'01-23-45-14',nama:'Putri Ayu',identitas:'Sebagian',penjamin:'BPJS',diisiOleh:'Keluarga',waktuMasuk:'09:45',triase:'Hijau',statusSEP:'Belum' },
];

export interface IGDPasien {
  id: string; nama: string; triase: 'Merah'|'Kuning'|'Hijau'; diagnosis: string;
  waktuMasuk: string; dokter: string; status: 'Dalam Penanganan'|'Observasi'|'Rawat Inap'|'Pulang';
  tt: string; usia: string;
}
export const MOCK_IGD: IGDPasien[] = [
  { id:'I1',nama:'Suparman',triase:'Merah',diagnosis:'Kecelakaan Lalu Lintas — Fraktur Femur + Perdarahan',waktuMasuk:'07:45',dokter:'dr. Hendra, Sp.B',status:'Dalam Penanganan',tt:'TT-1',usia:'45 th' },
  { id:'I2',nama:'Nurhayati',triase:'Kuning',diagnosis:'Demam Tinggi Kejang',waktuMasuk:'08:15',dokter:'dr. Lina, Sp.A',status:'Observasi',tt:'TT-3',usia:'3 th' },
  { id:'I3',nama:'Rudi Hartono',triase:'Hijau',diagnosis:'Luka Bakar Derajat II 5%',waktuMasuk:'08:30',dokter:'dr. Fajar, Sp.B',status:'Dalam Penanganan',tt:'TT-5',usia:'28 th' },
  { id:'I4',nama:'Sri Wahyuni',triase:'Merah',diagnosis:'Sindrom Koroner Akut (STEMI)',waktuMasuk:'09:00',dokter:'dr. Indra, Sp.JP',status:'Rawat Inap',tt:'TT-2',usia:'62 th' },
  { id:'I5',nama:'Agus Salim',triase:'Kuning',diagnosis:'Dispepsia Akut + Hipertensi',waktuMasuk:'09:20',dokter:'dr. Andi, Sp.PD',status:'Dalam Penanganan',tt:'TT-4',usia:'50 th' },
  { id:'I6',nama:'Putri Ayu',triase:'Hijau',diagnosis:'Vulnus Laceratum Regio Antebrachii',waktuMasuk:'09:45',dokter:'dr. Fajar, Sp.B',status:'Pulang',tt:'TT-6',usia:'22 th' },
];

export interface BangsalRanap {
  id: string; bangsal: string; kelas: string; kapasitas: number; terisi: number;
  pasien: { nama: string; noRM: string; diagnosis: string; dokter: string; lamaRawat: string; }[];
}
export const MOCK_RANAP: BangsalRanap[] = [
  { id:'B1',bangsal:'Flamboyan A',kelas:'I',kapasitas:8,terisi:6,pasien:[
    { nama:'Harianto',noRM:'01-22-88-01',diagnosis:'Diabetes Mellitus + Nefropati',dokter:'dr. Andi, Sp.PD',lamaRawat:'5 hr' },
    { nama:'Rose Mina',noRM:'01-22-88-02',diagnosis:'Hipertensi Esensial',dokter:'dr. Andi, Sp.PD',lamaRawat:'3 hr' },
  ]},
  { id:'B2',bangsal:'Flamboyan B',kelas:'II',kapasitas:12,terisi:10,pasien:[
    { nama:'Kartini',noRM:'01-22-89-01',diagnosis:'Post SC + PEB',dokter:'dr. Sari, Sp.OG',lamaRawat:'4 hr' },
    { nama:'Yuliana',noRM:'01-22-89-02',diagnosis:'Kista Ovarium',dokter:'dr. Sari, Sp.OG',lamaRawat:'2 hr' },
  ]},
  { id:'B3',bangsal:'Kenanga A',kelas:'III',kapasitas:16,terisi:14,pasien:[
    { nama:'Sukirman',noRM:'01-22-90-01',diagnosis:'Tipes + Dehidrasi',dokter:'dr. Lina, Sp.A',lamaRawat:'3 hr' },
    { nama:'Wati',noRM:'01-22-90-02',diagnosis:'DBD',dokter:'dr. Lina, Sp.A',lamaRawat:'5 hr' },
  ]},
  { id:'B4',bangsal:'ICU',kelas:'ICU',kapasitas:6,terisi:5,pasien:[
    { nama:'Slamet H.',noRM:'01-22-91-01',diagnosis:'Post CABG + VAP',dokter:'dr. Indra, Sp.JP',lamaRawat:'7 hr' },
    { nama:'Anita Dewi',noRM:'01-22-91-02',diagnosis:'Sepsis + MOF',dokter:'dr. Hendra, Sp.B',lamaRawat:'10 hr' },
  ]},
  { id:'B5',bangsal:'Perinatologi',kelas:'NICU',kapasitas:8,terisi:6,pasien:[
    { nama:'Bayi Ny. Sari',noRM:'01-22-92-01',diagnosis:'Prematur 32 mg + RDS',dokter:'dr. Lina, Sp.A',lamaRawat:'14 hr' },
  ]},
];

export interface Operasi {
  id: string; ok: string; pasien: string; tindakan: string; dokterBedah: string;
  dokterAnastesi: string; waktuMulai: string; estimasi: string;
  status: 'Terjadwal'|'Persiapan'|'Berlangsung'|'Selesai'|'Batal'; prioritas: 'Elektif'|'Cito';
}
export const MOCK_OPERASI: Operasi[] = [
  { id:'O1',ok:'OK 1',pasien:'Hendra Gunawan',tindakan:'Kolesistektomi Laparoskopi',dokterBedah:'dr. Fajar, Sp.B',dokterAnastesi:'dr. Aditya, Sp.An',waktuMulai:'08:00',estimasi:'2 jam',status:'Berlangsung',prioritas:'Elektif' },
  { id:'O2',ok:'OK 1',pasien:'Dewi Sartika',tindakan:'Herniorafi Inguinal Lateral',dokterBedah:'dr. Fajar, Sp.B',dokterAnastesi:'dr. Aditya, Sp.An',waktuMulai:'10:30',estimasi:'1.5 jam',status:'Persiapan',prioritas:'Elektif' },
  { id:'O3',ok:'OK 2',pasien:'Ratna Dewi',tindakan:'SC Emergensi — Gawat Janin',dokterBedah:'dr. Sari, Sp.OG',dokterAnastesi:'dr. Bayu, Sp.An',waktuMulai:'07:30',estimasi:'1.5 jam',status:'Selesai',prioritas:'Cito' },
  { id:'O4',ok:'OK 2',pasien:'Mega Wati',tindakan:'Miomektomi',dokterBedah:'dr. Sari, Sp.OG',dokterAnastesi:'dr. Bayu, Sp.An',waktuMulai:'11:30',estimasi:'3 jam',status:'Terjadwal',prioritas:'Elektif' },
  { id:'O5',ok:'OK 3',pasien:'Bambang S.',tindakan:'ORIF Fraktur Femur',dokterBedah:'dr. Hendra, Sp.B',dokterAnastesi:'dr. Aditya, Sp.An',waktuMulai:'09:00',estimasi:'2.5 jam',status:'Berlangsung',prioritas:'Cito' },
  { id:'O6',ok:'OK 3',pasien:'Slamet Riyadi',tindakan:'Amputasi Transfemoral',dokterBedah:'dr. Hendra, Sp.B',dokterAnastesi:'dr. Bayu, Sp.An',waktuMulai:'13:00',estimasi:'3 jam',status:'Terjadwal',prioritas:'Elektif' },
];

export interface RekamMedis {
  id: string; noRM: string; nama: string; diagnosa: string; icd10: string;
  dokter: string; tanggal: string; jenis: 'Rawat Jalan'|'Rawat Inap'|'IGD';
}
export const MOCK_REKAM_MEDIS: RekamMedis[] = [
  { id:'RM1',noRM:'01-23-45-01',nama:'Slamet Riyadi',diagnosa:'Diabetes Mellitus Tipe 2',icd10:'E11.9',dokter:'dr. Andi, Sp.PD',tanggal:'21-06-2026',jenis:'Rawat Jalan' },
  { id:'RM2',noRM:'01-23-45-02',nama:'Ratna Dewi',diagnosa:'Kehamilan Normal',icd10:'O80.0',dokter:'dr. Sari, Sp.OG',tanggal:'21-06-2026',jenis:'Rawat Jalan' },
  { id:'RM3',noRM:'01-23-45-06',nama:'Dewi Sartika',diagnosa:'Cephalgia',icd10:'R51',dokter:'dr. Yoga, Sp.S',tanggal:'20-06-2026',jenis:'Rawat Jalan' },
  { id:'RM4',noRM:'01-22-88-01',nama:'Harianto',diagnosa:'Diabetes Mellitus + Nefropati',icd10:'E11.2',dokter:'dr. Andi, Sp.PD',tanggal:'16-06-2026',jenis:'Rawat Inap' },
  { id:'RM5',noRM:'01-22-91-01',nama:'Slamet H.',diagnosa:'Penyakit Jantung Koroner',icd10:'I25.1',dokter:'dr. Indra, Sp.JP',tanggal:'14-06-2026',jenis:'Rawat Inap' },
  { id:'RM6',noRM:'01-23-45-01',nama:'Slamet Riyadi',diagnosa:'Hipertensi',icd10:'I10',dokter:'dr. Andi, Sp.PD',tanggal:'15-06-2026',jenis:'Rawat Jalan' },
  { id:'RM7',noRM:'01-23-45-03',nama:'Hendra Gunawan',diagnosa:'Kolesistitis Akut',icd10:'K81.0',dokter:'dr. Fajar, Sp.B',tanggal:'21-06-2026',jenis:'IGD' },
  { id:'RM8',noRM:'01-22-90-02',nama:'Wati',diagnosa:'DBD',icd10:'A90',dokter:'dr. Lina, Sp.A',tanggal:'16-06-2026',jenis:'Rawat Inap' },
  { id:'RM9',noRM:'01-23-45-09',nama:'Eko Prasetyo',diagnosa:'Otitis Media Akut',icd10:'H66.9',dokter:'dr. Bayu, Sp.THT-KL',tanggal:'21-06-2026',jenis:'Rawat Jalan' },
  { id:'RM10',noRM:'01-23-45-07',nama:'Bambang Suprayitno',diagnosa:'Angina Pektoris Stabil',icd10:'I20.8',dokter:'dr. Indra, Sp.JP',tanggal:'21-06-2026',jenis:'Rawat Jalan' },
];

export interface LabOrder {
  id: string; noLab: string; pasien: string; jenis: string; pemeriksaan: string;
  dokter: string; tglOrder: string; status: 'Antrian'|'Ambil Sampel'|'Proses'|'Validasi'|'Selesai'; prioritas: 'Biasa'|'CITO';
}
export const MOCK_LAB_ORDER: LabOrder[] = [
  { id:'L1',noLab:'LAB-001',pasien:'Citra Dewi',jenis:'Darah',pemeriksaan:'AGD + Elektrolit',dokter:'dr. Andi, Sp.PD',tglOrder:'21-06-2026',status:'Proses',prioritas:'CITO' },
  { id:'L2',noLab:'LAB-002',pasien:'Ani Wijayanti',jenis:'Darah',pemeriksaan:'Hematologi Lengkap',dokter:'dr. Lina, Sp.A',tglOrder:'21-06-2026',status:'Proses',prioritas:'CITO' },
  { id:'L3',noLab:'LAB-003',pasien:'Fitri Handayani',jenis:'Urine',pemeriksaan:'Urinalisis + Kultur',dokter:'dr. Yoga, Sp.S',tglOrder:'21-06-2026',status:'Antrian',prioritas:'Biasa' },
  { id:'L4',noLab:'LAB-004',pasien:'Budi Santoso',jenis:'Serum',pemeriksaan:'Troponin I + CK-MB',dokter:'dr. Indra, Sp.JP',tglOrder:'21-06-2026',status:'Validasi',prioritas:'CITO' },
  { id:'L5',noLab:'LAB-005',pasien:'Dian Prasetyo',jenis:'Darah',pemeriksaan:'HbA1c + GDS + Lipid',dokter:'dr. Andi, Sp.PD',tglOrder:'21-06-2026',status:'Selesai',prioritas:'Biasa' },
  { id:'L6',noLab:'LAB-006',pasien:'Hendra Gunawan',jenis:'Darah',pemeriksaan:'Crossmatch + Darah Rutin',dokter:'dr. Fajar, Sp.B',tglOrder:'21-06-2026',status:'Ambil Sampel',prioritas:'CITO' },
  { id:'L7',noLab:'LAB-007',pasien:'Suparman',jenis:'Darah',pemeriksaan:'Gas Darah + Elektrolit + Laktat',dokter:'dr. Hendra, Sp.B',tglOrder:'21-06-2026',status:'Proses',prioritas:'CITO' },
];

export interface RadOrder {
  id: string; pasien: string; modalitas: string; pemeriksaan: string; dokter: string;
  tglOrder: string; status: 'Antrian'|'Proses'|'Selesai'; prioritas: 'Biasa'|'CITO';
}
export const MOCK_RAD_ORDER: RadOrder[] = [
  { id:'R1',pasien:'Ani Wijayanti',modalitas:'Ekokardiografi',pemeriksaan:'Echo 2D + Doppler',dokter:'dr. Indra, Sp.JP',tglOrder:'21-06-2026',status:'Selesai',prioritas:'CITO' },
  { id:'R2',pasien:'Bambang Suprayitno',modalitas:'CT Scan',pemeriksaan:'CT Scan Kepala Non Kontras',dokter:'dr. Yoga, Sp.S',tglOrder:'21-06-2026',status:'Proses',prioritas:'CITO' },
  { id:'R3',pasien:'Slamet Riyadi',modalitas:'MRI',pemeriksaan:'MRI Lumbal',dokter:'dr. Yoga, Sp.S',tglOrder:'21-06-2026',status:'Antrian',prioritas:'Biasa' },
  { id:'R4',pasien:'Suparman',modalitas:'X-Ray',pemeriksaan:'X-Ray Femur + Pelvis',dokter:'dr. Hendra, Sp.B',tglOrder:'21-06-2026',status:'Proses',prioritas:'CITO' },
  { id:'R5',pasien:'Citra Dewi',modalitas:'USG',pemeriksaan:'USG Abdomen Atas',dokter:'dr. Andi, Sp.PD',tglOrder:'21-06-2026',status:'Antrian',prioritas:'Biasa' },
  { id:'R6',pasien:'Harianto',modalitas:'X-Ray',pemeriksaan:'X-Ray Thorax PA',dokter:'dr. Andi, Sp.PD',tglOrder:'21-06-2026',status:'Antrian',prioritas:'Biasa' },
];

export interface ResepFarmasi {
  id: string; noResep: string; pasien: string; obat: string; jumlah: number;
  dokter: string; status: 'Menunggu'|'Proses'|'Siap'|'Diambil'; eFornas: boolean; tgl: string;
}
export const MOCK_RESEP: ResepFarmasi[] = [
  { id:'F1',noResep:'RSC-001',pasien:'Budi Santoso',obat:'Metformin HCl 500mg',jumlah:30,dokter:'dr. Andi, Sp.PD',status:'Siap',eFornas:false,tgl:'21-06-2026' },
  { id:'F2',noResep:'RSC-002',pasien:'Citra Dewi',obat:'Insulin Aspart FlexPen',jumlah:5,dokter:'dr. Andi, Sp.PD',status:'Proses',eFornas:true,tgl:'21-06-2026' },
  { id:'F3',noResep:'RSC-003',pasien:'Dewi Sartika',obat:'Digoxin Tab 0.25mg',jumlah:10,dokter:'dr. Yoga, Sp.S',status:'Menunggu',eFornas:false,tgl:'21-06-2026' },
  { id:'F4',noResep:'RSC-004',pasien:'Fitri Handayani',obat:'Salbutamol Nebulizer 0.5%',jumlah:3,dokter:'dr. Lina, Sp.A',status:'Diambil',eFornas:false,tgl:'21-06-2026' },
  { id:'F5',noResep:'RSC-005',pasien:'Gunawan Hidayat',obat:'Amlodipine Tab 10mg',jumlah:30,dokter:'dr. Indra, Sp.JP',status:'Proses',eFornas:false,tgl:'21-06-2026' },
  { id:'F6',noResep:'RSC-006',pasien:'Hendra Gunawan',obat:'Seftriakson Inj 1gr',jumlah:2,dokter:'dr. Fajar, Sp.B',status:'Siap',eFornas:true,tgl:'21-06-2026' },
  { id:'F7',noResep:'RSC-007',pasien:'Suparman',obat:'Ketorolac Inj 30mg',jumlah:3,dokter:'dr. Hendra, Sp.B',status:'Menunggu',eFornas:false,tgl:'21-06-2026' },
  { id:'F8',noResep:'RSC-008',pasien:'Ratna Dewi',obat:'Asam Folat Tab 400mcg',jumlah:30,dokter:'dr. Sari, Sp.OG',status:'Siap',eFornas:false,tgl:'21-06-2026' },
];

export interface BillingItem {
  id: string; noInvoice: string; pasien: string; jenis: string;
  total: number; penjamin: string; status: string; tgl: string;
}
export const MOCK_BILLING: BillingItem[] = [
  { id:'B1',noInvoice:'INV-240621-001',pasien:'Slamet Riyadi',jenis:'Rawat Jalan',total:450000,penjamin:'BPJS',status:'Lunas',tgl:'21-06-2026' },
  { id:'B2',noInvoice:'INV-240621-002',pasien:'Ratna Dewi',jenis:'Rawat Jalan',total:350000,penjamin:'BPJS',status:'Lunas',tgl:'21-06-2026' },
  { id:'B3',noInvoice:'INV-240621-003',pasien:'Hendra Gunawan',jenis:'Rawat Jalan',total:1200000,penjamin:'Asuransi',status:'Belum Bayar',tgl:'21-06-2026' },
  { id:'B4',noInvoice:'INV-240621-004',pasien:'Bambang Suprayitno',jenis:'IGD',total:2500000,penjamin:'BPJS',status:'Sebagian',tgl:'21-06-2026' },
  { id:'B5',noInvoice:'INV-240621-005',pasien:'Eko Prasetyo',jenis:'Rawat Jalan',total:180000,penjamin:'Umum',status:'Lunas',tgl:'21-06-2026' },
  { id:'B6',noInvoice:'INV-240621-006',pasien:'Harianto',jenis:'Rawat Inap',total:8500000,penjamin:'BPJS',status:'Belum Bayar',tgl:'21-06-2026' },
  { id:'B7',noInvoice:'INV-240621-007',pasien:'Suparman',jenis:'IGD',total:3000000,penjamin:'BPJS',status:'Belum Bayar',tgl:'21-06-2026' },
  { id:'B8',noInvoice:'INV-240621-008',pasien:'Dewi Sartika',jenis:'Farmasi',total:285000,penjamin:'BPJS',status:'Lunas',tgl:'21-06-2026' },
];

export interface BPJSClaim {
  id: string; noSEP: string; pasien: string; diagnosa: string; icd10: string;
  tglMasuk: string; tglKeluar: string; tarif: number; status: string; catatan: string;
}
export const MOCK_BPJS_CLAIM: BPJSClaim[] = [
  { id:'C1',noSEP:'0123R00106260001',pasien:'Slamet Riyadi',diagnosa:'DM Tipe 2',icd10:'E11.9',tglMasuk:'21-06-2026',tglKeluar:'21-06-2026',tarif:1450000,status:'Verifikasi',catatan:'Lengkapi resume medis' },
  { id:'C2',noSEP:'0123R00106260002',pasien:'Fitriani Lestari',diagnosa:'Hipertensi',icd10:'I10',tglMasuk:'21-06-2026',tglKeluar:'21-06-2026',tarif:1200000,status:'Klaim',catatan:'' },
  { id:'C3',noSEP:'0123R00106260003',pasien:'Harianto',diagnosa:'DM + Nefropati',icd10:'E11.2',tglMasuk:'16-06-2026',tglKeluar:'21-06-2026',tarif:12500000,status:'Disetujui',catatan:'Klaim INA-CBG 2026' },
  { id:'C4',noSEP:'0123R00106260004',pasien:'Sukirman',diagnosa:'Tipes',icd10:'A01.0',tglMasuk:'18-06-2026',tglKeluar:'21-06-2026',tarif:4200000,status:'Disetujui',catatan:'' },
  { id:'C5',noSEP:'0123R00106260005',pasien:'Wati',diagnosa:'DBD',icd10:'A90',tglMasuk:'16-06-2026',tglKeluar:'22-06-2026',tarif:5600000,status:'Klaim',catatan:'Laboratorium perlu dilengkapi' },
  { id:'C6',noSEP:'0123R00106260006',pasien:'Sri Wahyuni',diagnosa:'STEMI',icd10:'I21.0',tglMasuk:'21-06-2026',tglKeluar:'21-06-2026',tarif:8500000,status:'Verifikasi',catatan:'Verifikasi SEP dan finger' },
  { id:'C7',noSEP:'0123R00106260007',pasien:'Mega Wati',diagnosa:'Mioma Uteri',icd10:'D25.9',tglMasuk:'20-06-2026',tglKeluar:'21-06-2026',tarif:7800000,status:'Ditolak',catatan:'Kode ICD tidak sesuai — revisi' },
  { id:'C8',noSEP:'0123R00106260008',pasien:'Slamet H.',diagnosa:'PJK + CABG',icd10:'I25.1',tglMasuk:'14-06-2026',tglKeluar:'21-06-2026',tarif:45000000,status:'Disetujui',catatan:'Klaim INA-CBG lengkap' },
];

export interface SatuSehatSync {
  resource: string; total: number; tersinkron: number; gagal: number;
  lastSync: string; status: 'Sync'|'Pending'|'Error';
}
export const MOCK_SATUSEHAT: SatuSehatSync[] = [
  { resource:'Encounter',total:142,tersinkron:138,gagal:4,lastSync:'10:32',status:'Sync' },
  { resource:'Condition',total:156,tersinkron:150,gagal:6,lastSync:'10:30',status:'Sync' },
  { resource:'Observation',total:312,tersinkron:298,gagal:14,lastSync:'10:28',status:'Sync' },
  { resource:'Procedure',total:67,tersinkron:65,gagal:2,lastSync:'10:25',status:'Sync' },
  { resource:'Medication',total:89,tersinkron:82,gagal:7,lastSync:'10:20',status:'Pending' },
  { resource:'Patient',total:89,tersinkron:89,gagal:0,lastSync:'10:35',status:'Sync' },
];

export interface LaporanItem {
  id: string; nama: string; kategori: string; tglGenerate: string; status: string;
}
export const MOCK_LAPORAN: LaporanItem[] = [
  { id:'L1',nama:'Laporan Harian RS (SIRS)',kategori:'SIRS',tglGenerate:'21-06-2026',status:'Tersedia' },
  { id:'L2',nama:'Rekap BPJS Harian',kategori:'BPJS',tglGenerate:'21-06-2026',status:'Tersedia' },
  { id:'L3',nama:'Laporan Mutu Klinis Bulanan',kategori:'Mutu',tglGenerate:'20-06-2026',status:'Tersedia' },
  { id:'L4',nama:'Performa Keuangan D+21',kategori:'Keuangan',tglGenerate:'21-06-2026',status:'Generating' },
  { id:'L5',nama:'Indikator Mutu IGD',kategori:'Mutu',tglGenerate:'20-06-2026',status:'Tersedia' },
  { id:'L6',nama:'Rekap Klaim INA-CBG Juni 2026',kategori:'BPJS',tglGenerate:'21-06-2026',status:'Error' },
  { id:'L7',nama:'BOR Harian + LOS + TOI',kategori:'Operasional',tglGenerate:'21-06-2026',status:'Tersedia' },
  { id:'L8',nama:'Laporan 10 Besar Penyakit',kategori:'Operasional',tglGenerate:'20-06-2026',status:'Tersedia' },
  { id:'L9',nama:'Dashboard Kepatuhan Mutu PPRA',kategori:'Mutu',tglGenerate:'19-06-2026',status:'Tersedia' },
  { id:'L10',nama:'Proyeksi Arus Kas Bulanan',kategori:'Keuangan',tglGenerate:'20-06-2026',status:'Tersedia' },
];

export interface MasterItem {
  id: string; kategori: string; kode: string; nama: string; status: string;
}
export const MOCK_MASTER: MasterItem[] = [
  { id:'M1',kategori:'ICD-10',kode:'E11.9',nama:'Diabetes Mellitus Tipe 2 tanpa komplikasi',status:'Aktif' },
  { id:'M2',kategori:'ICD-10',kode:'I10',nama:'Hipertensi Esensial (Primer)',status:'Aktif' },
  { id:'M3',kategori:'ICD-10',kode:'A90',nama:'Demam Berdarah Dengue',status:'Aktif' },
  { id:'M4',kategori:'ICD-10',kode:'I21.0',nama:'STEMI anterior',status:'Aktif' },
  { id:'M5',kategori:'ICD-9',kode:'47.01',nama:'Laparoscopic cholecystectomy',status:'Aktif' },
  { id:'M6',kategori:'ICD-9',kode:'47.09',nama:'Other cholecystectomy',status:'Aktif' },
  { id:'M7',kategori:'Obat',kode:'OBT-001',nama:'Metformin HCl 500mg Tab',status:'Aktif' },
  { id:'M8',kategori:'Obat',kode:'OBT-002',nama:'Insulin Aspart FlexPen 100 IU/mL',status:'Aktif' },
  { id:'M9',kategori:'Tarif',kode:'TRF-001',nama:'Konsultasi Sp.PD (Kelas I)',status:'Aktif' },
  { id:'M10',kategori:'Tarif',kode:'TRF-002',nama:'Konsultasi Sp.OG (Kelas I)',status:'Aktif' },
  { id:'M11',kategori:'ICD-10',kode:'R51',nama:'Cephalgia (Sakit Kepala)',status:'Aktif' },
  { id:'M12',kategori:'ICD-10',kode:'K81.0',nama:'Cholecystitis akut',status:'Nonaktif' },
  { id:'M13',kategori:'Obat',kode:'OBT-003',nama:'Seftriakson Inj 1gr',status:'Aktif' },
  { id:'M14',kategori:'Tarif',kode:'TRF-003',nama:'Tindakan Lap Cholecystectomy',status:'Aktif' },
];

export interface PengaturanItem {
  grup: string; deskripsi: string; items: { label: string; value: string; tipe: string }[];
}
export const MOCK_PENGATURAN: PengaturanItem[] = [
  { grup:'Identitas RS',deskripsi:'Profil dan identitas rumah sakit',items:[
    { label:'Nama RS',value:'RS AOne Pendidikan',tipe:'text' },
    { label:'Tipe RS',value:'A — Pendidikan',tipe:'select' },
    { label:'Alamat',value:'Jl. Kesehatan No. 1, Jakarta',tipe:'text' },
    { label:'Telepon',value:'(021) 1234-5678',tipe:'text' },
    { label:'Email',value:'admin@aone-rs.sch.id',tipe:'text' },
  ]},
  { grup:'BPJS Kesehatan',deskripsi:'Konfigurasi koneksi BPJS',items:[
    { label:'Konsumen ID',value:'*****eQ1p',tipe:'text' },
    { label:'Secret Key',value:'********',tipe:'text' },
    { label:'User Key',value:'********',tipe:'text' },
    { label:'Mode Koneksi',value:'Production',tipe:'select' },
    { label:'Auto Fingerprint',value:'Ya',tipe:'toggle' },
  ]},
  { grup:'SatuSehat Kemenkes',deskripsi:'Konfigurasi FHIR R4 integration',items:[
    { label:'Organization ID',value:'10000001',tipe:'text' },
    { label:'Client ID',value:'PTfLCDyGTEv2Ra6OqBZTkdMJlxQfnGrToPv9fCGChXBCK5DQ',tipe:'text' },
    { label:'Client Secret',value:'Uyx2xZXeaG5M3CyedlkcQI63w1M2IF18hNLjIGMFW4s54mo5TOmv6Q3Xy5hv9f3L',tipe:'text' },
    { label:'Environment',value:'Sandbox',tipe:'select' },
    { label:'Auto Sync Interval',value:'15 menit',tipe:'select' },
  ]},
  { grup:'Umum',deskripsi:'Pengaturan tambahan',items:[
    { label:'Bahasa',value:'Bahasa Indonesia',tipe:'select' },
    { label:'Format Tanggal',value:'DD-MM-YYYY',tipe:'select' },
    { label:'Auto Backup',value:'Ya — Setiap 24 jam',tipe:'toggle' },
    { label:'Batch Klaim Otomatis',value:'Tidak',tipe:'toggle' },
  ]},
];

const CACHE_PREFIX = 'aone_cache_';
export const db = {
  async query<T>(key: string, fetcher: () => T[]): Promise<T[]> {
    try {
      const cached = localStorage.getItem(CACHE_PREFIX + key);
      if (cached) { const data = JSON.parse(cached); if (Array.isArray(data)) return data as T[]; }
    } catch {}
    const fresh = fetcher();
    try { localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(fresh)); } catch {}
    return fresh;
  },
  async mutate<T>(key: string, updater: (prev: T[]) => T[]): Promise<T[]> {
    const raw = localStorage.getItem(CACHE_PREFIX + key);
    const prev: T[] = raw ? JSON.parse(raw) : [];
    const next = updater(prev);
    localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(next));
    return next;
  },
  async invalidate(key: string): Promise<void> { localStorage.removeItem(CACHE_PREFIX + key); },
  async clearAll(): Promise<void> {
    Object.keys(localStorage).filter(k => k.startsWith(CACHE_PREFIX)).forEach(k => localStorage.removeItem(k));
  },
};

export function fmtRupiah(n: number): string {
  return 'Rp ' + n.toLocaleString('id-ID');
}
