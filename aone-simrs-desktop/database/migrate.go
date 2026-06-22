package database

import (
	"log"
	"time"

	"aone-simrs-desktop/models"

	"gorm.io/gorm"
)

func Migrate() error {
	if DB == nil {
		return nil
	}
	if err := models.AutoMigrate(DB); err != nil {
		return err
	}
	log.Println("Database migration completed")

	seedIfEmpty(DB)
	return nil
}

func seedIfEmpty(db *gorm.DB) {
	var count int64
	db.Model(&models.User{}).Count(&count)
	if count > 0 {
		return
	}
	log.Println("Seeding initial data...")

	users := []models.User{
		{Nama: "dr. Dimas Nugraha", Username: "dimas", Password: "admin123", Role: "Direktur Medis", Spesialis: "Sp.PD", NoSTR: "12345"},
		{Nama: "dr. Andi Pratama", Username: "andi", Password: "123", Role: "Dokter", Spesialis: "Sp.PD", NoSTR: "21001"},
		{Nama: "dr. Sari Indah", Username: "sari", Password: "123", Role: "Dokter", Spesialis: "Sp.OG", NoSTR: "21002"},
		{Nama: "dr. Fajar Sidik", Username: "fajar", Password: "123", Role: "Dokter", Spesialis: "Sp.B", NoSTR: "21003"},
		{Nama: "dr. Lina Mariana", Username: "lina", Password: "123", Role: "Dokter", Spesialis: "Sp.A", NoSTR: "21004"},
		{Nama: "dr. Rudi Hartono", Username: "rudi", Password: "123", Role: "Dokter", Spesialis: "Sp.M", NoSTR: "21005"},
		{Nama: "dr. Yoga Prasetya", Username: "yoga", Password: "123", Role: "Dokter", Spesialis: "Sp.S", NoSTR: "21006"},
		{Nama: "dr. Indra Wirawan", Username: "indra", Password: "123", Role: "Dokter", Spesialis: "Sp.JP", NoSTR: "21007"},
		{Nama: "dr. Bayu Segara", Username: "bayu", Password: "123", Role: "Dokter", Spesialis: "Sp.THT-KL", NoSTR: "21008"},
		{Nama: "dr. Tari Kusuma", Username: "tari", Password: "123", Role: "Dokter", Spesialis: "Sp.KK", NoSTR: "21009"},
		{Nama: "dr. Hendra Gunawan", Username: "hendra", Password: "123", Role: "Dokter", Spesialis: "Sp.B (Ortho)", NoSTR: "21010"},
	}
	for _, u := range users {
		db.Where(models.User{Username: u.Username}).FirstOrCreate(&u)
	}

	polyclinics := []models.Polyclinic{
		{Nama: "Penyakit Dalam", Dokter: "dr. Andi Pratama, Sp.PD", Jadwal: "Sen-Jum 08:00-14:00", Kapasitas: 30, Status: "Buka"},
		{Nama: "Kandungan & Kebidanan", Dokter: "dr. Sari Indah, Sp.OG", Jadwal: "Sen-Sab 08:00-13:00", Kapasitas: 20, Status: "Buka"},
		{Nama: "Bedah Umum", Dokter: "dr. Fajar Sidik, Sp.B", Jadwal: "Sen-Jum 09:00-15:00", Kapasitas: 15, Status: "Buka"},
		{Nama: "Anak", Dokter: "dr. Lina Mariana, Sp.A", Jadwal: "Sen-Jum 08:00-14:00", Kapasitas: 25, Status: "Buka"},
		{Nama: "Mata", Dokter: "dr. Rudi Hartono, Sp.M", Jadwal: "Sen-Jum 08:00-12:00", Kapasitas: 20, Status: "Istirahat"},
		{Nama: "Saraf", Dokter: "dr. Yoga Prasetya, Sp.S", Jadwal: "Sen-Jum 10:00-16:00", Kapasitas: 15, Status: "Buka"},
		{Nama: "Jantung & Pembuluh Darah", Dokter: "dr. Indra Wirawan, Sp.JP", Jadwal: "Sen-Jum 09:00-14:00", Kapasitas: 18, Status: "Buka"},
		{Nama: "THT-KL", Dokter: "dr. Bayu Segara, Sp.THT-KL", Jadwal: "Sen-Jum 08:00-13:00", Kapasitas: 15, Status: "Istirahat"},
	}
	for _, p := range polyclinics {
		db.Where(models.Polyclinic{Nama: p.Nama}).FirstOrCreate(&p)
	}

	patients := []models.Patient{
		{NoRM: "01-23-45-01", Nama: "Slamet Riyadi", TglLahir: "12-03-1980", JenisKelamin: "L", Penjamin: "BPJS"},
		{NoRM: "01-23-45-02", Nama: "Ratna Dewi", TglLahir: "25-07-1992", JenisKelamin: "P", Penjamin: "BPJS"},
		{NoRM: "01-23-45-03", Nama: "Hendra Gunawan", TglLahir: "05-11-1975", JenisKelamin: "L", Penjamin: "Asuransi"},
		{NoRM: "01-23-45-04", Nama: "Siti Maesaroh", TglLahir: "18-09-1988", JenisKelamin: "P", Penjamin: "Umum"},
		{NoRM: "01-23-45-05", Nama: "Ahmad Fauzi", TglLahir: "30-06-1965", JenisKelamin: "L", Penjamin: "BPJS"},
		{NoRM: "01-23-45-06", Nama: "Dewi Sartika", TglLahir: "14-02-1995", JenisKelamin: "P", Penjamin: "BPJS"},
		{NoRM: "01-23-45-07", Nama: "Bambang Suprayitno", TglLahir: "22-08-1970", JenisKelamin: "L", Penjamin: "Asuransi"},
		{NoRM: "01-23-45-08", Nama: "Fitriani Lestari", TglLahir: "09-12-1982", JenisKelamin: "P", Penjamin: "BPJS"},
		{NoRM: "01-23-45-09", Nama: "Eko Prasetyo", TglLahir: "17-04-1978", JenisKelamin: "L", Penjamin: "Umum"},
		{NoRM: "01-23-45-10", Nama: "Winda Aprilia", TglLahir: "03-10-1998", JenisKelamin: "P", Penjamin: "BPJS"},
		{NoRM: "01-22-88-01", Nama: "Harianto", TglLahir: "08-08-1960", JenisKelamin: "L", Penjamin: "BPJS"},
		{NoRM: "01-22-89-01", Nama: "Kartini", TglLahir: "15-03-1990", JenisKelamin: "P", Penjamin: "BPJS"},
		{NoRM: "01-22-90-01", Nama: "Sukirman", TglLahir: "22-11-1985", JenisKelamin: "L", Penjamin: "BPJS"},
		{NoRM: "01-22-90-02", Nama: "Wati", TglLahir: "05-06-1993", JenisKelamin: "P", Penjamin: "BPJS"},
		{NoRM: "01-22-91-01", Nama: "Slamet H", TglLahir: "12-12-1958", JenisKelamin: "L", Penjamin: "BPJS"},
		{NoRM: "01-22-92-01", Nama: "Bayi Ny. Sari", TglLahir: "21-06-2026", JenisKelamin: "L", Penjamin: "BPJS"},
	}
	for _, p := range patients {
		db.Where(models.Patient{NoRM: p.NoRM}).FirstOrCreate(&p)
	}

	settings := []models.Setting{
		{Grup: "Identitas RS", Label: "Nama RS", Value: "RS AOne Pendidikan", Tipe: "text", Urutan: 1},
		{Grup: "Identitas RS", Label: "Tipe RS", Value: "A — Pendidikan", Tipe: "select", Urutan: 2},
		{Grup: "Identitas RS", Label: "Alamat", Value: "Jl. Kesehatan No. 1, Jakarta", Tipe: "text", Urutan: 3},
		{Grup: "BPJS Kesehatan", Label: "Cons ID", Value: "", Tipe: "text", Urutan: 1},
		{Grup: "BPJS Kesehatan", Label: "Cons Password", Value: "", Tipe: "password", Urutan: 2},
		{Grup: "BPJS Kesehatan", Label: "Secret Key", Value: "", Tipe: "password", Urutan: 3},
		{Grup: "BPJS Kesehatan", Label: "VClaim User Key", Value: "", Tipe: "text", Urutan: 4},
		{Grup: "BPJS Kesehatan", Label: "Antrean User Key", Value: "", Tipe: "text", Urutan: 5},
		{Grup: "BPJS Kesehatan", Label: "VClaim Base URL", Value: "https://mock-bpjs-server.local", Tipe: "text", Urutan: 6},
		{Grup: "BPJS Kesehatan", Label: "Antrean Base URL", Value: "https://mock-bpjs-server.local", Tipe: "text", Urutan: 7},
		{Grup: "BPJS Kesehatan", Label: "Mode Koneksi", Value: "Mock", Tipe: "select", Urutan: 8},
		{Grup: "BPJS Kesehatan", Label: "Auto Fingerprint", Value: "Ya", Tipe: "toggle", Urutan: 9},
		{Grup: "SatuSehat Kemenkes", Label: "Organization ID", Value: "10000001", Tipe: "text", Urutan: 1},
		{Grup: "SatuSehat Kemenkes", Label: "Client ID", Value: "PTfLCDyGTEv2Ra6OqBZTkdMJlxQfnGrToPv9fCGChXBCK5DQ", Tipe: "text", Urutan: 2},
		{Grup: "SatuSehat Kemenkes", Label: "Client Secret", Value: "Uyx2xZXeaG5M3CyedlkcQI63w1M2IF18hNLjIGMFW4s54mo5TOmv6Q3Xy5hv9f3L", Tipe: "text", Urutan: 3},
		{Grup: "SatuSehat Kemenkes", Label: "Environment", Value: "Sandbox", Tipe: "select", Urutan: 4},
		{Grup: "SatuSehat Kemenkes", Label: "Auto Sync Interval", Value: "15 menit", Tipe: "select", Urutan: 5},
		{Grup: "Umum", Label: "Bahasa", Value: "Bahasa Indonesia", Tipe: "select", Urutan: 1},
		{Grup: "Umum", Label: "Format Tanggal", Value: "DD-MM-YYYY", Tipe: "select", Urutan: 2},
	}
	for _, s := range settings {
		db.Where(models.Setting{Grup: s.Grup, Label: s.Label}).FirstOrCreate(&s)
	}

	masterData := []models.MasterData{
		{Kategori: "ICD-10", Kode: "E11.9", Nama: "Diabetes Mellitus Tipe 2 tanpa komplikasi", Status: "Aktif"},
		{Kategori: "ICD-10", Kode: "I10", Nama: "Hipertensi Esensial (Primer)", Status: "Aktif"},
		{Kategori: "ICD-10", Kode: "A90", Nama: "Demam Berdarah Dengue", Status: "Aktif"},
		{Kategori: "ICD-10", Kode: "I21.0", Nama: "STEMI anterior", Status: "Aktif"},
		{Kategori: "ICD-9", Kode: "47.01", Nama: "Laparoscopic cholecystectomy", Status: "Aktif"},
		{Kategori: "Obat", Kode: "OBT-001", Nama: "Metformin HCl 500mg Tab", Status: "Aktif"},
		{Kategori: "Obat", Kode: "OBT-002", Nama: "Insulin Aspart FlexPen 100 IU/mL", Status: "Aktif"},
		{Kategori: "Obat", Kode: "OBT-003", Nama: "Seftriakson Inj 1gr", Status: "Aktif"},
		{Kategori: "Tarif", Kode: "TRF-001", Nama: "Konsultasi Sp.PD (Kelas I)", Status: "Aktif"},
		{Kategori: "Tarif", Kode: "TRF-002", Nama: "Konsultasi Sp.OG (Kelas I)", Status: "Aktif"},
		{Kategori: "ICD-10", Kode: "R51", Nama: "Cephalgia (Sakit Kepala)", Status: "Aktif"},
	}
	for _, m := range masterData {
		db.Where(models.MasterData{Kode: m.Kode}).FirstOrCreate(&m)
	}

	drugStock := []models.DrugStock{
		{NamaObat: "Insulin Aspart FlexPen", Stok: 3, Minimal: 5, Satuan: "box"},
		{NamaObat: "Seftriakson Inj 1gr", Stok: 8, Minimal: 10, Satuan: "vial"},
		{NamaObat: "Digoxin Tab 0.25mg", Stok: 12, Minimal: 15, Satuan: "strip"},
		{NamaObat: "Ketorolac Inj 30mg", Stok: 6, Minimal: 10, Satuan: "ampul"},
		{NamaObat: "Metformin HCl 500mg", Stok: 45, Minimal: 20, Satuan: "strip"},
		{NamaObat: "Amlodipine Tab 10mg", Stok: 30, Minimal: 15, Satuan: "strip"},
		{NamaObat: "Salbutamol Nebulizer 0.5%", Stok: 18, Minimal: 10, Satuan: "botol"},
	}
	for _, d := range drugStock {
		db.Where(models.DrugStock{NamaObat: d.NamaObat}).FirstOrCreate(&d)
	}

	beds := []models.InpatientBed{
		{Bangsal: "Flamboyan A", Kelas: "I", Kapasitas: 8, Terisi: 6},
		{Bangsal: "Flamboyan B", Kelas: "II", Kapasitas: 12, Terisi: 10},
		{Bangsal: "Kenanga A", Kelas: "III", Kapasitas: 16, Terisi: 14},
		{Bangsal: "ICU", Kelas: "ICU", Kapasitas: 6, Terisi: 5},
		{Bangsal: "Perinatologi", Kelas: "NICU", Kapasitas: 8, Terisi: 6},
	}
	for _, b := range beds {
		db.Where(models.InpatientBed{Bangsal: b.Bangsal}).FirstOrCreate(&b)
	}

	satusehat := []models.SatuSehatSync{
		{Resource: "Encounter", Total: 142, Tersinkron: 138, Gagal: 4, LastSync: "10:32", Status: "Sync"},
		{Resource: "Condition", Total: 156, Tersinkron: 150, Gagal: 6, LastSync: "10:30", Status: "Sync"},
		{Resource: "Observation", Total: 312, Tersinkron: 298, Gagal: 14, LastSync: "10:28", Status: "Sync"},
		{Resource: "Procedure", Total: 67, Tersinkron: 65, Gagal: 2, LastSync: "10:25", Status: "Sync"},
		{Resource: "Medication", Total: 89, Tersinkron: 82, Gagal: 7, LastSync: "10:20", Status: "Pending"},
		{Resource: "Patient", Total: 89, Tersinkron: 89, Gagal: 0, LastSync: "10:35", Status: "Sync"},
	}
	for _, s := range satusehat {
		db.Where(models.SatuSehatSync{Resource: s.Resource}).FirstOrCreate(&s)
	}

	t := time.Now()
	registrations := []models.Registration{
		{NoAntrian: "A-01", PatientID: 1, TglDaftar: t, JamDaftar: "07:15", JenisPasien: "Baru", Penjamin: "BPJS", Poli: "Penyakit Dalam", Dokter: "dr. Andi Pratama, Sp.PD", DokterID: 2, Status: "Menunggu"},
		{NoAntrian: "B-01", PatientID: 2, TglDaftar: t, JamDaftar: "07:22", JenisPasien: "Lama", Penjamin: "BPJS", Poli: "Kandungan", Dokter: "dr. Sari Indah, Sp.OG", DokterID: 3, Status: "Check-in"},
		{NoAntrian: "C-01", PatientID: 3, TglDaftar: t, JamDaftar: "07:30", JenisPasien: "Lama", Penjamin: "Asuransi", Poli: "Bedah", Dokter: "dr. Fajar Sidik, Sp.B", DokterID: 4, Status: "Terdaftar"},
		{NoAntrian: "D-01", PatientID: 4, TglDaftar: t, JamDaftar: "07:40", JenisPasien: "Baru", Penjamin: "Umum", Poli: "Anak", Dokter: "dr. Lina Mariana, Sp.A", DokterID: 5, Status: "Menunggu"},
		{NoAntrian: "E-01", PatientID: 5, TglDaftar: t, JamDaftar: "07:45", JenisPasien: "Lama", Penjamin: "BPJS", Poli: "Mata", Dokter: "dr. Rudi Hartono, Sp.M", DokterID: 6, Status: "Selesai"},
		{NoAntrian: "A-02", PatientID: 8, TglDaftar: t, JamDaftar: "08:10", JenisPasien: "Lama", Penjamin: "BPJS", Poli: "Penyakit Dalam", Dokter: "dr. Andi Pratama, Sp.PD", DokterID: 2, Status: "Menunggu"},
	}
	for _, r := range registrations {
		db.Where(models.Registration{NoAntrian: r.NoAntrian, TglDaftar: t}).FirstOrCreate(&r)
	}

	now := t.Format("15:04")
	logs := []models.ActivityLog{
		{Tipe: "Admisi", Deskripsi: "Slamet Riyadi terdaftar Poli Penyakit Dalam", UserID: 1, Waktu: "07:15"},
		{Tipe: "SEP", Deskripsi: "Verifikasi SEP Ratna Dewi berhasil — Fingerprint match", UserID: 1, Waktu: "07:25"},
		{Tipe: "Tindakan", Deskripsi: "Kolesistektomi laparoskopi dimulai — OK 1", UserID: 4, Waktu: "08:00"},
		{Tipe: "Lab", Deskripsi: "Hasil lab CITO: Troponin I positif — Suparman", UserID: 7, Waktu: now},
		{Tipe: "Farmasi", Deskripsi: "Obat Metformin 500mg disiapkan untuk Budi Santoso", UserID: 1, Waktu: "08:15"},
		{Tipe: "SatuSehat", Deskripsi: "Sync FHIR: 6 resource berhasil (10:32)", UserID: 1, Waktu: "10:32"},
		{Tipe: "BPJS", Deskripsi: "Klaim INA-CBG atas nama Slamet H. disetujui", UserID: 1, Waktu: "10:00"},
	}
	for _, l := range logs {
		db.Where(models.ActivityLog{Deskripsi: l.Deskripsi}).FirstOrCreate(&l)
	}

	// ─── Permissions ──────────────────────────────────────────────
	type permDef struct{ Code, Nama, Deskripsi, Module string }
	permDefs := []permDef{
		{"admin.users.read", "Lihat Users", "Melihat daftar user", "Admin"},
		{"admin.users.create", "Buat User", "Menambahkan user baru", "Admin"},
		{"admin.users.edit", "Edit User", "Mengubah data user", "Admin"},
		{"admin.users.delete", "Hapus User", "Menghapus user", "Admin"},
		{"admin.roles.read", "Lihat Roles", "Melihat daftar role", "Admin"},
		{"admin.roles.edit", "Edit Roles", "Mengubah role/permissions", "Admin"},
		{"admin.activity.read", "Lihat Activity", "Melihat log aktivitas", "Admin"},
		{"admin.settings.read", "Lihat Settings", "Melihat pengaturan sistem", "Admin"},
		{"admin.settings.edit", "Edit Settings", "Mengubah pengaturan sistem", "Admin"},
		{"admin.backup.create", "Buat Backup", "Melakukan backup database", "Admin"},
		{"admin.backup.restore", "Restore Backup", "Melakukan restore database", "Admin"},
		{"admin.backup.read", "Lihat Backup", "Melihat daftar backup", "Admin"},
		{"pasien.read", "Lihat Pasien", "Melihat data pasien", "Pendaftaran"},
		{"pasien.create", "Daftar Pasien", "Mendaftarkan pasien baru", "Pendaftaran"},
		{"pasien.edit", "Edit Pasien", "Mengubah data pasien", "Pendaftaran"},
		{"antrian.read", "Lihat Antrian", "Melihat antrian poli", "Poli"},
		{"antrian.panggil", "Panggil Antrian", "Memanggil pasien", "Poli"},
		{"antrian.selesai", "Selesai Antrian", "Menyelesaikan antrian", "Poli"},
		{"medis.rm.read", "Lihat RM", "Melihat rekam medis", "Medis"},
		{"medis.rm.create", "Buat RM", "Membuat rekam medis baru", "Medis"},
		{"medis.resep", "Resep Obat", "Menulis resep obat", "Medis"},
		{"medis.tindakan", "Tindakan Medis", "Mencatat tindakan medis", "Medis"},
		{"lab.read", "Lihat Lab", "Melihat hasil laboratorium", "Lab"},
		{"lab.input", "Input Lab", "Memasukkan hasil lab", "Lab"},
		{"lab.verifikasi", "Verifikasi Lab", "Mengesahkan hasil lab", "Lab"},
		{"rad.read", "Lihat Radiologi", "Melihat hasil radiologi", "Radiologi"},
		{"rad.input", "Input Radiologi", "Memasukkan hasil radiologi", "Radiologi"},
		{"farmasi.read", "Lihat Farmasi", "Melihat data farmasi", "Farmasi"},
		{"farmasi.proses", "Proses Obat", "Memproses resep obat", "Farmasi"},
		{"billing.read", "Lihat Billing", "Melihat data billing", "Billing"},
		{"billing.bayar", "Bayar Invoice", "Memproses pembayaran", "Billing"},
		{"billing.batalkan", "Batalkan Invoice", "Membatalkan invoice", "Billing"},
		{"laporan.read", "Lihat Laporan", "Melihat laporan", "Laporan"},
		{"laporan.export", "Export Laporan", "Mengexport laporan", "Laporan"},
		{"master.read", "Lihat Master Data", "Melihat data master", "Master"},
		{"master.edit", "Edit Master Data", "Mengubah data master", "Master"},
		{"satusehat.read", "Lihat SatuSehat", "Melihat status sync", "SatuSehat"},
		{"satusehat.sync", "Sync SatuSehat", "Menjalankan sync manual", "SatuSehat"},
		{"bpjs.read", "Lihat BPJS Info", "Melihat info BPJS", "BPJS"},
		{"bpjs.sep", "Buat/Verifikasi SEP", "Membuat/verifikasi SEP", "BPJS"},
		{"bpjs.klaim", "Klaim BPJS", "Memproses klaim BPJS", "BPJS"},
	}
	permMap := map[string]uint{}
	for i, p := range permDefs {
		perm := models.Permission{Code: p.Code, Nama: p.Nama, Deskripsi: p.Deskripsi, Module: p.Module}
		db.Where(models.Permission{Code: p.Code}).FirstOrCreate(&perm)
		permMap[p.Code] = perm.ID
		// Update urutan
		db.Model(&models.Permission{}).Where("id = ?", perm.ID).Update("id", uint(i+100))
	}
	log.Printf("Seeded %d permissions", len(permDefs))

	// ─── Roles ────────────────────────────────────────────────────
	type roleDef struct{ Nama, Deskripsi string; Perms []string }
	roleDefs := []roleDef{
		{"Super Admin", "Akses penuh ke semua fitur sistem", func() []string {
			var all []string
			for _, p := range permDefs { all = append(all, p.Code) }
			return all
		}()},
		{"Admin RS", "Administrator rumah sakit", []string{
			"admin.users.read", "admin.users.create", "admin.users.edit",
			"admin.roles.read", "admin.activity.read",
			"admin.settings.read", "admin.settings.edit",
			"admin.backup.read", "admin.backup.create",
			"pasien.read", "pasien.create", "pasien.edit",
			"antrian.read", "antrian.panggil",
			"laporan.read", "laporan.export",
			"master.read", "master.edit",
			"satusehat.read", "satusehat.sync",
			"bpjs.read", "bpjs.sep",
		}},
		{"Dokter", "Tenaga medis — dokter", []string{
			"pasien.read", "medis.rm.read", "medis.rm.create", "medis.resep", "medis.tindakan",
			"antrian.read", "antrian.panggil", "antrian.selesai",
			"lab.read", "rad.read", "farmasi.read",
			"laporan.read",
		}},
		{"Perawat", "Tenaga perawat", []string{
			"pasien.read", "medis.rm.read", "antrian.read", "antrian.panggil",
			"lab.read", "rad.read",
		}},
		{"Laboratorium", "Petugas laboratorium", []string{
			"pasien.read", "lab.read", "lab.input", "lab.verifikasi",
		}},
		{"Radiologi", "Petugas radiologi", []string{
			"pasien.read", "rad.read", "rad.input",
		}},
		{"Farmasi", "Petugas farmasi", []string{
			"pasien.read", "farmasi.read", "farmasi.proses",
		}},
		{"Billing", "Petugas billing", []string{
			"pasien.read", "billing.read", "billing.bayar", "billing.batalkan",
			"bpjs.read", "bpjs.klaim",
		}},
		{"Pendaftaran", "Petugas pendaftaran", []string{
			"pasien.read", "pasien.create", "pasien.edit",
			"antrian.read", "bpjs.read",
		}},
	}
	for _, r := range roleDefs {
		role := models.Role{Nama: r.Nama, Deskripsi: r.Deskripsi}
		db.Where(models.Role{Nama: r.Nama}).FirstOrCreate(&role)
		// Associate permissions
		var perms []models.Permission
		db.Model(&models.Permission{}).Where("code IN ?", r.Perms).Find(&perms)
		db.Model(&role).Association("Permissions").Replace(&perms)
	}
	log.Printf("Seeded %d roles", len(roleDefs))

	log.Println("Seed data completed")
}
