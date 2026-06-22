package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"

	"aone-simrs-desktop/database"
	"aone-simrs-desktop/models"
	"aone-simrs-desktop/repository"
	"aone-simrs-desktop/satusehat"
	"aone-simrs-desktop/service"
)

type App struct {
	ctx context.Context
	svc *service.Service
}

func NewApp() *App {
	return &App{}
}

func (a *App) startup(ctx context.Context) {
	a.ctx = ctx

	if err := database.Connect(); err != nil {
		log.Fatalf("Database connection failed: %v", err)
	}
	if err := database.Migrate(); err != nil {
		log.Fatalf("Database migration failed: %v", err)
	}

	repo := repository.New(database.DB)
	a.svc = service.New(repo)
	log.Println("App started successfully with PostgreSQL backend")
}

// ═══════════════════════════════════════════════════════════════════
// DASHBOARD
// ═══════════════════════════════════════════════════════════════════
func (a *App) GetDashboardKPIs() map[string]interface{} { return a.svc.GetDashboardKPIs() }
func (a *App) GetRecentActivities() []models.ActivityLog { return a.svc.GetRecentActivities() }

// ═══════════════════════════════════════════════════════════════════
// REGISTRASI
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindRegistrations(q, status string) []models.Registration {
	return a.svc.FindRegistrations(q, status)
}
func (a *App) GetRegistrationStats() map[string]int64 { return a.svc.GetRegistrationStats() }
func (a *App) UpdateRegistrationStatus(id uint, status string) error {
	return a.svc.UpdateRegistrationStatus(id, status)
}
func (a *App) CreateRegistration(r *models.Registration) error {
	err := a.svc.CreateRegistration(r)
	if err == nil {
		a.svc.AutoSyncRegistration(r.ID, "", r.Patient.Nama, "", "", r.Patient.NoRM, "", r.Poli, r.TglDaftar.Format("2006-01-02"), r.JamDaftar)
	}
	return err
}

// ═══════════════════════════════════════════════════════════════════
// ANTRIAN
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindQueues(poli, q string) []models.Queue { return a.svc.FindQueues(poli, q) }
func (a *App) GetQueuePolis() []string                  { return a.svc.GetQueuePolis() }
func (a *App) CreateQueueEntry(nama, poli, dokter string) (models.Queue, error) {
	return a.svc.CreateQueueEntry(nama, poli, dokter)
}
func (a *App) UpdateQueueStatus(id uint, status string) error {
	err := a.svc.UpdateQueueStatus(id, status)
	if err == nil && status == "Selesai" {
		a.svc.AutoSyncFinishEncounter("queue", id)
	}
	return err
}

// ═══════════════════════════════════════════════════════════════════
// POLIKLINIK
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindPolyclinics(q string) []models.Polyclinic { return a.svc.FindPolyclinics(q) }

// ═══════════════════════════════════════════════════════════════════
// IGD
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindEmergencyCases(triase, q string) []models.EmergencyCase {
	return a.svc.FindEmergencyCases(triase, q)
}
func (a *App) CreateEmergencyCase(e *models.EmergencyCase) error { return a.svc.CreateEmergencyCase(e) }

// ═══════════════════════════════════════════════════════════════════
// RAWAT INAP
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindInpatientBeds() []models.InpatientBed { return a.svc.FindInpatientBeds() }
func (a *App) FindInpatientStays(bedID uint, q string) []models.InpatientStay {
	return a.svc.FindInpatientStays(bedID, q)
}
func (a *App) CreateInpatientStay(bedID uint, patientName, diagnosis, doctor string) (*models.InpatientStay, error) {
	return a.svc.CreateInpatientStay(bedID, patientName, diagnosis, doctor)
}
func (a *App) DischargeInpatientStay(stayID uint) error { return a.svc.DischargeInpatientStay(stayID) }
func (a *App) TransferInpatientBed(stayID, toBedID uint) error { return a.svc.TransferInpatientBed(stayID, toBedID) }

// ═══════════════════════════════════════════════════════════════════
// KAMAR OPERASI
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindSurgeries(status, q string) []models.Surgery { return a.svc.FindSurgeries(status, q) }
func (a *App) UpdateSurgeryStatus(id uint, status string) error {
	return a.svc.UpdateSurgeryStatus(id, status)
}

// ═══════════════════════════════════════════════════════════════════
// REKAM MEDIS
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindMedicalRecords(jenis, q string) []models.MedicalRecord {
	return a.svc.FindMedicalRecords(jenis, q)
}

// ═══════════════════════════════════════════════════════════════════
// LABORATORIUM
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindLabOrders(prioritas, q string) []models.LabOrder {
	return a.svc.FindLabOrders(prioritas, q)
}
func (a *App) UpdateLabResult(id uint, hasil string) error {
	err := a.svc.UpdateLabResult(id, hasil)
	if err == nil && hasil != "" {
		a.svc.AutoSyncLabResult("lab_order", id, "", "", "58453-2", "Hemoglobin A1c", hasil, "%", "Hasil lab")
	}
	return err
}

// ═══════════════════════════════════════════════════════════════════
// RADIOLOGI
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindRadiologyOrders(prioritas, q string) []models.RadiologyOrder {
	return a.svc.FindRadiologyOrders(prioritas, q)
}
func (a *App) UpdateRadResult(id uint, hasil string) error { return a.svc.UpdateRadResult(id, hasil) }

// ═══════════════════════════════════════════════════════════════════
// FARMASI
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindPrescriptions(status, q string) []models.Prescription {
	return a.svc.FindPrescriptions(status, q)
}
func (a *App) UpdatePrescriptionStatus(id uint, status string) error {
	return a.svc.UpdatePrescriptionStatus(id, status)
}
func (a *App) FindDrugStockKritis() []models.DrugStock { return a.svc.FindDrugStockKritis() }

// ═══════════════════════════════════════════════════════════════════
// BILLING
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindInvoices(status, q string) []models.Invoice { return a.svc.FindInvoices(status, q) }
func (a *App) GetInvoiceSummary() map[string]float64          { return a.svc.GetInvoiceSummary() }
func (a *App) UpdateInvoicePayment(id uint) error             { return a.svc.UpdateInvoicePayment(id) }

// ═══════════════════════════════════════════════════════════════════
// BPJS
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindBPJSClaims(status, q string) []models.BPJSClaim {
	return a.svc.FindBPJSClaims(status, q)
}
func (a *App) GetBPJSSummary() map[string]float64 { return a.svc.GetBPJSSummary() }
func (a *App) FindBPJSReferrals(q string) []models.BPJSReferral {
	return a.svc.FindBPJSReferrals(q)
}
func (a *App) CreateBPJSReferral(m *models.BPJSReferral) error { return a.svc.CreateBPJSReferral(m) }
func (a *App) UpdateSEPStatus(claimID uint, status string) error {
	return a.svc.UpdateSEPStatus(claimID, status)
}

// ═══════════════════════════════════════════════════════════════════
// DOCTOR SLOTS
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindDoctorSlots(poli, q string) []models.DoctorSlot {
	return a.svc.FindDoctorSlots(poli, q)
}

// ═══════════════════════════════════════════════════════════════════
// SISRUTE AMBULANCES
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindSISRUTEAmbulances() []models.SISRUTEAmbulance {
	return a.svc.FindSISRUTEAmbulances()
}
func (a *App) CreateSISRUTEAmbulance(m *models.SISRUTEAmbulance) error {
	return a.svc.CreateSISRUTEAmbulance(m)
}

// ═══════════════════════════════════════════════════════════════════
// SATUSEHAT
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindSatuSehatSyncs() []models.SatuSehatSync { return a.svc.FindSatuSehatSyncs() }
func (a *App) GetSatuSehatSummary() map[string]int         { return a.svc.GetSatuSehatSummary() }
func (a *App) GetSatuSehatSyncStats() map[string]int       { return a.svc.GetSatuSehatSyncStats() }
func (a *App) SatuSehatTestConnection() (map[string]interface{}, error) { return a.svc.SatuSehatTestConnection() }

func (a *App) SatuSehatGetPractitioner(nik string) (string, error) {
	ss := a.svc.GetSatuSehatClient()
	return ss.GetPractitionerByNIK(nik)
}

func (a *App) SatuSehatSyncPatient(nik, nama, tglLahir, jk string) (*models.SatuSehatMapping, error) {
	ss := a.svc.GetSatuSehatClient()
	result, err := ss.SyncPatient(nik, nama, tglLahir, jk)
	if err != nil {
		return nil, err
	}
	m := &models.SatuSehatMapping{
		LocalType: "patient_nik", LocalID: 0,
		FHIRType: "Patient", FHIRID: result.FHIRID,
		Status: "synced", Response: result.Response,
	}
	if !result.Success {
		m.Status = "failed"
	}
	a.svc.CreateSatuSehatMapping(m)
	return m, nil
}

func (a *App) SatuSehatSyncEncounter(patientFHIRID, practitionerFHIRID, poli, tglDaftar, jamDaftar, localType string, localID uint) (*models.SatuSehatMapping, error) {
	ss := a.svc.GetSatuSehatClient()
	result, err := ss.SyncEncounter(patientFHIRID, practitionerFHIRID, poli, tglDaftar, jamDaftar)
	if err != nil {
		return nil, err
	}
	m := &models.SatuSehatMapping{
		LocalType: localType, LocalID: localID,
		FHIRType: "Encounter", FHIRID: result.FHIRID,
		Status: "synced", Response: result.Response,
	}
	if !result.Success {
		m.Status = "failed"
	}
	a.svc.CreateSatuSehatMapping(m)
	return m, nil
}

func (a *App) SatuSehatSyncIGDEncounter(patientFHIRID, practitionerFHIRID, localType string, localID uint) (*models.SatuSehatMapping, error) {
	ss := a.svc.GetSatuSehatClient()
	result, err := ss.SyncEncounterIGD(patientFHIRID, practitionerFHIRID)
	if err != nil {
		return nil, err
	}
	m := &models.SatuSehatMapping{
		LocalType: localType, LocalID: localID,
		FHIRType: "Encounter", FHIRID: result.FHIRID,
		Status: "synced", Response: result.Response,
	}
	if !result.Success {
		m.Status = "failed"
	}
	a.svc.CreateSatuSehatMapping(m)
	return m, nil
}

func (a *App) SatuSehatSyncVitalSigns(patientFHIRID, encounterFHIRID, systolic, diastolic, heartRate, temperature, weight, height string) []map[string]interface{} {
	ss := a.svc.GetSatuSehatClient()
	vitals := map[string]string{
		"systolic": systolic, "diastolic": diastolic,
		"heart_rate": heartRate, "temperature": temperature,
		"weight": weight, "height": height,
	}
	results := ss.SyncVitalSigns(patientFHIRID, encounterFHIRID, vitals)
	var out []map[string]interface{}
	for _, r := range results {
		status := "synced"
		if !r.Success {
			status = "failed"
		}
		m := &models.SatuSehatMapping{
			FHIRType: "Observation", FHIRID: r.FHIRID,
			Status: status, Response: r.Response,
		}
		a.svc.CreateSatuSehatMapping(m)
		out = append(out, map[string]interface{}{
			"fhir_id": r.FHIRID, "resource_type": r.ResourceType,
			"success": r.Success, "response": r.Response,
		})
	}
	return out
}

func (a *App) SatuSehatSyncCondition(patientFHIRID, encounterFHIRID, icd10Code, diagnosisText string) (*models.SatuSehatMapping, error) {
	ss := a.svc.GetSatuSehatClient()
	result, err := ss.SyncCondition(patientFHIRID, encounterFHIRID, icd10Code, diagnosisText)
	if err != nil {
		return nil, err
	}
	m := &models.SatuSehatMapping{
		FHIRType: "Condition", FHIRID: result.FHIRID,
		Status: "synced", Response: result.Response,
	}
	if !result.Success {
		m.Status = "failed"
	}
	a.svc.CreateSatuSehatMapping(m)
	return m, nil
}

func (a *App) SatuSehatSyncProcedure(patientFHIRID, encounterFHIRID, icd9Code, tindakanText string) (*models.SatuSehatMapping, error) {
	ss := a.svc.GetSatuSehatClient()
	result, err := ss.SyncProcedure(patientFHIRID, encounterFHIRID, icd9Code, tindakanText)
	if err != nil {
		return nil, err
	}
	m := &models.SatuSehatMapping{
		FHIRType: "Procedure", FHIRID: result.FHIRID,
		Status: "synced", Response: result.Response,
	}
	if !result.Success {
		m.Status = "failed"
	}
	a.svc.CreateSatuSehatMapping(m)
	return m, nil
}

func (a *App) SatuSehatSyncMedicationRequest(patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat string) (*models.SatuSehatMapping, error) {
	ss := a.svc.GetSatuSehatClient()
	result, err := ss.SyncMedicationRequest(patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat)
	if err != nil {
		return nil, err
	}
	m := &models.SatuSehatMapping{
		FHIRType: "MedicationRequest", FHIRID: result.FHIRID,
		Status: "synced", Response: result.Response,
	}
	if !result.Success {
		m.Status = "failed"
	}
	a.svc.CreateSatuSehatMapping(m)
	return m, nil
}

func (a *App) SatuSehatSyncMedicationDispense(patientFHIRID, practitionerFHIRID, medicationRequestID, kfaCode, namaObat string) (*models.SatuSehatMapping, error) {
	ss := a.svc.GetSatuSehatClient()
	result, err := ss.SyncMedicationDispense(patientFHIRID, practitionerFHIRID, medicationRequestID, kfaCode, namaObat)
	if err != nil {
		return nil, err
	}
	m := &models.SatuSehatMapping{
		FHIRType: "MedicationDispense", FHIRID: result.FHIRID,
		Status: "synced", Response: result.Response,
	}
	if !result.Success {
		m.Status = "failed"
	}
	a.svc.CreateSatuSehatMapping(m)
	return m, nil
}

func (a *App) SatuSehatFinishEncounter(encounterFHIRID string) (*models.SatuSehatMapping, error) {
	ss := a.svc.GetSatuSehatClient()
	result, err := ss.FinishEncounter(encounterFHIRID)
	if err != nil {
		return nil, err
	}
	m := &models.SatuSehatMapping{
		FHIRType: "Encounter", FHIRID: result.FHIRID,
		Status: "synced", Response: result.Response,
	}
	if !result.Success {
		m.Status = "failed"
	}
	a.svc.CreateSatuSehatMapping(m)
	return m, nil
}

// ─── New Syncer-based API methods ──────────────────────────────────
func (a *App) SatuSehatSyncRegistration(nik, nama, tglLahir, jk, noRM, practitionerFHIRID, poli, tglDaftar, jamDaftar string) []map[string]interface{} {
	return satusehat.FormatSyncResults(a.svc.GetSatuSehatSyncer().SyncPatientRegistration(nik, nama, tglLahir, jk, noRM, practitionerFHIRID, poli, tglDaftar, jamDaftar))
}
func (a *App) SatuSehatSyncDiagnosis(patientFHIRID, encounterFHIRID, icd10Code, diagnosisText, icd9Code, tindakanText string) []map[string]interface{} {
	return satusehat.FormatSyncResults(a.svc.GetSatuSehatSyncer().SyncDiagnosis(patientFHIRID, encounterFHIRID, icd10Code, diagnosisText, icd9Code, tindakanText))
}
func (a *App) SatuSehatSyncVitals(patientFHIRID, encounterFHIRID, systolic, diastolic, heartRate, temperature, weight, height string) []map[string]interface{} {
	vitals := map[string]string{"systolic": systolic, "diastolic": diastolic, "heart_rate": heartRate, "temperature": temperature, "weight": weight, "height": height}
	return satusehat.FormatSyncResults(a.svc.GetSatuSehatSyncer().SyncVitalSigns(patientFHIRID, encounterFHIRID, vitals))
}
func (a *App) SatuSehatSyncLab(patientFHIRID, practitionerFHIRID, encounterFHIRID, orderCode, orderName, specimenType, specimenDisplay, resultValue, resultUnit, conclusion string) []map[string]interface{} {
	return satusehat.FormatSyncResults(a.svc.GetSatuSehatSyncer().SyncLabResult(patientFHIRID, practitionerFHIRID, encounterFHIRID, orderCode, orderName, specimenType, specimenDisplay, resultValue, resultUnit, conclusion))
}
func (a *App) SatuSehatSyncMedication(patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat string) []map[string]interface{} {
	return satusehat.FormatSyncResults(a.svc.GetSatuSehatSyncer().SyncMedication(patientFHIRID, practitionerFHIRID, encounterFHIRID, kfaCode, namaObat))
}
func (a *App) FindSyncLogs(resourceType string, limit int) []models.SatuSehatSyncLog {
	return a.svc.FindSyncLogs(resourceType, limit)
}
func (a *App) CountFailedSyncLogs() int64  { return a.svc.CountFailedSyncLogs() }
func (a *App) RetrySyncLog(id uint) error  { return a.svc.RetrySyncLog(id) }

// ═══════════════════════════════════════════════════════════════════
// BPJS KESEHATAN
// ═══════════════════════════════════════════════════════════════════
func (a *App) GetBpjsConfig() map[string]string    { return a.svc.GetBpjsConfig() }
func (a *App) LogBpjsSyncBatch(entries []map[string]interface{}) error { return a.svc.LogBpjsSyncBatch(entries) }
func (a *App) FindBpjsLogs(serviceName string, limit int) []models.BpjsSyncLog { return a.svc.FindBpjsLogs(serviceName, limit) }
func (a *App) CountFailedBpjsLogs() int64          { return a.svc.CountFailedBpjsLogs() }
func (a *App) RetryBpjsLog(id uint) error          { return a.svc.RetryBpjsLog(id) }

// BPJS Bridge API (proxy via BPJS Bridge Service)
// ═══════════════════════════════════════════════════════════════════
func (a *App) BpjsBridgeCallVClaim(method, path string, body string) (string, error) {
	var bodyJSON interface{}
	if body != "" {
		if err := json.Unmarshal([]byte(body), &bodyJSON); err != nil {
			bodyJSON = body
		}
	}
	return a.svc.BpjsBridgeCallVClaim(method, path, bodyJSON)
}
func (a *App) BpjsBridgeCallAntrean(method, path string, body string) (string, error) {
	var bodyJSON interface{}
	if body != "" {
		if err := json.Unmarshal([]byte(body), &bodyJSON); err != nil {
			bodyJSON = body
		}
	}
	return a.svc.BpjsBridgeCallAntrean(method, path, bodyJSON)
}
func (a *App) BpjsBridgePesertaByNoKartu(noKartu, tglSEP string) (string, error) {
	res, err := a.svc.BpjsBridgePesertaByNoKartu(noKartu, tglSEP)
	if err != nil { return "", err }
	b, _ := json.Marshal(res)
	return string(b), nil
}
func (a *App) BpjsBridgeCreateSEP(sepJSON string) (string, error) {
	var data map[string]interface{}
	if err := json.Unmarshal([]byte(sepJSON), &data); err != nil {
		return "", fmt.Errorf("invalid SEP JSON: %w", err)
	}
	res, err := a.svc.BpjsBridgeCreateSEP(data)
	if err != nil { return "", err }
	b, _ := json.Marshal(res)
	return string(b), nil
}
func (a *App) BpjsBridgeJadwalDokter(kodePoli, tanggal string) (string, error) {
	res, err := a.svc.BpjsBridgeJadwalDokter(kodePoli, tanggal)
	if err != nil { return "", err }
	b, _ := json.Marshal(res)
	return string(b), nil
}
func (a *App) BpjsBridgeAmbilAntrean(dataJSON string) (string, error) {
	var data map[string]interface{}
	if err := json.Unmarshal([]byte(dataJSON), &data); err != nil {
		return "", fmt.Errorf("invalid antrean JSON: %w", err)
	}
	res, err := a.svc.BpjsBridgeAmbilAntrean(data)
	if err != nil { return "", err }
	b, _ := json.Marshal(res)
	return string(b), nil
}
func (a *App) BpjsBridgeReferensiDiagnosa(kode string) (string, error) {
	res, err := a.svc.BpjsBridgeReferensiDiagnosa(kode)
	if err != nil { return "", err }
	b, _ := json.Marshal(res)
	return string(b), nil
}
func (a *App) BpjsBridgeReferensiPoli(kode string) (string, error) {
	res, err := a.svc.BpjsBridgeReferensiPoli(kode)
	if err != nil { return "", err }
	b, _ := json.Marshal(res)
	return string(b), nil
}
func (a *App) BpjsBridgeHealth() (string, error) {
	res, err := a.svc.BpjsBridgeHealth()
	if err != nil { return "", err }
	b, _ := json.Marshal(res)
	return string(b), nil
}

// ═══════════════════════════════════════════════════════════════════
// LAPORAN
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindReports(kategori, q string) []models.Report { return a.svc.FindReports(kategori, q) }
func (a *App) GetReportCategories() []string                  { return a.svc.GetReportCategories() }
func (a *App) GetLaporanKunjungan() []map[string]interface{}  { return a.svc.GetLaporanKunjungan() }
func (a *App) GetLaporanPenyakit() []map[string]interface{}   { return a.svc.GetLaporanPenyakit() }
func (a *App) GetLaporanPendapatan() []map[string]interface{} { return a.svc.GetLaporanPendapatan() }

// ═══════════════════════════════════════════════════════════════════
// MASTER DATA
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindMasterData(kategori, q string) []models.MasterData {
	return a.svc.FindMasterData(kategori, q)
}
func (a *App) GetMasterCategories() []string                    { return a.svc.GetMasterCategories() }
func (a *App) CreateMasterData(m *models.MasterData) error      { return a.svc.CreateMasterData(m) }
func (a *App) UpdateMasterData(m *models.MasterData) error      { return a.svc.UpdateMasterData(m) }
func (a *App) DeleteMasterData(id uint) error                   { return a.svc.DeleteMasterData(id) }

// ═══════════════════════════════════════════════════════════════════
// PENGATURAN
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindSettings() []models.Setting       { return a.svc.FindSettings() }
func (a *App) UpdateSetting(id uint, value string) error { return a.svc.UpdateSetting(id, value) }

// ═══════════════════════════════════════════════════════════════════
// PATIENTS
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindPatients(q string) []models.Patient      { return a.svc.FindPatients(q) }
func (a *App) GetPatient(id uint) (models.Patient, error)  { return a.svc.GetPatient(id) }
func (a *App) CreatePatient(p *models.Patient) error       { return a.svc.CreatePatient(p) }

// ═══════════════════════════════════════════════════════════════════
// ADMIN — USERS
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindUsers(q string) []models.User                 { return a.svc.FindUsers(q) }
func (a *App) GetUser(id uint) (models.User, error)             { return a.svc.GetUser(id) }
func (a *App) CreateUser(in *models.UserInput) error            { return a.svc.CreateUser(in) }
func (a *App) UpdateUser(in *models.UserInput) error            { return a.svc.UpdateUser(in) }
func (a *App) DeleteUser(id uint) error                         { return a.svc.DeleteUser(id) }

// ═══════════════════════════════════════════════════════════════════
// ADMIN — ROLES & PERMISSIONS
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindRoles() []models.Role                         { return a.svc.FindRoles() }
func (a *App) GetRole(id uint) (models.Role, error)             { return a.svc.GetRole(id) }
func (a *App) CreateRole(role *models.Role) error               { return a.svc.CreateRole(role) }
func (a *App) UpdateRole(role *models.Role) error               { return a.svc.UpdateRole(role) }
func (a *App) DeleteRole(id uint) error                         { return a.svc.DeleteRole(id) }
func (a *App) SetRolePermissions(roleID uint, permIDs []uint) error {
	return a.svc.SetRolePermissions(roleID, permIDs)
}
func (a *App) FindPermissions(module string) []models.Permission { return a.svc.FindPermissions(module) }

// ═══════════════════════════════════════════════════════════════════
// ADMIN — ACTIVITY LOGS
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindActivityLogs(module string, limit int) []models.ActivityLog {
	return a.svc.FindActivityLogs(module, limit)
}
func (a *App) CountActivityByModule() []map[string]interface{} { return a.svc.CountActivityByModule() }
func (a *App) LogActivity(tipe, deskripsi, module, aksi string, userID uint) error {
	return a.svc.LogActivity(tipe, deskripsi, module, aksi, userID)
}

// ═══════════════════════════════════════════════════════════════════
// ADMIN — DATABASE BACKUP
// ═══════════════════════════════════════════════════════════════════
func (a *App) FindBackups() []models.DatabaseBackup { return a.svc.FindBackups() }
func (a *App) CreateBackup() (*models.DatabaseBackup, error) { return a.svc.CreateBackup() }
func (a *App) DeleteBackup(id uint) error           { return a.svc.DeleteBackup(id) }

// ═══════════════════════════════════════════════════════════════════
// AUTH
// ═══════════════════════════════════════════════════════════════════
func (a *App) Login(username, password string) (models.User, error) {
	return a.svc.Login(username, password)
}
