package models

import (
	"time"

	"gorm.io/gorm"
)

type BaseModel struct {
	ID        uint           `gorm:"primarykey" json:"id"`
	CreatedAt time.Time      `json:"created_at"`
	UpdatedAt time.Time      `json:"updated_at"`
	DeletedAt gorm.DeletedAt `gorm:"index" json:"deleted_at,omitempty"`
}

type Patient struct {
	BaseModel
	NoRM        string `gorm:"uniqueIndex;size:20" json:"no_rm"`
	Nama        string `gorm:"size:150;not null" json:"nama"`
	TglLahir    string `gorm:"size:10" json:"tgl_lahir"`
	JenisKelamin string `gorm:"size:1" json:"jenis_kelamin"`
	Alamat      string `gorm:"size:255" json:"alamat"`
	NoTelp      string `gorm:"size:20" json:"no_telp"`
	Penjamin    string `gorm:"size:20" json:"penjamin"`
	NoBPJS      string `gorm:"size:30" json:"no_bpjs"`
}

type User struct {
	BaseModel
	Nama       string `gorm:"size:150;not null" json:"nama"`
	Username   string `gorm:"uniqueIndex;size:50" json:"username"`
	Password   string `gorm:"size:255" json:"-"`
	Role       string `gorm:"size:30" json:"role"`
	Spesialis  string `gorm:"size:100" json:"spesialis"`
	NoSTR      string `gorm:"size:30" json:"no_str"`
}

// UserInput is used for create/update via Wails binding
type UserInput struct {
	ID        uint   `json:"id"`
	Nama      string `json:"nama"`
	Username  string `json:"username"`
	Password  string `json:"password"`
	Role      string `json:"role"`
	Spesialis string `json:"spesialis"`
	NoStr     string `json:"noStr"`
}

type Registration struct {
	BaseModel
	NoAntrian   string    `gorm:"size:10" json:"no_antrian"`
	PatientID   uint      `json:"patient_id"`
	Patient     Patient   `gorm:"foreignKey:PatientID" json:"patient"`
	TglDaftar   time.Time `json:"tgl_daftar"`
	JamDaftar   string    `gorm:"size:5" json:"jam_daftar"`
	JenisPasien string    `gorm:"size:10" json:"jenis_pasien"`
	Penjamin    string    `gorm:"size:20" json:"penjamin"`
	Poli        string    `gorm:"size:100" json:"poli"`
	Dokter      string    `gorm:"size:100" json:"dokter"`
	DokterID    uint      `json:"dokter_id"`
	Status      string    `gorm:"size:20;default:Menunggu" json:"status"`
}

type Polyclinic struct {
	BaseModel
	Nama        string `gorm:"size:100;not null" json:"nama"`
	Dokter      string `gorm:"size:100" json:"dokter"`
	DokterID    uint   `json:"dokter_id"`
	Jadwal      string `gorm:"size:100" json:"jadwal"`
	Kapasitas   int    `json:"kapasitas"`
	Status      string `gorm:"size:20" json:"status"`
}

type Queue struct {
	BaseModel
	NoAntrian   string    `gorm:"size:10" json:"no_antrian"`
	PatientID   uint      `json:"patient_id"`
	Patient     Patient   `gorm:"foreignKey:PatientID" json:"patient"`
	NamaPasien  string    `gorm:"size:100" json:"nama_pasien"`   // for self-service
	Poli        string    `gorm:"size:100" json:"poli"`
	Dokter      string    `gorm:"size:100" json:"dokter"`
	Estimasi    string    `gorm:"size:5" json:"estimasi"`
	Status      string    `gorm:"size:20" json:"status"`
	WaktuPanggil *time.Time `json:"waktu_panggil"`
}

type EmergencyCase struct {
	BaseModel
	PatientID    uint    `json:"patient_id"`
	Patient      Patient `gorm:"foreignKey:PatientID" json:"patient"`
	Triase       string  `gorm:"size:10" json:"triase"`
	Diagnosis    string  `gorm:"size:255" json:"diagnosis"`
	WaktuMasuk   string  `gorm:"size:5" json:"waktu_masuk"`
	Dokter       string  `gorm:"size:100" json:"dokter"`
	DokterID     uint    `json:"dokter_id"`
	Status       string  `gorm:"size:30" json:"status"`
	TT           string  `gorm:"size:10" json:"tt"`
	Usia         string  `gorm:"size:10" json:"usia"`
}

type InpatientBed struct {
	BaseModel
	Bangsal    string `gorm:"size:50" json:"bangsal"`
	Kelas      string `gorm:"size:10" json:"kelas"`
	Kapasitas  int    `json:"kapasitas"`
	Terisi     int    `json:"terisi"`
}

type InpatientStay struct {
	BaseModel
	PatientID    uint           `json:"patient_id"`
	Patient      Patient        `gorm:"foreignKey:PatientID" json:"patient"`
	BedID        uint           `json:"bed_id"`
	Bed          InpatientBed   `gorm:"foreignKey:BedID" json:"bed"`
	Diagnosis    string         `gorm:"size:255" json:"diagnosis"`
	Dokter       string         `gorm:"size:100" json:"dokter"`
	DokterID     uint           `json:"dokter_id"`
	Masuk        time.Time      `json:"masuk"`
	Keluar       *time.Time     `json:"keluar"`
	LamaRawat    string         `gorm:"size:10" json:"lama_rawat"`
}

type Surgery struct {
	BaseModel
	OK             string    `gorm:"size:10" json:"ok"`
	PatientID      uint      `json:"patient_id"`
	Patient        Patient   `gorm:"foreignKey:PatientID" json:"patient"`
	Tindakan       string    `gorm:"size:255" json:"tindakan"`
	DokterBedah    string    `gorm:"size:100" json:"dokter_bedah"`
	DokterBedahID  uint      `json:"dokter_bedah_id"`
	DokterAnastesi string    `gorm:"size:100" json:"dokter_anastesi"`
	AnastesiID     uint      `json:"anastesi_id"`
	WaktuMulai     string    `gorm:"size:5" json:"waktu_mulai"`
	Estimasi       string    `gorm:"size:10" json:"estimasi"`
	Status         string    `gorm:"size:20" json:"status"`
	Prioritas      string    `gorm:"size:10" json:"prioritas"`
}

type MedicalRecord struct {
	BaseModel
	PatientID  uint    `json:"patient_id"`
	Patient    Patient `gorm:"foreignKey:PatientID" json:"patient"`
	NoRM       string  `gorm:"size:20" json:"no_rm"`
	Diagnosa   string  `gorm:"size:255" json:"diagnosa"`
	ICD10      string  `gorm:"size:10" json:"icd10"`
	Dokter     string  `gorm:"size:100" json:"dokter"`
	DokterID   uint    `json:"dokter_id"`
	Tanggal    string  `gorm:"size:10" json:"tanggal"`
	Jenis      string  `gorm:"size:20" json:"jenis"`
	Subjektif  string  `gorm:"type:text" json:"subjektif"`
	Objektif   string  `gorm:"type:text" json:"objektif"`
	Asesmen    string  `gorm:"type:text" json:"asesmen"`
	Rencana    string  `gorm:"type:text" json:"rencana"`
}

type LabOrder struct {
	BaseModel
	NoLab       string    `gorm:"size:20" json:"no_lab"`
	PatientID   uint      `json:"patient_id"`
	Patient     Patient   `gorm:"foreignKey:PatientID" json:"patient"`
	Jenis       string    `gorm:"size:20" json:"jenis"`
	Pemeriksaan string    `gorm:"size:255" json:"pemeriksaan"`
	Dokter      string    `gorm:"size:100" json:"dokter"`
	DokterID    uint      `json:"dokter_id"`
	TglOrder    string    `gorm:"size:10" json:"tgl_order"`
	Status      string    `gorm:"size:20" json:"status"`
	Prioritas   string    `gorm:"size:10" json:"prioritas"`
	Hasil       string    `gorm:"type:text" json:"hasil,omitempty"`
}

type RadiologyOrder struct {
	BaseModel
	PatientID   uint    `json:"patient_id"`
	Patient     Patient `gorm:"foreignKey:PatientID" json:"patient"`
	Modalitas   string  `gorm:"size:30" json:"modalitas"`
	Pemeriksaan string  `gorm:"size:255" json:"pemeriksaan"`
	Dokter      string  `gorm:"size:100" json:"dokter"`
	DokterID    uint    `json:"dokter_id"`
	TglOrder    string  `gorm:"size:10" json:"tgl_order"`
	Status      string  `gorm:"size:20" json:"status"`
	Prioritas   string  `gorm:"size:10" json:"prioritas"`
	Hasil       string  `gorm:"type:text" json:"hasil,omitempty"`
}

type Prescription struct {
	BaseModel
	NoResep    string  `gorm:"size:20" json:"no_resep"`
	PatientID  uint    `json:"patient_id"`
	Patient    Patient `gorm:"foreignKey:PatientID" json:"patient"`
	Obat       string  `gorm:"size:255" json:"obat"`
	Jumlah     int     `json:"jumlah"`
	Dokter     string  `gorm:"size:100" json:"dokter"`
	DokterID   uint    `json:"dokter_id"`
	Status     string  `gorm:"size:20" json:"status"`
	EFornas    bool    `json:"e_fornas"`
	Tgl        string  `gorm:"size:10" json:"tgl"`
}

type Invoice struct {
	BaseModel
	NoInvoice string  `gorm:"size:30" json:"no_invoice"`
	PatientID uint    `json:"patient_id"`
	Patient   Patient `gorm:"foreignKey:PatientID" json:"patient"`
	Jenis     string  `gorm:"size:20" json:"jenis"`
	Total     float64 `json:"total"`
	Penjamin  string  `gorm:"size:20" json:"penjamin"`
	Status    string  `gorm:"size:20" json:"status"`
	Tgl       string  `gorm:"size:10" json:"tgl"`
}

type BPJSClaim struct {
	BaseModel
	NoSEP      string  `gorm:"size:30;uniqueIndex" json:"no_sep"`
	PatientID  uint    `json:"patient_id"`
	Patient    Patient `gorm:"foreignKey:PatientID" json:"patient"`
	Diagnosa   string  `gorm:"size:255" json:"diagnosa"`
	ICD10      string  `gorm:"size:10" json:"icd10"`
	TglMasuk   string  `gorm:"size:10" json:"tgl_masuk"`
	TglKeluar  string  `gorm:"size:10" json:"tgl_keluar"`
	Tarif      float64 `json:"tarif"`
	Status     string  `gorm:"size:20" json:"status"`
	Catatan    string  `gorm:"size:255" json:"catatan"`
}

type SatuSehatSync struct {
	BaseModel
	Resource   string `gorm:"size:50" json:"resource"`
	Total      int    `json:"total"`
	Tersinkron int    `json:"tersinkron"`
	Gagal      int    `json:"gagal"`
	LastSync   string `gorm:"size:5" json:"last_sync"`
	Status     string `gorm:"size:20" json:"status"`
}

type Report struct {
	BaseModel
	Nama        string `gorm:"size:150" json:"nama"`
	Kategori    string `gorm:"size:30" json:"kategori"`
	TglGenerate string `gorm:"size:10" json:"tgl_generate"`
	Status      string `gorm:"size:20" json:"status"`
	FilePath    string `gorm:"size:255" json:"file_path"`
}

type MasterData struct {
	BaseModel
	Kategori string `gorm:"size:30;index" json:"kategori"`
	Kode     string `gorm:"size:20" json:"kode"`
	Nama     string `gorm:"size:255" json:"nama"`
	Status   string `gorm:"size:20;default:Aktif" json:"status"`
}

type Setting struct {
	BaseModel
	Grup    string `gorm:"size:50" json:"grup"`
	Label   string `gorm:"size:100" json:"label"`
	Value   string `gorm:"size:255" json:"value"`
	Tipe    string `gorm:"size:20" json:"tipe"`
	Urutan  int    `json:"urutan"`
}

type ActivityLog struct {
	BaseModel
	Tipe        string `gorm:"size:30" json:"tipe"`
	Deskripsi   string `gorm:"size:255" json:"deskripsi"`
	UserID      uint   `json:"user_id"`
	User        User   `gorm:"foreignKey:UserID" json:"user"`
	Waktu       string `gorm:"size:5" json:"waktu"`
	Module      string `gorm:"size:50" json:"module"`
	Aksi        string `gorm:"size:30" json:"aksi"`
	IPAddress   string `gorm:"size:50" json:"ip_address"`
}

type DrugStock struct {
	BaseModel
	NamaObat   string `gorm:"size:150" json:"nama_obat"`
	Stok       int    `json:"stok"`
	Minimal    int    `json:"minimal"`
	Satuan     string `gorm:"size:20" json:"satuan"`
}

type BPJSReferral struct {
	BaseModel
	NoRujukan    string `gorm:"size:30;uniqueIndex" json:"no_rujukan"`
	FaskesPerujuk string `gorm:"size:100" json:"faskes_perujuk"`
	Diagnosis    string `gorm:"size:255" json:"diagnosis"`
	TglMulai     string `gorm:"size:10" json:"tgl_mulai"`
	TglAkhir     string `gorm:"size:10" json:"tgl_akhir"`
	Status       string `gorm:"size:20" json:"status"`
}
type DoctorSlot struct {
	BaseModel
	Poli         string `gorm:"size:100" json:"poli"`
	Dokter       string `gorm:"size:100" json:"dokter"`
	DokterID     uint   `json:"dokter_id"`
	JamMulai     string `gorm:"size:5" json:"jam_mulai"`
	JamSelesai   string `gorm:"size:5" json:"jam_selesai"`
	SlotTersedia int    `json:"slot_tersedia"`
	SlotTerisi   int    `json:"slot_terisi"`
}
type SISRUTEAmbulance struct {
	BaseModel
	Nama          string `gorm:"size:150" json:"nama"`
	AsalRS        string `gorm:"size:100" json:"asal_rs"`
	DiagnosisAwal string `gorm:"size:255" json:"diagnosis_awal"`
	ETA           string `gorm:"size:5" json:"eta"`
	Jarak         string `gorm:"size:20" json:"jarak"`
	Status        string `gorm:"size:30" json:"status"`
	Progress      int    `json:"progress"`
}
type SatuSehatMapping struct {
	BaseModel
	LocalType  string `gorm:"size:30;index" json:"local_type"`  // patient, registration, encounter, etc.
	LocalID    uint   `gorm:"index" json:"local_id"`
	FHIRType   string `gorm:"size:30" json:"fhir_type"`        // Patient, Encounter, Observation, etc.
	FHIRID     string `gorm:"size:100" json:"fhir_id"`         // the Kemenkes FHIR ID
	ResourceID string `gorm:"size:100" json:"resource_id"`     // full URL or UUID
	Status     string `gorm:"size:20" json:"status"`           // synced, pending, failed
	Response   string `gorm:"type:text" json:"response,omitempty"`
}

type Permission struct {
	BaseModel
	Code        string `gorm:"uniqueIndex;size:50" json:"code"`
	Nama        string `gorm:"size:100" json:"nama"`
	Deskripsi   string `gorm:"size:255" json:"deskripsi"`
	Module      string `gorm:"size:50" json:"module"`
}

type Role struct {
	BaseModel
	Nama        string       `gorm:"uniqueIndex;size:50" json:"nama"`
	Deskripsi   string       `gorm:"size:255" json:"deskripsi"`
	Permissions []Permission `gorm:"many2many:role_permissions;" json:"permissions"`
}

type DatabaseBackup struct {
	BaseModel
	Filename  string `gorm:"size:255" json:"filename"`
	FileSize  int64  `json:"file_size"`
	FilePath  string `gorm:"size:500" json:"file_path"`
	Status    string `gorm:"size:20" json:"status"`
	ErrorMsg  string `gorm:"type:text" json:"error_msg"`
	CreatedBy uint   `json:"created_by"`
	SizeLabel string `gorm:"-" json:"size_label"`
}

type BpjsSyncLog struct {
	BaseModel
	ServiceName    string `gorm:"size:100;index" json:"service_name"`
	Endpoint       string `gorm:"size:255" json:"endpoint"`
	RequestPayload string `gorm:"type:text" json:"request_payload"`
	ResponsePayload string `gorm:"type:text" json:"response_payload"`
	Status         string `gorm:"size:20;index" json:"status"`
	ErrorMessage   string `gorm:"type:text" json:"error_message"`
}

type SatuSehatSyncLog struct {
	BaseModel
	ResourceType    string `gorm:"size:50;index" json:"resource_type"`
	InternalID      uint   `gorm:"index" json:"internal_id"`
	Payload         string `gorm:"type:text" json:"payload"`
	Status          string `gorm:"size:20" json:"status"`
	ErrorMessage    string `gorm:"type:text" json:"error_message"`
	RetryCount      int    `gorm:"default:0" json:"retry_count"`
	MaxRetry        int    `gorm:"default:3" json:"max_retry"`
	LastRetryAt     *time.Time `json:"last_retry_at,omitempty"`
}

func AutoMigrate(db *gorm.DB) error {
	return db.AutoMigrate(
		&Patient{},
		&User{},
		&Registration{},
		&Polyclinic{},
		&Queue{},
		&EmergencyCase{},
		&InpatientBed{},
		&InpatientStay{},
		&Surgery{},
		&MedicalRecord{},
		&LabOrder{},
		&RadiologyOrder{},
		&Prescription{},
		&Invoice{},
		&BPJSClaim{},
		&SatuSehatSync{},
		&Report{},
		&MasterData{},
		&Setting{},
		&ActivityLog{},
		&DrugStock{},
		&BPJSReferral{},
		&DoctorSlot{},
		&SISRUTEAmbulance{},
		&SatuSehatMapping{},
		&SatuSehatSyncLog{},
		&BpjsSyncLog{},
		&Permission{},
		&Role{},
		&DatabaseBackup{},
	)
}
