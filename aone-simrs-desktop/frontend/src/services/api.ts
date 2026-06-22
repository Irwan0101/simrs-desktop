import { toCamelCase } from './dataMapper';
import * as m from './responseMapper';

declare global {
  interface Window { go?: { main?: { App?: Record<string, (...args: any[]) => Promise<any>> } } }
}

const call = async (method: string, ...args: any[]): Promise<any> => {
  try {
    if (window.go?.main?.App?.[method]) {
      return await window.go.main.App[method](...args);
    }
    throw new Error('Go backend not available');
  } catch (e) {
    throw e;
  }
};

export const api = {
  auth: {
    login: (username: string, password: string): Promise<any> => call('Login', username, password).then(toCamelCase),
  },
  dashboard: {
    kpis: (): Promise<any> => call('GetDashboardKPIs'),
    activities: (): Promise<any> => call('GetRecentActivities').then((res: any) => res.map(toCamelCase)),
  },
  registrasi: {
    list: (q = '', status = 'Semua'): Promise<any> => call('FindRegistrations', q, status).then((res: any) => m.mapRegistrations(res)),
    stats: (): Promise<any> => call('GetRegistrationStats'),
    create: (data: any): Promise<any> => call('CreateRegistration', data).then(toCamelCase),
    updateStatus: (id: number, status: string): Promise<any> => call('UpdateRegistrationStatus', id, status),
  },
  antrian: {
    list: (poli = 'Semua', q = ''): Promise<any> => call('FindQueues', poli, q).then((res: any) => m.mapQueues(res)),
    polis: (): Promise<string[]> => call('GetQueuePolis'),
    create: (nama: string, poli: string, dokter: string): Promise<any> => call('CreateQueueEntry', nama, poli, dokter).then(toCamelCase),
    updateStatus: (id: number, status: string): Promise<any> => call('UpdateQueueStatus', id, status),
  },
  poliklinik: {
    list: (q = ''): Promise<any> => call('FindPolyclinics', q).then((res: any) => m.mapPolyclinics(res)),
  },
  igd: {
    list: (triase = '', q = ''): Promise<any> => call('FindEmergencyCases', triase, q).then((res: any) => m.mapEmergencyCases(res)),
    create: (data: any): Promise<any> => call('CreateEmergencyCase', data).then(toCamelCase),
  },
  ranap: {
    beds: (): Promise<any> => call('FindInpatientBeds').then((res: any) => m.mapBangsalRanaps(res)),
    stays: (bedId = 0, q = ''): Promise<any> => call('FindInpatientStays', bedId, q).then((res: any) => m.mapInpatientStays(res)),
    admit: (bedId: number, patientName: string, diagnosis: string, doctor: string): Promise<any> => call('CreateInpatientStay', bedId, patientName, diagnosis, doctor).then(toCamelCase),
    discharge: (stayId: number): Promise<any> => call('DischargeInpatientStay', stayId),
    transfer: (stayId: number, toBedId: number): Promise<any> => call('TransferInpatientBed', stayId, toBedId),
  },
  operasi: {
    list: (status = 'Semua', q = ''): Promise<any> => call('FindSurgeries', status, q).then((res: any) => m.mapSurgeries(res)),
    updateStatus: (id: number, status: string): Promise<any> => call('UpdateSurgeryStatus', id, status),
  },
  emr: {
    list: (jenis = 'Semua', q = ''): Promise<any> => call('FindMedicalRecords', jenis, q).then((res: any) => m.mapMedicalRecords(res)),
  },
  lab: {
    list: (prioritas = 'Semua', q = ''): Promise<any> => call('FindLabOrders', prioritas, q).then((res: any) => m.mapLabOrders(res)),
    update: (id: number, hasil: string): Promise<any> => call('UpdateLabResult', id, hasil),
  },
  rad: {
    list: (prioritas = 'Semua', q = ''): Promise<any> => call('FindRadiologyOrders', prioritas, q).then((res: any) => m.mapRadOrders(res)),
    update: (id: number, hasil: string): Promise<any> => call('UpdateRadResult', id, hasil),
  },
  farmasi: {
    list: (status = 'Semua', q = ''): Promise<any> => call('FindPrescriptions', status, q).then((res: any) => m.mapPrescriptions(res)),
    stokKritis: (): Promise<any> => call('FindDrugStockKritis').then((res: any) => res.map(toCamelCase)),
    updateStatus: (id: number, status: string): Promise<any> => call('UpdatePrescriptionStatus', id, status),
  },
  billing: {
    list: (status = 'Semua', q = ''): Promise<any> => call('FindInvoices', status, q).then((res: any) => m.mapInvoices(res)),
    summary: (): Promise<any> => call('GetInvoiceSummary'),
    pay: (id: number): Promise<any> => call('UpdateInvoicePayment', id),
  },
  bpjs: {
    list: (status = 'Semua', q = ''): Promise<any> => call('FindBPJSClaims', status, q).then((res: any) => m.mapBPJSClaims(res)),
    summary: (): Promise<any> => call('GetBPJSSummary'),
    updateStatus: (id: number, status: string): Promise<any> => call('UpdateSEPStatus', id, status),
  },
  satusehat: {
    list: (): Promise<any> => call('FindSatuSehatSyncs').then((res: any) => res.map(toCamelCase)),
    summary: (): Promise<any> => call('GetSatuSehatSummary'),
    stats: (): Promise<any> => call('GetSatuSehatSyncStats'),
    getPractitioner: (nik: string): Promise<any> => call('SatuSehatGetPractitioner', nik),
    syncPatient: (nik: string, nama: string, tglLahir: string, jk: string): Promise<any> => call('SatuSehatSyncPatient', nik, nama, tglLahir, jk).then(toCamelCase),
    syncEncounter: (patientFHIRID: string, practitionerFHIRID: string, poli: string, tglDaftar: string, jamDaftar: string, localType: string, localID: number): Promise<any> => call('SatuSehatSyncEncounter', patientFHIRID, practitionerFHIRID, poli, tglDaftar, jamDaftar, localType, localID).then(toCamelCase),
    syncIGDEncounter: (patientFHIRID: string, practitionerFHIRID: string, localType: string, localID: number): Promise<any> => call('SatuSehatSyncIGDEncounter', patientFHIRID, practitionerFHIRID, localType, localID).then(toCamelCase),
    syncVitalSigns: (patientFHIRID: string, encounterFHIRID: string, systolic: string, diastolic: string, heartRate: string, temperature: string, weight: string, height: string): Promise<any> => call('SatuSehatSyncVitalSigns', patientFHIRID, encounterFHIRID, systolic, diastolic, heartRate, temperature, weight, height),
    syncCondition: (patientFHIRID: string, encounterFHIRID: string, icd10Code: string, diagnosisText: string): Promise<any> => call('SatuSehatSyncCondition', patientFHIRID, encounterFHIRID, icd10Code, diagnosisText).then(toCamelCase),
    syncProcedure: (patientFHIRID: string, encounterFHIRID: string, icd9Code: string, tindakanText: string): Promise<any> => call('SatuSehatSyncProcedure', patientFHIRID, encounterFHIRID, icd9Code, tindakanText).then(toCamelCase),
    syncMedicationRequest: (patientFHIRID: string, practitionerFHIRID: string, encounterFHIRID: string, kfaCode: string, namaObat: string): Promise<any> => call('SatuSehatSyncMedicationRequest', patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat).then(toCamelCase),
    syncMedicationDispense: (patientFHIRID: string, practitionerFHIRID: string, medicationRequestID: string, kfaCode: string, namaObat: string): Promise<any> => call('SatuSehatSyncMedicationDispense', patientFHIRID, practitionerFHIRID, medicationRequestID, kfaCode, namaObat).then(toCamelCase),
    finishEncounter: (encounterFHIRID: string): Promise<any> => call('SatuSehatFinishEncounter', encounterFHIRID).then(toCamelCase),
    testConnection: (): Promise<any> => call('SatuSehatTestConnection'),
    // New syncer-based multi-resource methods
    syncRegistration: (nik: string, nama: string, tglLahir: string, jk: string, noRM: string, practitionerFHIRID: string, poli: string, tglDaftar: string, jamDaftar: string): Promise<any> => call('SatuSehatSyncRegistration', nik, nama, tglLahir, jk, noRM, practitionerFHIRID, poli, tglDaftar, jamDaftar),
    syncDiagnosis: (patientFHIRID: string, encounterFHIRID: string, icd10Code: string, diagnosisText: string, icd9Code: string, tindakanText: string): Promise<any> => call('SatuSehatSyncDiagnosis', patientFHIRID, encounterFHIRID, icd10Code, diagnosisText, icd9Code, tindakanText),
    syncVitals: (patientFHIRID: string, encounterFHIRID: string, systolic: string, diastolic: string, heartRate: string, temperature: string, weight: string, height: string): Promise<any> => call('SatuSehatSyncVitals', patientFHIRID, encounterFHIRID, systolic, diastolic, heartRate, temperature, weight, height),
    syncLab: (patientFHIRID: string, practitionerFHIRID: string, encounterFHIRID: string, orderCode: string, orderName: string, specimenType: string, specimenDisplay: string, resultValue: string, resultUnit: string, conclusion: string): Promise<any> => call('SatuSehatSyncLab', patientFHIRID, practitionerFHIRID, encounterFHIRID, orderCode, orderName, specimenType, specimenDisplay, resultValue, resultUnit, conclusion),
    syncMedication: (patientFHIRID: string, practitionerFHIRID: string, encounterFHIRID: string, kfaCode: string, namaObat: string): Promise<any> => call('SatuSehatSyncMedication', patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat),
    syncLogs: (resourceType: string, limit: number): Promise<any> => call('FindSyncLogs', resourceType, limit).then((res: any) => res.map(toCamelCase)),
    countFailedLogs: (): Promise<any> => call('CountFailedSyncLogs'),
    retryLog: (id: number): Promise<any> => call('RetrySyncLog', id),
  },
  laporan: {
    list: (kategori = 'Semua', q = ''): Promise<any> => call('FindReports', kategori, q).then((res: any) => res.map(toCamelCase)),
    categories: (): Promise<string[]> => call('GetReportCategories'),
    kunjungan: (): Promise<any> => call('GetLaporanKunjungan'),
    penyakit: (): Promise<any> => call('GetLaporanPenyakit'),
    pendapatan: (): Promise<any> => call('GetLaporanPendapatan'),
  },
  rujukan: {
    list: (q = ''): Promise<any> => call('FindBPJSReferrals', q).then((res: any) => res.map(toCamelCase)),
    create: (data: any): Promise<any> => call('CreateBPJSReferral', data).then(toCamelCase),
  },
  slots: {
    list: (poli = 'Semua', q = ''): Promise<any> => call('FindDoctorSlots', poli, q).then((res: any) => res.map(toCamelCase)),
  },
  sisrute: {
    list: (): Promise<any> => call('FindSISRUTEAmbulances').then((res: any) => res.map(toCamelCase)),
    create: (data: any): Promise<any> => call('CreateSISRUTEAmbulance', data).then(toCamelCase),
  },
  master: {
    list: (kategori = 'Semua', q = ''): Promise<any> => call('FindMasterData', kategori, q).then((res: any) => res.map(toCamelCase)),
    categories: (): Promise<string[]> => call('GetMasterCategories'),
    create: (data: any): Promise<any> => call('CreateMasterData', data),
    update: (data: any): Promise<any> => call('UpdateMasterData', data),
    delete: (id: number): Promise<any> => call('DeleteMasterData', id),
  },
  pengaturan: {
    list: (): Promise<any> => call('FindSettings').then((res: any) => res.map(toCamelCase)),
    update: (id: number, value: string): Promise<any> => call('UpdateSetting', id, value),
  },
  bpjsLogs: {
    list: (serviceName: string, limit: number): Promise<any> => call('FindBpjsLogs', serviceName, limit).then((r: any) => r.map(toCamelCase)),
    countFailed: (): Promise<any> => call('CountFailedBpjsLogs'),
    retry: (id: number): Promise<any> => call('RetryBpjsLog', id),
  },
  patients: {
    list: (q = ''): Promise<any> => call('FindPatients', q).then((res: any) => res.map(toCamelCase)),
    get: (id: number): Promise<any> => call('GetPatient', id).then(toCamelCase),
    create: (data: any): Promise<any> => call('CreatePatient', data),
  },
  bpjsBridge: {
    // Generic — proxy to BPJS Bridge Service via Go backend
    callVClaim: (method: string, path: string, body = ''): Promise<string> =>
      call('BpjsBridgeCallVClaim', method, path, body),
    callAntrean: (method: string, path: string, body = ''): Promise<string> =>
      call('BpjsBridgeCallAntrean', method, path, body),
    // Convenience
    pesertaByNoKartu: (noKartu: string, tglSEP: string): Promise<string> =>
      call('BpjsBridgePesertaByNoKartu', noKartu, tglSEP),
    createSEP: (sepJSON: string): Promise<string> =>
      call('BpjsBridgeCreateSEP', sepJSON),
    jadwalDokter: (kodePoli: string, tanggal: string): Promise<string> =>
      call('BpjsBridgeJadwalDokter', kodePoli, tanggal),
    ambilAntrean: (dataJSON: string): Promise<string> =>
      call('BpjsBridgeAmbilAntrean', dataJSON),
    referensiDiagnosa: (kode: string): Promise<string> =>
      call('BpjsBridgeReferensiDiagnosa', kode),
    referensiPoli: (kode: string): Promise<string> =>
      call('BpjsBridgeReferensiPoli', kode),
    health: (): Promise<string> =>
      call('BpjsBridgeHealth'),
  },
  admin: {
    users: {
      list: (q = ''): Promise<any> => call('FindUsers', q).then((r: any) => r.map(toCamelCase)),
      get: (id: number): Promise<any> => call('GetUser', id).then(toCamelCase),
      create: (data: any): Promise<any> => call('CreateUser', data),
      update: (data: any): Promise<any> => call('UpdateUser', data),
      delete: (id: number): Promise<any> => call('DeleteUser', id),
    },
    roles: {
      list: (): Promise<any> => call('FindRoles').then((r: any) => r.map(toCamelCase)),
      get: (id: number): Promise<any> => call('GetRole', id).then(toCamelCase),
      create: (data: any): Promise<any> => call('CreateRole', data),
      update: (data: any): Promise<any> => call('UpdateRole', data),
      delete: (id: number): Promise<any> => call('DeleteRole', id),
      setPermissions: (roleId: number, permIds: number[]): Promise<any> =>
        call('SetRolePermissions', roleId, permIds),
    },
    permissions: {
      list: (module = ''): Promise<any> => call('FindPermissions', module).then((r: any) => r.map(toCamelCase)),
    },
    activity: {
      list: (module = '', limit = 100): Promise<any> => call('FindActivityLogs', module, limit).then((r: any) => r.map(toCamelCase)),
      countByModule: (): Promise<any> => call('CountActivityByModule'),
      log: (tipe: string, deskripsi: string, module: string, aksi: string, userId: number): Promise<any> =>
        call('LogActivity', tipe, deskripsi, module, aksi, userId),
    },
    backup: {
      list: (): Promise<any> => call('FindBackups').then((r: any) => r.map(toCamelCase)),
      create: (): Promise<any> => call('CreateBackup'),
      delete: (id: number): Promise<any> => call('DeleteBackup', id),
    },
  },
};
