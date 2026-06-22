import { toCamelCase } from './dataMapper';

export function mapRegistration(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, noRM: p.noRm || r.noRm, nama: p.nama || r.nama, tglLahir: p.tglLahir || r.tglLahir, jk: p.jenisKelamin || r.jk, jenis: r.jenisPasien, waktuDaftar: r.jamDaftar };
}
export function mapRegistrations(list: any[]): any[] { return list.map(mapRegistration); }

export function mapQueue(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, nama: p.nama || r.namaPasien || r.nama, noAntrian: r.noAntrian || '' };
}
export function mapQueues(list: any[]): any[] { return list.map(mapQueue); }

export function mapEmergencyCase(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, nama: p.nama || r.nama, usia: p.usia || r.usia };
}
export function mapEmergencyCases(list: any[]): any[] { return list.map(mapEmergencyCase); }

export function mapInpatientStay(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, nama: p.nama || r.nama, noRM: p.noRm || r.noRm, diagnosis: r.diagnosis, dokter: r.dokter, lamaRawat: r.lamaRawat };
}
export function mapInpatientStays(list: any[]): any[] { return list.map(mapInpatientStay); }

export function mapSurgery(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, pasien: p.nama || r.pasien, dokterBedah: r.dokterBedah, dokterAnastesi: r.dokterAnastesi };
}
export function mapSurgeries(list: any[]): any[] { return list.map(mapSurgery); }

export function mapMedicalRecord(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, nama: p.nama || r.nama, noRM: p.noRm || r.noRm, icd10: r.icd10 };
}
export function mapMedicalRecords(list: any[]): any[] { return list.map(mapMedicalRecord); }

export function mapLabOrder(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, pasien: p.nama || r.pasien, noLab: r.noLab, tglOrder: r.tglOrder };
}
export function mapLabOrders(list: any[]): any[] { return list.map(mapLabOrder); }

export function mapRadOrder(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, pasien: p.nama || r.pasien, tglOrder: r.tglOrder };
}
export function mapRadOrders(list: any[]): any[] { return list.map(mapRadOrder); }

export function mapPrescription(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, pasien: p.nama || r.pasien, noResep: r.noResep, eFornas: r.eFornas, tgl: r.tgl };
}
export function mapPrescriptions(list: any[]): any[] { return list.map(mapPrescription); }

export function mapInvoice(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, pasien: p.nama || r.pasien, noInvoice: r.noInvoice, tgl: r.tgl };
}
export function mapInvoices(list: any[]): any[] { return list.map(mapInvoice); }

export function mapBPJSClaim(raw: any): any {
  const r = toCamelCase(raw);
  const p = r.patient || {};
  return { ...r, pasien: p.nama || r.pasien, noSEP: r.noSep, icd10: r.icd10, tglMasuk: r.tglMasuk, tglKeluar: r.tglKeluar };
}
export function mapBPJSClaims(list: any[]): any[] { return list.map(mapBPJSClaim); }

export function mapPolyclinic(raw: any): any {
  const r = toCamelCase(raw);
  return { ...r, dokterUtama: r.dokter, pasienHariIni: 0, antrian: 0, gedung: 'GRJT', lantai: 2, waitingTime: 0 };
}
export function mapPolyclinics(list: any[]): any[] { return list.map(mapPolyclinic); }

export function mapBangsalRanap(raw: any): any {
  const r = toCamelCase(raw);
  return { id: r.id, bangsal: r.bangsal, kelas: r.kelas, kapasitas: r.kapasitas, terisi: r.terisi, pasien: [] };
}
export function mapBangsalRanaps(list: any[]): any[] { return list.map(mapBangsalRanap); }
