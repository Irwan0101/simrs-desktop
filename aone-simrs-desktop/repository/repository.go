package repository

import (
	"fmt"
	"time"
	"aone-simrs-desktop/models"

	"gorm.io/gorm"
)

type Repository struct {
	db *gorm.DB
}

func New(db *gorm.DB) *Repository {
	return &Repository{db: db}
}

// ─── Patients ──────────────────────────────────────────────────────
func (r *Repository) FindPatients(q string) []models.Patient {
	var list []models.Patient
	tx := r.db
	if q != "" {
		tx = tx.Where("nama ILIKE ? OR no_rm ILIKE ?", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("id ASC").Find(&list)
	return list
}
func (r *Repository) GetPatient(id uint) (models.Patient, error) {
	var p models.Patient
	err := r.db.First(&p, id).Error
	return p, err
}
func (r *Repository) CreatePatient(p *models.Patient) error { return r.db.Create(p).Error }

// ─── Registrations ────────────────────────────────────────────────
func (r *Repository) FindRegistrations(q, status string) []models.Registration {
	var list []models.Registration
	tx := r.db.Preload("Patient")
	if status != "" && status != "Semua" {
		tx = tx.Where("status = ?", status)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = registrations.patient_id").
			Where("patients.nama ILIKE ? OR patients.no_rm ILIKE ? OR registrations.no_antrian ILIKE ?", "%"+q+"%", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("jam_daftar ASC").Find(&list)
	return list
}
func (r *Repository) GetRegistrationStats() map[string]int64 {
	var total, menunggu, checkin, selesai int64
	r.db.Model(&models.Registration{}).Count(&total)
	r.db.Model(&models.Registration{}).Where("status = ?", "Menunggu").Count(&menunggu)
	r.db.Model(&models.Registration{}).Where("status = ?", "Check-in").Count(&checkin)
	r.db.Model(&models.Registration{}).Where("status = ?", "Selesai").Count(&selesai)
	return map[string]int64{"total": total, "menunggu": menunggu, "check_in": checkin, "selesai": selesai}
}

// ─── Queues ────────────────────────────────────────────────────────
func (r *Repository) FindQueues(poli, q string) []models.Queue {
	var list []models.Queue
	tx := r.db.Preload("Patient")
	if poli != "" && poli != "Semua" {
		tx = tx.Where("poli = ?", poli)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = queues.patient_id").
			Where("patients.nama ILIKE ? OR queues.nama_pasien ILIKE ?", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("id ASC").Find(&list)
	return list
}
func (r *Repository) GetQueuePolis() []string {
	var polis []string
	r.db.Model(&models.Queue{}).Distinct().Pluck("poli", &polis)
	return polis
}

// ─── Polyclinics ──────────────────────────────────────────────────
func (r *Repository) FindPolyclinics(q string) []models.Polyclinic {
	var list []models.Polyclinic
	tx := r.db
	if q != "" {
		tx = tx.Where("nama ILIKE ? OR dokter ILIKE ?", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("nama ASC").Find(&list)
	return list
}

// ─── IGD ───────────────────────────────────────────────────────────
func (r *Repository) FindEmergencyCases(triase, q string) []models.EmergencyCase {
	var list []models.EmergencyCase
	tx := r.db.Preload("Patient")
	if triase != "" {
		tx = tx.Where("triase = ?", triase)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = emergency_cases.patient_id").
			Where("patients.nama ILIKE ?", "%"+q+"%")
	}
	tx.Order("waktu_masuk ASC").Find(&list)
	return list
}

// ─── Inpatient Beds ───────────────────────────────────────────────
func (r *Repository) FindInpatientBeds() []models.InpatientBed {
	var list []models.InpatientBed
	r.db.Order("bangsal ASC").Find(&list)
	return list
}
func (r *Repository) FindInpatientStays(bedID uint, q string) []models.InpatientStay {
	var list []models.InpatientStay
	tx := r.db.Preload("Patient").Preload("Bed")
	if bedID > 0 {
		tx = tx.Where("bed_id = ?", bedID)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = inpatient_stays.patient_id").
			Where("patients.nama ILIKE ?", "%"+q+"%")
	}
	tx.Where("keluar IS NULL").Order("masuk ASC").Find(&list)
	return list
}
func (r *Repository) CreateInpatientStay(bedID uint, patientName, diagnosis, doctor string) (*models.InpatientStay, error) {
	patient := models.Patient{Nama: patientName, NoRM: "RM-" + time.Now().Format("20060102150405"), JenisKelamin: "L", Penjamin: "BPJS"}
	if err := r.db.Create(&patient).Error; err != nil {
		return nil, err
	}
	stay := models.InpatientStay{
		PatientID: patient.ID, BedID: bedID, Diagnosis: diagnosis,
		Dokter: doctor, Masuk: time.Now(), LamaRawat: "0 hr",
	}
	if err := r.db.Create(&stay).Error; err != nil {
		return nil, err
	}
	r.db.Model(&models.InpatientBed{}).Where("id = ?", bedID).Update("terisi", gorm.Expr("terisi + 1"))
	return &stay, nil
}
func (r *Repository) DischargeInpatientStay(stayID uint) error {
	now := time.Now()
	var stay models.InpatientStay
	if err := r.db.First(&stay, stayID).Error; err != nil {
		return err
	}
	diff := now.Sub(stay.Masuk)
	hours := int(diff.Hours())
	days := hours / 24
	if hours%24 > 12 {
		days++
	}
	r.db.Model(&stay).Updates(map[string]interface{}{
		"keluar":     now,
		"lama_rawat": fmt.Sprintf("%d hr", days),
	})
	r.db.Model(&models.InpatientBed{}).Where("id = ?", stay.BedID).Update("terisi", gorm.Expr("GREATEST(terisi - 1, 0)"))
	return nil
}
func (r *Repository) TransferInpatientBed(stayID, toBedID uint) error {
	var stay models.InpatientStay
	if err := r.db.First(&stay, stayID).Error; err != nil {
		return err
	}
	oldBedID := stay.BedID
	r.db.Model(&stay).Update("bed_id", toBedID)
	r.db.Model(&models.InpatientBed{}).Where("id = ?", oldBedID).Update("terisi", gorm.Expr("GREATEST(terisi - 1, 0)"))
	r.db.Model(&models.InpatientBed{}).Where("id = ?", toBedID).Update("terisi", gorm.Expr("terisi + 1"))
	return nil
}
func (r *Repository) FindSurgeries(status, q string) []models.Surgery {
	var list []models.Surgery
	tx := r.db.Preload("Patient")
	if status != "" && status != "Semua" {
		tx = tx.Where("status = ?", status)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = surgeries.patient_id").
			Where("patients.nama ILIKE ? OR surgeries.tindakan ILIKE ?", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("waktu_mulai ASC").Find(&list)
	return list
}

// ─── Medical Records ──────────────────────────────────────────────
func (r *Repository) FindMedicalRecords(jenis, q string) []models.MedicalRecord {
	var list []models.MedicalRecord
	tx := r.db.Preload("Patient")
	if jenis != "" && jenis != "Semua" {
		tx = tx.Where("jenis = ?", jenis)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = medical_records.patient_id").
			Where("patients.nama ILIKE ? OR patients.no_rm ILIKE ? OR medical_records.diagnosa ILIKE ?", "%"+q+"%", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("tanggal DESC").Find(&list)
	return list
}

// ─── Lab ───────────────────────────────────────────────────────────
func (r *Repository) FindLabOrders(prioritas, q string) []models.LabOrder {
	var list []models.LabOrder
	tx := r.db.Preload("Patient")
	if prioritas != "" && prioritas != "Semua" {
		tx = tx.Where("prioritas = ?", prioritas)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = lab_orders.patient_id").
			Where("patients.nama ILIKE ? OR lab_orders.pemeriksaan ILIKE ? OR lab_orders.no_lab ILIKE ?", "%"+q+"%", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("id ASC").Find(&list)
	return list
}
func (r *Repository) UpdateLabResult(id uint, hasil string) error {
	return r.db.Model(&models.LabOrder{}).Where("id = ?", id).Updates(map[string]interface{}{
		"hasil":  hasil,
		"status": "Selesai",
	}).Error
}

// ─── Radiology ────────────────────────────────────────────────────
func (r *Repository) FindRadiologyOrders(prioritas, q string) []models.RadiologyOrder {
	var list []models.RadiologyOrder
	tx := r.db.Preload("Patient")
	if prioritas != "" && prioritas != "Semua" {
		tx = tx.Where("prioritas = ?", prioritas)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = radiology_orders.patient_id").
			Where("patients.nama ILIKE ? OR radiology_orders.pemeriksaan ILIKE ? OR radiology_orders.modalitas ILIKE ?", "%"+q+"%", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("id ASC").Find(&list)
	return list
}
func (r *Repository) UpdateRadResult(id uint, hasil string) error {
	return r.db.Model(&models.RadiologyOrder{}).Where("id = ?", id).Updates(map[string]interface{}{
		"hasil":  hasil,
		"status": "Selesai",
	}).Error
}

// ─── Prescriptions ────────────────────────────────────────────────
func (r *Repository) FindPrescriptions(status, q string) []models.Prescription {
	var list []models.Prescription
	tx := r.db.Preload("Patient")
	if status != "" && status != "Semua" {
		tx = tx.Where("status = ?", status)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = prescriptions.patient_id").
			Where("patients.nama ILIKE ? OR prescriptions.obat ILIKE ? OR prescriptions.no_resep ILIKE ?", "%"+q+"%", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("id ASC").Find(&list)
	return list
}

// ─── Drug Stock ───────────────────────────────────────────────────
func (r *Repository) FindDrugStockKritis() []models.DrugStock {
	var list []models.DrugStock
	r.db.Where("stok < minimal").Order("stok ASC").Find(&list)
	return list
}

// ─── Invoices ─────────────────────────────────────────────────────
func (r *Repository) FindInvoices(status, q string) []models.Invoice {
	var list []models.Invoice
	tx := r.db.Preload("Patient")
	if status != "" && status != "Semua" {
		tx = tx.Where("status = ?", status)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = invoices.patient_id").
			Where("patients.nama ILIKE ? OR invoices.no_invoice ILIKE ?", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("id DESC").Find(&list)
	return list
}
func (r *Repository) GetInvoiceSummary() map[string]float64 {
	var total, lunas, belum, piutang float64
	r.db.Model(&models.Invoice{}).Select("COALESCE(SUM(total),0)").Scan(&total)
	r.db.Model(&models.Invoice{}).Where("status = ?", "Lunas").Select("COALESCE(SUM(total),0)").Scan(&lunas)
	r.db.Model(&models.Invoice{}).Where("status = ?", "Belum Bayar").Select("COALESCE(SUM(total),0)").Scan(&belum)
	r.db.Model(&models.Invoice{}).Where("status = ?", "Belum Bayar OR status = ?", "Sebagian").Select("COALESCE(SUM(total),0)").Scan(&piutang)
	return map[string]float64{"total": total, "lunas": lunas, "belum": belum, "piutang": piutang}
}

// ─── BPJS Claims ──────────────────────────────────────────────────
func (r *Repository) FindBPJSClaims(status, q string) []models.BPJSClaim {
	var list []models.BPJSClaim
	tx := r.db.Preload("Patient")
	if status != "" && status != "Semua" {
		tx = tx.Where("status = ?", status)
	}
	if q != "" {
		tx = tx.Joins("JOIN patients ON patients.id = bpjs_claims.patient_id").
			Where("patients.nama ILIKE ? OR bpjs_claims.no_sep ILIKE ? OR bpjs_claims.diagnosa ILIKE ?", "%"+q+"%", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("id DESC").Find(&list)
	return list
}
func (r *Repository) GetBPJSSummary() map[string]float64 {
	var total, disetujui float64
	r.db.Model(&models.BPJSClaim{}).Select("COALESCE(SUM(tarif),0)").Scan(&total)
	r.db.Model(&models.BPJSClaim{}).Where("status = ?", "Disetujui").Select("COALESCE(SUM(tarif),0)").Scan(&disetujui)
	ptotal := total
	if ptotal == 0 {
		ptotal = 1
	}
	rate := disetujui / ptotal * 100
	return map[string]float64{"total": total, "disetujui": disetujui, "pending": total - disetujui, "approval_rate": rate}
}

// ─── BPJS Referrals ───────────────────────────────────────────────
func (r *Repository) FindBPJSReferrals(q string) []models.BPJSReferral {
	var list []models.BPJSReferral
	tx := r.db
	if q != "" {
		tx = tx.Where("diagnosis ILIKE ? OR faskes_perujuk ILIKE ? OR no_rujukan ILIKE ?", "%"+q+"%", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("id DESC").Find(&list)
	return list
}
func (r *Repository) CreateBPJSReferral(m *models.BPJSReferral) error { return r.db.Create(m).Error }

// ─── Doctor Slots ──────────────────────────────────────────────────
func (r *Repository) FindDoctorSlots(poli, q string) []models.DoctorSlot {
	var list []models.DoctorSlot
	tx := r.db
	if poli != "" && poli != "Semua" {
		tx = tx.Where("poli = ?", poli)
	}
	if q != "" {
		tx = tx.Where("dokter ILIKE ? OR poli ILIKE ?", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("id ASC").Find(&list)
	return list
}

// ─── SISRUTE Ambulances ────────────────────────────────────────────
func (r *Repository) FindSISRUTEAmbulances() []models.SISRUTEAmbulance {
	var list []models.SISRUTEAmbulance
	r.db.Order("id ASC").Find(&list)
	return list
}
func (r *Repository) CreateSISRUTEAmbulance(m *models.SISRUTEAmbulance) error { return r.db.Create(m).Error }

// ─── SatuSehat ────────────────────────────────────────────────────
func (r *Repository) FindSatuSehatSyncs() []models.SatuSehatSync {
	var list []models.SatuSehatSync
	r.db.Order("id ASC").Find(&list)
	return list
}
func (r *Repository) GetSatuSehatSummary() map[string]int {
	var totalRes, totalSync, totalGagal int
	r.db.Model(&models.SatuSehatSync{}).Select("COALESCE(SUM(total),0)").Scan(&totalRes)
	r.db.Model(&models.SatuSehatSync{}).Select("COALESCE(SUM(tersinkron),0)").Scan(&totalSync)
	r.db.Model(&models.SatuSehatSync{}).Select("COALESCE(SUM(gagal),0)").Scan(&totalGagal)
	return map[string]int{"total_resources": totalRes, "tersinkron": totalSync, "gagal": totalGagal}
}

// ─── Laporan Aggregations ─────────────────────────────────────────
func (r *Repository) GetLaporanKunjungan() []map[string]interface{} {
	var results []map[string]interface{}
	r.db.Model(&models.Registration{}).Select("DATE(tgl_daftar) as label, COUNT(*) as nilai").Group("DATE(tgl_daftar)").Order("label ASC").Limit(6).Scan(&results)
	if len(results) == 0 {
		return []map[string]interface{}{}
	}
	return results
}
func (r *Repository) GetLaporanPenyakit() []map[string]interface{} {
	var results []map[string]interface{}
	r.db.Model(&models.MedicalRecord{}).Select("diagnosa as label, COUNT(*) as nilai").Group("diagnosa").Order("nilai DESC").Limit(10).Scan(&results)
	if len(results) == 0 {
		return []map[string]interface{}{}
	}
	return results
}
func (r *Repository) GetLaporanPendapatan() []map[string]interface{} {
	var results []map[string]interface{}
	r.db.Model(&models.Invoice{}).Select("jenis as label, COALESCE(SUM(total),0) as nilai").Group("jenis").Scan(&results)
	if len(results) == 0 {
		return []map[string]interface{}{}
	}
	return results
}

// ─── Reports ──────────────────────────────────────────────────────
func (r *Repository) FindReports(kategori, q string) []models.Report {
	var list []models.Report
	tx := r.db
	if kategori != "" && kategori != "Semua" {
		tx = tx.Where("kategori = ?", kategori)
	}
	if q != "" {
		tx = tx.Where("nama ILIKE ?", "%"+q+"%")
	}
	tx.Order("id DESC").Find(&list)
	return list
}
func (r *Repository) GetReportCategories() []string {
	var cats []string
	r.db.Model(&models.Report{}).Distinct().Pluck("kategori", &cats)
	return cats
}

// ─── Master Data ──────────────────────────────────────────────────
func (r *Repository) FindMasterData(kategori, q string) []models.MasterData {
	var list []models.MasterData
	tx := r.db
	if kategori != "" && kategori != "Semua" {
		tx = tx.Where("kategori = ?", kategori)
	}
	if q != "" {
		tx = tx.Where("nama ILIKE ? OR kode ILIKE ?", "%"+q+"%", "%"+q+"%")
	}
	tx.Order("kategori ASC, kode ASC").Find(&list)
	return list
}
func (r *Repository) GetMasterCategories() []string {
	var cats []string
	r.db.Model(&models.MasterData{}).Distinct().Pluck("kategori", &cats)
	return cats
}
func (r *Repository) CreateMasterData(m *models.MasterData) error { return r.db.Create(m).Error }
func (r *Repository) UpdateMasterData(m *models.MasterData) error { return r.db.Save(m).Error }
func (r *Repository) DeleteMasterData(id uint) error              { return r.db.Delete(&models.MasterData{}, id).Error }

// ─── Settings ─────────────────────────────────────────────────────
func (r *Repository) FindSettings() []models.Setting {
	var list []models.Setting
	r.db.Order("grup ASC, urutan ASC").Find(&list)
	return list
}
func (r *Repository) GetSettingsByGroup(grup string) []models.Setting {
	var list []models.Setting
	r.db.Where("grup = ?", grup).Order("urutan ASC").Find(&list)
	return list
}
func (r *Repository) UpdateSetting(id uint, value string) error {
	return r.db.Model(&models.Setting{}).Where("id = ?", id).Update("value", value).Error
}

// ─── Activity Logs ────────────────────────────────────────────────
func (r *Repository) FindRecentActivities(limit int) []models.ActivityLog {
	var list []models.ActivityLog
	r.db.Preload("User").Order("id DESC").Limit(limit).Find(&list)
	return list
}

// ─── Status Updates ───────────────────────────────────────────────
func (r *Repository) UpdateQueueStatus(id uint, status string) error {
	return r.db.Model(&models.Queue{}).Where("id = ?", id).Update("status", status).Error
}
func (r *Repository) UpdateRegistrationStatus(id uint, status string) error {
	return r.db.Model(&models.Registration{}).Where("id = ?", id).Update("status", status).Error
}
func (r *Repository) UpdatePrescriptionStatus(id uint, status string) error {
	return r.db.Model(&models.Prescription{}).Where("id = ?", id).Update("status", status).Error
}
func (r *Repository) UpdateInvoicePayment(id uint) error {
	return r.db.Model(&models.Invoice{}).Where("id = ?", id).Update("status", "Lunas").Error
}
func (r *Repository) UpdateSurgeryStatus(id uint, status string) error {
	return r.db.Model(&models.Surgery{}).Where("id = ?", id).Update("status", status).Error
}
func (r *Repository) CreateEmergencyCase(e *models.EmergencyCase) error { return r.db.Create(e).Error }
func (r *Repository) CreateRegistration(r2 *models.Registration) error { return r.db.Create(r2).Error }
func (r *Repository) CreateQueue(q *models.Queue) error                { return r.db.Create(q).Error }
func (r *Repository) UpdateSEPStatus(claimID uint, status string) error {
	return r.db.Model(&models.BPJSClaim{}).Where("id = ?", claimID).Update("status", status).Error
}

// ─── SatuSehat Mappings ─────────────────────────────────────────
func (r *Repository) FindSatuSehatMapping(localType string, localID uint) (models.SatuSehatMapping, error) {
	var m models.SatuSehatMapping
	err := r.db.Where("local_type = ? AND local_id = ?", localType, localID).First(&m).Error
	return m, err
}
func (r *Repository) FindSatuSehatMappingsByFHIRType(fhirType string) []models.SatuSehatMapping {
	var list []models.SatuSehatMapping
	r.db.Where("fhir_type = ?", fhirType).Find(&list)
	return list
}
func (r *Repository) CreateSatuSehatMapping(m *models.SatuSehatMapping) error {
	return r.db.Create(m).Error
}
func (r *Repository) UpdateSatuSehatMapping(id uint, fhirID, status, response string) error {
	return r.db.Model(&models.SatuSehatMapping{}).Where("id = ?", id).Updates(map[string]interface{}{
		"fhir_id":  fhirID,
		"status":   status,
		"response": response,
	}).Error
}
func (r *Repository) GetSatuSehatSyncStats() map[string]int {
	var total, synced, failed int64
	r.db.Model(&models.SatuSehatMapping{}).Count(&total)
	r.db.Model(&models.SatuSehatMapping{}).Where("status = ?", "synced").Count(&synced)
	r.db.Model(&models.SatuSehatMapping{}).Where("status = ?", "failed").Count(&failed)
	return map[string]int{"total": int(total), "synced": int(synced), "failed": int(failed)}
}

// ─── SatuSehat Sync Logs ───────────────────────────────────────────
func (r *Repository) FindSyncLogs(resourceType string, limit int) []models.SatuSehatSyncLog {
	var list []models.SatuSehatSyncLog
	tx := r.db.Order("created_at DESC")
	if resourceType != "" && resourceType != "Semua" {
		tx = tx.Where("resource_type = ?", resourceType)
	}
	if limit <= 0 {
		limit = 50
	}
	tx.Limit(limit).Find(&list)
	return list
}
func (r *Repository) CountFailedSyncLogs() int64 {
	var count int64
	r.db.Model(&models.SatuSehatSyncLog{}).Where("status = ?", "failed").Count(&count)
	return count
}
func (r *Repository) RetrySyncLog(id uint) error {
	return r.db.Model(&models.SatuSehatSyncLog{}).Where("id = ?", id).Update("retry_count", gorm.Expr("retry_count + 1")).Error
}

// ─── BPJS Sync Logs ─────────────────────────────────────────────────
func (r *Repository) CreateBpjsSyncLogBatch(entries []map[string]interface{}) error {
	for _, e := range entries {
		log := models.BpjsSyncLog{
			ServiceName:     fmt.Sprintf("%v", e["serviceName"]),
			Endpoint:        fmt.Sprintf("%v", e["endpoint"]),
			RequestPayload:  fmt.Sprintf("%v", e["requestPayload"]),
			ResponsePayload: fmt.Sprintf("%v", e["responsePayload"]),
			Status:          fmt.Sprintf("%v", e["status"]),
			ErrorMessage:    fmt.Sprintf("%v", e["errorMessage"]),
		}
		if err := r.db.Create(&log).Error; err != nil {
			return err
		}
	}
	return nil
}

func (r *Repository) FindBpjsLogs(serviceName string, limit int) []models.BpjsSyncLog {
	var list []models.BpjsSyncLog
	tx := r.db.Order("created_at DESC")
	if serviceName != "" && serviceName != "Semua" {
		tx = tx.Where("service_name = ?", serviceName)
	}
	if limit <= 0 {
		limit = 50
	}
	tx.Limit(limit).Find(&list)
	return list
}

func (r *Repository) CountFailedBpjsLogs() int64 {
	var count int64
	r.db.Model(&models.BpjsSyncLog{}).Where("status = ?", "failed").Count(&count)
	return count
}

func (r *Repository) RetryBpjsLog(id uint) error {
	return r.db.Delete(&models.BpjsSyncLog{}, id).Error
}

// ─── Auth ──────────────────────────────────────────────────────────
func (r *Repository) Login(username, password string) (models.User, error) {
	var user models.User
	err := r.db.Where("username = ? AND password = ?", username, password).First(&user).Error
	return user, err
}

// ─── Admin — Users ──────────────────────────────────────────────
func (r *Repository) FindUsers(q string) []models.User {
	var list []models.User
	tx := r.db
	if q != "" { tx = tx.Where("nama ILIKE ? OR username ILIKE ?", "%"+q+"%", "%"+q+"%") }
	tx.Order("id ASC").Find(&list)
	return list
}
func (r *Repository) CreateUser(u *models.User) error { return r.db.Create(u).Error }
func (r *Repository) UpdateUser(id uint, vals map[string]interface{}) error { return r.db.Model(&models.User{}).Where("id = ?", id).Updates(vals).Error }
func (r *Repository) DeleteUser(id uint) error        { return r.db.Delete(&models.User{}, id).Error }
func (r *Repository) GetUser(id uint) (models.User, error) {
	var u models.User
	err := r.db.First(&u, id).Error
	return u, err
}

// ─── Admin — Roles ──────────────────────────────────────────────
func (r *Repository) FindRoles() []models.Role {
	var list []models.Role
	r.db.Preload("Permissions").Order("id ASC").Find(&list)
	return list
}
func (r *Repository) GetRole(id uint) (models.Role, error) {
	var role models.Role
	err := r.db.Preload("Permissions").First(&role, id).Error
	return role, err
}
func (r *Repository) CreateRole(role *models.Role) error { return r.db.Create(role).Error }
func (r *Repository) UpdateRole(role *models.Role) error { return r.db.Model(role).Updates(map[string]interface{}{"nama": role.Nama, "deskripsi": role.Deskripsi}).Error }
func (r *Repository) DeleteRole(id uint) error           { return r.db.Delete(&models.Role{}, id).Error }
func (r *Repository) SetRolePermissions(roleID uint, permIDs []uint) error {
	var role models.Role
	if err := r.db.First(&role, roleID).Error; err != nil { return err }
	var perms []models.Permission
	r.db.Find(&perms, permIDs)
	return r.db.Model(&role).Association("Permissions").Replace(&perms)
}

// ─── Admin — Permissions ───────────────────────────────────────
func (r *Repository) FindPermissions(module string) []models.Permission {
	var list []models.Permission
	tx := r.db
	if module != "" { tx = tx.Where("module = ?", module) }
	tx.Order("id ASC").Find(&list)
	return list
}

// ─── Admin — Activity Logs ──────────────────────────────────────
func (r *Repository) FindActivityLogs(module string, limit int) []models.ActivityLog {
	var list []models.ActivityLog
	tx := r.db.Preload("User")
	if module != "" { tx = tx.Where("module = ?", module) }
	tx.Order("id DESC").Limit(limit).Find(&list)
	return list
}
func (r *Repository) CountActivityByModule() []map[string]interface{} {
	var results []map[string]interface{}
	r.db.Model(&models.ActivityLog{}).Select("module, COUNT(*) as total").Group("module").Order("total DESC").Scan(&results)
	return results
}
func (r *Repository) LogActivity(log *models.ActivityLog) error {
	log.Waktu = time.Now().Format("15:04")
	return r.db.Create(log).Error
}

// ─── Admin — Database Backup ────────────────────────────────────
func (r *Repository) FindBackups() []models.DatabaseBackup {
	var list []models.DatabaseBackup
	r.db.Order("id DESC").Find(&list)
	return list
}
func (r *Repository) CreateBackup(b *models.DatabaseBackup) error { return r.db.Create(b).Error }
func (r *Repository) UpdateBackup(b *models.DatabaseBackup) error { return r.db.Save(b).Error }
func (r *Repository) DeleteBackup(id uint) error                  { return r.db.Delete(&models.DatabaseBackup{}, id).Error }

// ─── Dashboard ────────────────────────────────────────────────────
func (r *Repository) GetDashboardKPIs() map[string]interface{} {
	var patientTotal, igdCount, surgeryCount, labCount int64
	r.db.Model(&models.Registration{}).Count(&patientTotal)
	r.db.Model(&models.EmergencyCase{}).Count(&igdCount)
	r.db.Model(&models.Surgery{}).Where("status = ? OR status = ?", "Berlangsung", "Persiapan").Count(&surgeryCount)
	r.db.Model(&models.LabOrder{}).Where("status NOT IN ?", []string{"Selesai"}).Count(&labCount)

	var borTotal, borTerisi int64
	r.db.Model(&models.InpatientBed{}).Select("COALESCE(SUM(kapasitas),0)").Scan(&borTotal)
	r.db.Model(&models.InpatientBed{}).Select("COALESCE(SUM(terisi),0)").Scan(&borTerisi)

	bor := 0.0
	if borTotal > 0 {
		bor = float64(borTerisi) / float64(borTotal) * 100
	}

	return map[string]interface{}{
		"pasien_hari_ini":   patientTotal,
		"igd_aktif":         igdCount,
		"operasi_aktif":     surgeryCount,
		"lab_proses":        labCount,
		"bor":               bor,
		"bor_terisi":        borTerisi,
		"bor_kapasitas":     borTotal,
	}
}
