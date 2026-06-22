package service

import (
	"encoding/json"
	"fmt"
	"os"
	"os/exec"
	"strconv"
	"time"
	"aone-simrs-desktop/bpjsbridge"
	"aone-simrs-desktop/database"
	"aone-simrs-desktop/models"
	"aone-simrs-desktop/repository"
	"aone-simrs-desktop/satusehat"
)

type Service struct {
	repo       *repository.Repository
	bridge     *bpjsbridge.Client
}

func New(repo *repository.Repository) *Service {
	bridgeURL := os.Getenv("BPJS_BRIDGE_URL")
	if bridgeURL == "" {
		bridgeURL = "http://127.0.0.1:4002/api/bpjs"
	}
	tenantID := os.Getenv("BPJS_TENANT_ID")
	if tenantID == "" {
		tenantID = "aone-dev"
	}
	bridge := bpjsbridge.New(bpjsbridge.Config{
		BaseURL:  bridgeURL,
		TenantID: tenantID,
	})
	return &Service{repo: repo, bridge: bridge}
}

func (s *Service) GetBpjsBridgeClient() *bpjsbridge.Client { return s.bridge }

// ─── Dashboard ─────────────────────────────────────────────────────
func (s *Service) GetDashboardKPIs() map[string]interface{} { return s.repo.GetDashboardKPIs() }
func (s *Service) GetRecentActivities() []models.ActivityLog { return s.repo.FindRecentActivities(10) }

// ─── Registrasi ────────────────────────────────────────────────────
func (s *Service) FindRegistrations(q, status string) []models.Registration {
	return s.repo.FindRegistrations(q, status)
}
func (s *Service) GetRegistrationStats() map[string]int64 { return s.repo.GetRegistrationStats() }
func (s *Service) UpdateRegistrationStatus(id uint, status string) error {
	return s.repo.UpdateRegistrationStatus(id, status)
}
func (s *Service) CreateRegistration(r *models.Registration) error { return s.repo.CreateRegistration(r) }

// ─── Antrian ───────────────────────────────────────────────────────
func (s *Service) FindQueues(poli, q string) []models.Queue { return s.repo.FindQueues(poli, q) }
func (s *Service) GetQueuePolis() []string                  { return s.repo.GetQueuePolis() }
func (s *Service) UpdateQueueStatus(id uint, status string) error {
	return s.repo.UpdateQueueStatus(id, status)
}

var poliPrefix = map[string]string{
	"Penyakit Dalam": "A", "Kandungan": "B", "Kandungan & Kebidanan": "B",
	"Bedah": "C", "Anak": "D", "Mata": "E", "Saraf": "F",
	"Jantung": "G", "Jantung & Pembuluh Darah": "G", "THT": "H", "THT-KL": "H",
	"Kulit & Kelamin": "I",
}

func (s *Service) CreateQueueEntry(nama, poli, dokter string) (models.Queue, error) {
	prefix := "X"
	if p, ok := poliPrefix[poli]; ok {
		prefix = p
	}
	existing := s.repo.FindQueues("Semua", "")
	maxNum := 0
	for _, q := range existing {
		if len(q.NoAntrian) >= 3 && q.NoAntrian[:1] == prefix {
			if n, err := strconv.Atoi(q.NoAntrian[2:]); err == nil && n > maxNum {
				maxNum = n
			}
		}
	}
	noAntrian := fmt.Sprintf("%s-%02d", prefix, maxNum+1)
	estimasi := time.Now().Add(30 * time.Minute).Format("15:04")

	queue := models.Queue{
		NoAntrian:  noAntrian,
		NamaPasien: nama,
		Poli:       poli,
		Dokter:     dokter,
		Estimasi:   estimasi,
		Status:     "Menunggu",
	}
	if err := s.repo.CreateQueue(&queue); err != nil {
		return queue, err
	}
	return queue, nil
}

// ─── Poliklinik ────────────────────────────────────────────────────
func (s *Service) FindPolyclinics(q string) []models.Polyclinic { return s.repo.FindPolyclinics(q) }

// ─── IGD ───────────────────────────────────────────────────────────
func (s *Service) FindEmergencyCases(triase, q string) []models.EmergencyCase {
	return s.repo.FindEmergencyCases(triase, q)
}
func (s *Service) CreateEmergencyCase(e *models.EmergencyCase) error { return s.repo.CreateEmergencyCase(e) }

// ─── Rawat Inap ────────────────────────────────────────────────────
func (s *Service) FindInpatientBeds() []models.InpatientBed { return s.repo.FindInpatientBeds() }
func (s *Service) FindInpatientStays(bedID uint, q string) []models.InpatientStay {
	return s.repo.FindInpatientStays(bedID, q)
}
func (s *Service) CreateInpatientStay(bedID uint, patientName, diagnosis, doctor string) (*models.InpatientStay, error) {
	return s.repo.CreateInpatientStay(bedID, patientName, diagnosis, doctor)
}
func (s *Service) DischargeInpatientStay(stayID uint) error { return s.repo.DischargeInpatientStay(stayID) }
func (s *Service) TransferInpatientBed(stayID, toBedID uint) error { return s.repo.TransferInpatientBed(stayID, toBedID) }

// ─── Kamar Operasi ─────────────────────────────────────────────────
func (s *Service) FindSurgeries(status, q string) []models.Surgery { return s.repo.FindSurgeries(status, q) }
func (s *Service) UpdateSurgeryStatus(id uint, status string) error {
	return s.repo.UpdateSurgeryStatus(id, status)
}

// ─── Rekam Medis ───────────────────────────────────────────────────
func (s *Service) FindMedicalRecords(jenis, q string) []models.MedicalRecord {
	return s.repo.FindMedicalRecords(jenis, q)
}

// ─── Laboratorium ──────────────────────────────────────────────────
func (s *Service) FindLabOrders(prioritas, q string) []models.LabOrder {
	return s.repo.FindLabOrders(prioritas, q)
}
func (s *Service) UpdateLabResult(id uint, hasil string) error { return s.repo.UpdateLabResult(id, hasil) }

// ─── Radiologi ─────────────────────────────────────────────────────
func (s *Service) FindRadiologyOrders(prioritas, q string) []models.RadiologyOrder {
	return s.repo.FindRadiologyOrders(prioritas, q)
}
func (s *Service) UpdateRadResult(id uint, hasil string) error { return s.repo.UpdateRadResult(id, hasil) }

// ─── Farmasi ───────────────────────────────────────────────────────
func (s *Service) FindPrescriptions(status, q string) []models.Prescription {
	return s.repo.FindPrescriptions(status, q)
}
func (s *Service) UpdatePrescriptionStatus(id uint, status string) error {
	return s.repo.UpdatePrescriptionStatus(id, status)
}
func (s *Service) FindDrugStockKritis() []models.DrugStock { return s.repo.FindDrugStockKritis() }

// ─── Billing ───────────────────────────────────────────────────────
func (s *Service) FindInvoices(status, q string) []models.Invoice { return s.repo.FindInvoices(status, q) }
func (s *Service) GetInvoiceSummary() map[string]float64          { return s.repo.GetInvoiceSummary() }
func (s *Service) UpdateInvoicePayment(id uint) error             { return s.repo.UpdateInvoicePayment(id) }

// ─── BPJS ──────────────────────────────────────────────────────────
func (s *Service) FindBPJSClaims(status, q string) []models.BPJSClaim {
	return s.repo.FindBPJSClaims(status, q)
}
func (s *Service) GetBPJSSummary() map[string]float64 { return s.repo.GetBPJSSummary() }
func (s *Service) FindBPJSReferrals(q string) []models.BPJSReferral {
	return s.repo.FindBPJSReferrals(q)
}
func (s *Service) CreateBPJSReferral(m *models.BPJSReferral) error { return s.repo.CreateBPJSReferral(m) }
func (s *Service) UpdateSEPStatus(claimID uint, status string) error {
	return s.repo.UpdateSEPStatus(claimID, status)
}

// ─── Doctor Slots ──────────────────────────────────────────────────
func (s *Service) FindDoctorSlots(poli, q string) []models.DoctorSlot {
	return s.repo.FindDoctorSlots(poli, q)
}

// ─── SISRUTE Ambulances ────────────────────────────────────────────
func (s *Service) FindSISRUTEAmbulances() []models.SISRUTEAmbulance {
	return s.repo.FindSISRUTEAmbulances()
}
func (s *Service) CreateSISRUTEAmbulance(m *models.SISRUTEAmbulance) error {
	return s.repo.CreateSISRUTEAmbulance(m)
}

// ─── SatuSehat ─────────────────────────────────────────────────────
func (s *Service) getSatuSehatCreds() (orgID, clientID, clientSecret, baseURL, authURL string) {
	// Priority: env var > DB settings > hardcoded sandbox defaults
	clientID = os.Getenv("SATUSEHAT_CLIENT_ID")
	clientSecret = os.Getenv("SATUSEHAT_CLIENT_SECRET")
	orgID = os.Getenv("SATUSEHAT_ORG_ID")
	baseURL = os.Getenv("SATUSEHAT_BASE_URL")
	authURL = os.Getenv("SATUSEHAT_AUTH_URL")

	if clientID == "" || clientSecret == "" {
		settings := s.repo.GetSettingsByGroup("SatuSehat Kemenkes")
		for _, set := range settings {
			switch set.Label {
			case "Organization ID":
				if orgID == "" {
					orgID = set.Value
				}
			case "Client ID":
				if clientID == "" {
					clientID = set.Value
				}
			case "Client Secret":
				if clientSecret == "" {
					clientSecret = set.Value
				}
			}
		}
	}
	if orgID == "" {
		orgID = "10000001"
	}
	if clientID == "" {
		clientID = "PTfLCDyGTEv2Ra6OqBZTkdMJlxQfnGrToPv9fCGChXBCK5DQ"
	}
	if clientSecret == "" {
		clientSecret = "Uyx2xZXeaG5M3CyedlkcQI63w1M2IF18hNLjIGMFW4s54mo5TOmv6Q3Xy5hv9f3L"
	}
	if baseURL == "" {
		baseURL = "https://api-satusehat-stg.dto.kemkes.go.id/fhir-r4/v1"
	}
	if authURL == "" {
		authURL = "https://api-satusehat-stg.dto.kemkes.go.id/oauth2/v1/accesstoken?grant_type=client_credentials"
	}
	return
}

func (s *Service) GetSatuSehatClient() *satusehat.SatuSehat {
	orgID, clientID, clientSecret, baseURL, authURL := s.getSatuSehatCreds()
	return satusehat.New(baseURL, authURL, clientID, clientSecret, orgID)
}

func (s *Service) GetSatuSehatAuthService() *satusehat.SatuSehatAuthService {
	auth := satusehat.NewAuthService()
	_, clientID, clientSecret, _, _ := s.getSatuSehatCreds()
	auth.SetCredentials(clientID, clientSecret)
	return auth
}

func (s *Service) GetSatuSehatHTTPClient() *satusehat.SatuSehatHTTPClient {
	orgID, _, _, baseURL, _ := s.getSatuSehatCreds()
	auth := s.GetSatuSehatAuthService()
	return satusehat.NewHTTPClient(baseURL, orgID, auth)
}
func (s *Service) FindSatuSehatSyncs() []models.SatuSehatSync { return s.repo.FindSatuSehatSyncs() }
func (s *Service) GetSatuSehatSummary() map[string]int        { return s.repo.GetSatuSehatSummary() }
func (s *Service) GetSatuSehatSyncStats() map[string]int      { return s.repo.GetSatuSehatSyncStats() }
func (s *Service) CreateSatuSehatMapping(m *models.SatuSehatMapping) error {
	return s.repo.CreateSatuSehatMapping(m)
}
func (s *Service) UpdateSatuSehatMapping(id uint, fhirID, status, response string) error {
	return s.repo.UpdateSatuSehatMapping(id, fhirID, status, response)
}
func (s *Service) GetSettingsByGroup(grup string) []models.Setting { return s.repo.GetSettingsByGroup(grup) }
func (s *Service) SatuSehatTestConnection() (map[string]interface{}, error) {
	return s.GetSatuSehatClient().TestConnection()
}
func (s *Service) GetSatuSehatSyncer() *satusehat.Syncer {
	cl := s.GetSatuSehatHTTPClient()
	log := satusehat.NewSyncLogWriter(database.DB)
	return satusehat.NewSyncer(cl, log)
}
func (s *Service) FindSyncLogs(resourceType string, limit int) []models.SatuSehatSyncLog {
	return s.repo.FindSyncLogs(resourceType, limit)
}
func (s *Service) CountFailedSyncLogs() int64 { return s.repo.CountFailedSyncLogs() }
func (s *Service) RetrySyncLog(id uint) error { return s.repo.RetrySyncLog(id) }

// ─── Auto-sync helpers (called via goroutine, non-blocking) ───────
func (s *Service) AutoSyncRegistration(regID uint, nik, nama, tglLahir, jk, noRM, practitionerNIK, poli, tglDaftar, jamDaftar string) {
	go func() {
		practitionerFHIRID := ""
		if practitionerNIK != "" {
			practitionerFHIRID, _ = s.GetSatuSehatSyncer().Practitioner.GetByNIK(practitionerNIK)
		}
		results := s.GetSatuSehatSyncer().SyncPatientRegistration(nik, nama, tglLahir, jk, noRM, practitionerFHIRID, poli, tglDaftar, jamDaftar)
		for _, r := range results {
			if r.Success {
				s.repo.CreateSatuSehatMapping(&models.SatuSehatMapping{
					LocalType: "registration", LocalID: regID,
					FHIRType: r.Resource, FHIRID: r.FHIRID, Status: "synced",
				})
			}
		}
	}()
}

func (s *Service) AutoSyncFinishEncounter(localType string, localID uint) {
	go func() {
		m, err := s.repo.FindSatuSehatMapping(localType, localID)
		if err != nil || m.FHIRType != "Encounter" || m.FHIRID == "" {
			return
		}
		s.GetSatuSehatSyncer().Encounter.Finish(m.FHIRID)
	}()
}

func (s *Service) AutoSyncLabResult(localType string, localID uint, patientFHIRID, encounterFHIRID, orderCode, orderName, resultValue, resultUnit, conclusion string) {
	go func() {
		s.GetSatuSehatSyncer().SyncLabResult(patientFHIRID, "", encounterFHIRID, orderCode, orderName, "", "", resultValue, resultUnit, conclusion)
	}()
}

// ─── Laporan ───────────────────────────────────────────────────────
func (s *Service) FindReports(kategori, q string) []models.Report { return s.repo.FindReports(kategori, q) }
func (s *Service) GetReportCategories() []string                  { return s.repo.GetReportCategories() }
func (s *Service) GetLaporanKunjungan() []map[string]interface{}  { return s.repo.GetLaporanKunjungan() }
func (s *Service) GetLaporanPenyakit() []map[string]interface{}   { return s.repo.GetLaporanPenyakit() }
func (s *Service) GetLaporanPendapatan() []map[string]interface{} { return s.repo.GetLaporanPendapatan() }

// ─── Master Data ───────────────────────────────────────────────────
func (s *Service) FindMasterData(kategori, q string) []models.MasterData {
	return s.repo.FindMasterData(kategori, q)
}
func (s *Service) GetMasterCategories() []string                       { return s.repo.GetMasterCategories() }
func (s *Service) CreateMasterData(m *models.MasterData) error         { return s.repo.CreateMasterData(m) }
func (s *Service) UpdateMasterData(m *models.MasterData) error         { return s.repo.UpdateMasterData(m) }
func (s *Service) DeleteMasterData(id uint) error                      { return s.repo.DeleteMasterData(id) }

// ─── Pengaturan ────────────────────────────────────────────────────
func (s *Service) FindSettings() []models.Setting { return s.repo.FindSettings() }
func (s *Service) UpdateSetting(id uint, value string) error { return s.repo.UpdateSetting(id, value) }

// ─── Patients ──────────────────────────────────────────────────────
func (s *Service) FindPatients(q string) []models.Patient      { return s.repo.FindPatients(q) }
func (s *Service) GetPatient(id uint) (models.Patient, error)  { return s.repo.GetPatient(id) }
func (s *Service) CreatePatient(p *models.Patient) error       { return s.repo.CreatePatient(p) }

// ─── BPJS Kesehatan ────────────────────────────────────────────────
func (s *Service) GetBpjsConfig() map[string]string {
	mode := os.Getenv("BPJS_MODE")
	if mode == "" {
		mode = "mock"
	}
	cfg := map[string]string{
		"mode":             mode,
		"consId":           os.Getenv("BPJS_CONS_ID"),
		"consPwd":          os.Getenv("BPJS_CONS_PWD"),
		"secretKey":        os.Getenv("BPJS_SECRET_KEY"),
		"vclaimBaseUrl":    os.Getenv("BPJS_VCLAIM_BASE_URL"),
		"vclaimUserKey":    os.Getenv("BPJS_VCLAIM_USER_KEY"),
		"antreanBaseUrl":   os.Getenv("BPJS_ANTREAN_BASE_URL"),
		"antreanUserKey":   os.Getenv("BPJS_ANTREAN_USER_KEY"),
		"bridgeBaseUrl":    os.Getenv("BPJS_BRIDGE_URL"),
		"tenantId":         os.Getenv("BPJS_TENANT_ID"),
	}
	// fallback to DB settings if env vars are empty
	if cfg["consId"] == "" || cfg["secretKey"] == "" {
		settings := s.repo.GetSettingsByGroup("BPJS Kesehatan")
		for _, set := range settings {
			switch set.Label {
			case "Cons ID":
				if cfg["consId"] == "" { cfg["consId"] = set.Value }
			case "Cons Password":
				if cfg["consPwd"] == "" { cfg["consPwd"] = set.Value }
			case "Secret Key":
				if cfg["secretKey"] == "" { cfg["secretKey"] = set.Value }
			case "VClaim User Key":
				if cfg["vclaimUserKey"] == "" { cfg["vclaimUserKey"] = set.Value }
			case "Antrean User Key":
				if cfg["antreanUserKey"] == "" { cfg["antreanUserKey"] = set.Value }
			case "VClaim Base URL":
				if cfg["vclaimBaseUrl"] == "" { cfg["vclaimBaseUrl"] = set.Value }
			case "Antrean Base URL":
				if cfg["antreanBaseUrl"] == "" { cfg["antreanBaseUrl"] = set.Value }
			}
		}
	}
	if cfg["consId"] == "" {
		cfg["consId"] = "00000"
	}
	if cfg["secretKey"] == "" {
		cfg["secretKey"] = "mockSecretKey"
	}
	if cfg["vclaimBaseUrl"] == "" {
		cfg["vclaimBaseUrl"] = "https://mock-bpjs-server.local"
	}
	if cfg["antreanBaseUrl"] == "" {
		cfg["antreanBaseUrl"] = "https://mock-bpjs-server.local"
	}
	if cfg["bridgeBaseUrl"] == "" {
		cfg["bridgeBaseUrl"] = "http://127.0.0.1:4002/api/bpjs"
	}
	if cfg["tenantId"] == "" {
		cfg["tenantId"] = "aone-dev"
	}
	return cfg
}

func (s *Service) LogBpjsSyncBatch(entries []map[string]interface{}) error {
	return s.repo.CreateBpjsSyncLogBatch(entries)
}

func (s *Service) FindBpjsLogs(serviceName string, limit int) []models.BpjsSyncLog {
	return s.repo.FindBpjsLogs(serviceName, limit)
}

func (s *Service) CountFailedBpjsLogs() int64 {
	return s.repo.CountFailedBpjsLogs()
}

func (s *Service) RetryBpjsLog(id uint) error {
	return s.repo.RetryBpjsLog(id)
}

// ─── BPJS Bridge API ──────────────────────────────────────────────
// These methods proxy requests to the BPJS Bridge Service,
// which handles tenant credential resolution + crypto + rate limiting.

func (s *Service) BpjsBridgeCallVClaim(method, path string, body interface{}) (string, error) {
	raw, err := s.bridge.CallVClaim(method, path, body)
	if err != nil {
		return "", err
	}
	return string(raw), nil
}

func (s *Service) BpjsBridgeCallAntrean(method, path string, body interface{}) (string, error) {
	raw, err := s.bridge.CallAntrean(method, path, body)
	if err != nil {
		return "", err
	}
	return string(raw), nil
}

// Convenience: Peserta (noKartu) via bridge
func (s *Service) BpjsBridgePesertaByNoKartu(noKartu, tglSEP string) (map[string]interface{}, error) {
	path := fmt.Sprintf("Peserta/nokartu/%s/tglSEP/%s", noKartu, tglSEP)
	raw, err := s.bridge.Get("vclaim", path)
	if err != nil {
		return nil, err
	}
	var result map[string]interface{}
	if err := json.Unmarshal(raw, &result); err != nil {
		return nil, fmt.Errorf("parse peserta response: %w", err)
	}
	return result, nil
}

// Convenience: SEP insert via bridge
func (s *Service) BpjsBridgeCreateSEP(sepData map[string]interface{}) (map[string]interface{}, error) {
	raw, err := s.bridge.Post("vclaim", "SEP/2.0/insert", sepData)
	if err != nil {
		return nil, err
	}
	var result map[string]interface{}
	if err := json.Unmarshal(raw, &result); err != nil {
		return nil, fmt.Errorf("parse sep response: %w", err)
	}
	return result, nil
}

// Convenience: Jadwal dokter via bridge
func (s *Service) BpjsBridgeJadwalDokter(kodePoli, tanggal string) (map[string]interface{}, error) {
	path := fmt.Sprintf("antrean/jadwal/dokter/%s/%s", kodePoli, tanggal)
	raw, err := s.bridge.Get("antrean", path)
	if err != nil {
		return nil, err
	}
	var result map[string]interface{}
	if err := json.Unmarshal(raw, &result); err != nil {
		return nil, fmt.Errorf("parse jadwal response: %w", err)
	}
	return result, nil
}

// Convenience: Ambil antrean via bridge
func (s *Service) BpjsBridgeAmbilAntrean(antreanData map[string]interface{}) (map[string]interface{}, error) {
	raw, err := s.bridge.Post("antrean", "antrean/add", antreanData)
	if err != nil {
		return nil, err
	}
	var result map[string]interface{}
	if err := json.Unmarshal(raw, &result); err != nil {
		return nil, fmt.Errorf("parse antrean response: %w", err)
	}
	return result, nil
}

// Convenience: Referensi diagnosa via bridge
func (s *Service) BpjsBridgeReferensiDiagnosa(kode string) (map[string]interface{}, error) {
	raw, err := s.bridge.Get("vclaim", fmt.Sprintf("referensi/diagnosa/%s", kode))
	if err != nil {
		return nil, err
	}
	var result map[string]interface{}
	if err := json.Unmarshal(raw, &result); err != nil {
		return nil, fmt.Errorf("parse diagnosa response: %w", err)
	}
	return result, nil
}

// Convenience: Referensi poli via bridge
func (s *Service) BpjsBridgeReferensiPoli(kode string) (map[string]interface{}, error) {
	raw, err := s.bridge.Get("vclaim", fmt.Sprintf("referensi/poli/%s", kode))
	if err != nil {
		return nil, err
	}
	var result map[string]interface{}
	if err := json.Unmarshal(raw, &result); err != nil {
		return nil, fmt.Errorf("parse poli response: %w", err)
	}
	return result, nil
}

// Bridge health check (calls the bridge root /health endpoint)
func (s *Service) BpjsBridgeHealth() (map[string]interface{}, error) {
	// Derive bridge root URL from the config base URL
	// e.g. http://127.0.0.1:4002/api/bpjs → http://127.0.0.1:4002/health
	raw, err := s.bridge.RawGet(s.bridgeBaseURL() + "/health")
	if err != nil {
		return nil, err
	}
	var result map[string]interface{}
	if err := json.Unmarshal(raw, &result); err == nil {
		return result, nil
	}
	return map[string]interface{}{"status": "ok"}, nil
}

// bridgeBaseURL returns the root URL of the bridge service
func (s *Service) bridgeBaseURL() string {
	cfg := s.GetBpjsConfig()
	url := cfg["bridgeBaseUrl"]
	if url != "" {
		return url
	}
	return "http://127.0.0.1:4002"
}

// ─── Admin — Users ──────────────────────────────────────────────
func (s *Service) FindUsers(q string) []models.User                { return s.repo.FindUsers(q) }
func (s *Service) GetUser(id uint) (models.User, error)            { return s.repo.GetUser(id) }
func (s *Service) CreateUser(in *models.UserInput) error {
	u := &models.User{
		Nama: in.Nama, Username: in.Username, Password: in.Password,
		Role: in.Role, Spesialis: in.Spesialis, NoSTR: in.NoStr,
	}
	return s.repo.CreateUser(u)
}
func (s *Service) UpdateUser(in *models.UserInput) error {
	m := map[string]interface{}{"nama": in.Nama, "username": in.Username, "role": in.Role, "spesialis": in.Spesialis, "no_str": in.NoStr}
	if in.Password != "" {
		m["password"] = in.Password
	}
	return s.repo.UpdateUser(in.ID, m)
}
func (s *Service) DeleteUser(id uint) error                        { return s.repo.DeleteUser(id) }

// ─── Admin — Roles ──────────────────────────────────────────────
func (s *Service) FindRoles() []models.Role                       { return s.repo.FindRoles() }
func (s *Service) GetRole(id uint) (models.Role, error)            { return s.repo.GetRole(id) }
func (s *Service) CreateRole(role *models.Role) error              { return s.repo.CreateRole(role) }
func (s *Service) UpdateRole(role *models.Role) error              { return s.repo.UpdateRole(role) }
func (s *Service) DeleteRole(id uint) error                        { return s.repo.DeleteRole(id) }
func (s *Service) SetRolePermissions(roleID uint, permIDs []uint) error {
	return s.repo.SetRolePermissions(roleID, permIDs)
}

// ─── Admin — Permissions ───────────────────────────────────────
func (s *Service) FindPermissions(module string) []models.Permission {
	return s.repo.FindPermissions(module)
}

// ─── Admin — Activity Logs ──────────────────────────────────────
func (s *Service) FindActivityLogs(module string, limit int) []models.ActivityLog {
	return s.repo.FindActivityLogs(module, limit)
}
func (s *Service) CountActivityByModule() []map[string]interface{} {
	return s.repo.CountActivityByModule()
}
func (s *Service) LogActivity(tipe, deskripsi, module, aksi string, userID uint) error {
	return s.repo.LogActivity(&models.ActivityLog{
		Tipe: tipe, Deskripsi: deskripsi, Module: module, Aksi: aksi, UserID: userID,
	})
}

// ─── Admin — Database Backup ────────────────────────────────────
func (s *Service) FindBackups() []models.DatabaseBackup { return s.repo.FindBackups() }
func (s *Service) DeleteBackup(id uint) error           { return s.repo.DeleteBackup(id) }
func (s *Service) CreateBackup() (*models.DatabaseBackup, error) {
	if database.DB == nil {
		return nil, fmt.Errorf("database not connected")
	}
	var db models.DatabaseBackup
	db.Status = "failed"

	// Get DB config
	sqlDB, err := database.DB.DB()
	if err != nil {
		db.ErrorMsg = err.Error()
		s.repo.CreateBackup(&db)
		return nil, fmt.Errorf("get sql db: %w", err)
	}
	dbi, err := sqlDB.Query("SELECT current_database(), inet_server_addr(), current_setting('port')")
	if err != nil {
		db.ErrorMsg = err.Error()
		s.repo.CreateBackup(&db)
		return nil, fmt.Errorf("get db info: %w", err)
	}
	defer dbi.Close()
	var dbName, dbHost, dbPort string
	if dbi.Next() { dbi.Scan(&dbName, &dbHost, &dbPort) }
	if dbHost == "" { dbHost = "127.0.0.1" }
	if dbPort == "" { dbPort = "5432" }

	filename := fmt.Sprintf("aone-simrs-backup-%s.sql", time.Now().Format("20060102_150405"))
	filepath := fmt.Sprintf("%s\\%s", os.TempDir(), filename)

	// Try pg_dump
	out, err := exec.Command("pg_dump", "--host", dbHost, "--port", dbPort, "--username", "postgres", "--no-password", dbName).CombinedOutput()
	if err != nil {
		db.ErrorMsg = fmt.Sprintf("pg_dump failed: %v — %s", err, string(out))
		s.repo.CreateBackup(&db)
		return nil, fmt.Errorf("%s", db.ErrorMsg)
	}

	if err := os.WriteFile(filepath, out, 0644); err != nil {
		db.ErrorMsg = fmt.Sprintf("backup write failed: %v", err)
		s.repo.CreateBackup(&db)
		return nil, fmt.Errorf("%s", db.ErrorMsg)
	}

	stat, _ := os.Stat(filepath)
	db.Filename = filename
	db.FilePath = filepath
	db.FileSize = stat.Size()
	db.Status = "success"
	db.SizeLabel = fmt.Sprintf("%.1f KB", float64(stat.Size())/1024)
	if e := s.repo.CreateBackup(&db); e != nil {
		return nil, e
	}
	return &db, nil
}

// ─── Auth ──────────────────────────────────────────────────────────
func (s *Service) Login(username, password string) (models.User, error) {
	return s.repo.Login(username, password)
}
