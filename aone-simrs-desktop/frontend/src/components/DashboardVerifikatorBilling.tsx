import React, { useState, useMemo, useRef, useEffect, useCallback } from 'react';
import {
  Search, Bell, User, Settings, ChevronDown, ArrowRight, RefreshCw,
  Clock, CheckCircle, AlertCircle, X, Filter, Printer, Download,
  Activity, HeartPulse, Stethoscope, Pill, BedDouble, Building,
  Calendar, CreditCard, DollarSign, FileText, Shield, Users,
  Hospital, Menu, Fingerprint, Globe, Server, ChevronRight,
  ChevronLeft, MoreHorizontal, Calculator, Percent,
  ClipboardList, Thermometer, Scissors, Link, ArrowUpDown,
  BarChart3, Syringe, Wifi, Database, Upload, Receipt, Microscope
} from 'lucide-react';

// ============================================================
// TYPES
// ============================================================
interface PasienAntrian {
  noRM: string;
  nama: string;
  tglLahir: string;
  poliklinik: string;
  dokter: string;
  asuransi: 'BPJS' | 'Asuransi Komersial' | 'Umum';
  statusBPJS: 'Terverifikasi' | 'Pending' | 'Tidak Aktif';
  waktuDaftar: string;
  prioritas: 'Biasa' | 'Prioritas' | 'Citra';
}

interface BillingItem {
  id: string;
  jenis: 'Tindakan Medis' | 'BMHP' | 'Kamar Rawat' | 'Laboratorium' | 'Radiologi' | 'Farmasi';
  kode: string;
  nama: string;
  jumlah: number;
  tarif: number;
  icd9cm?: string;
  dokter?: string;
}

interface BPJSVerifikasi {
  noSEP: string;
  statusSEP: 'Terbit Otomatis' | 'Manual' | 'Gagal';
  fingerprintStatus: 'Tervalidasi' | 'Validasi Ulang' | 'Gagal';
  noRujukan: string;
  pcare: string;
  tglRujukan: string;
  faskesPerujuk: string;
  vclaimTrustMark: boolean;
  jnsPeserta: string;
  hakKelas: string;
}

interface SatusehatSync {
  pasienID: string;
  praktisiID: string;
  encounter: { status: 'Synced' | 'Pending' | 'Failed'; lastSync: string; total: number };
  condition: { status: 'Synced' | 'Pending' | 'Failed'; lastSync: string; total: number };
  observation: { status: 'Synced' | 'Pending' | 'Failed'; lastSync: string; total: number };
  procedure: { status: 'Synced' | 'Pending' | 'Failed'; lastSync: string; total: number };
  medication: { status: 'Synced' | 'Pending' | 'Failed'; lastSync: string; total: number };
}

interface InacbgsClaim {
  diagnosis: string;
  diagnosisName: string;
  cbgGroup: string;
  subAcute: string;
  procedureCode: string;
  baseRate: number;
  topUp: number;
  totalClaim: number;
  selisih: number;
}

interface KamarRawat {
  bangsal: string;
  totalBed: number;
  terisi: number;
  bor: number;
  status: string;
}

// ============================================================
// MOCK DATA
// ============================================================
const MOCK_ANTRIAN: PasienAntrian[] = [
  { noRM: '2024-00101', nama: 'Ani Wijayanti', tglLahir: '15-03-1978', poliklinik: 'Jantung & Pembuluh Darah', dokter: 'dr. Andi Pratama Sp.PD', asuransi: 'BPJS', statusBPJS: 'Terverifikasi', waktuDaftar: '08:15', prioritas: 'Prioritas' },
  { noRM: '2024-00102', nama: 'Budi Santoso', tglLahir: '22-07-1965', poliklinik: 'Saraf', dokter: 'dr. Maya Anggraini Sp.S', asuransi: 'BPJS', statusBPJS: 'Terverifikasi', waktuDaftar: '08:30', prioritas: 'Biasa' },
  { noRM: '2024-00103', nama: 'Citra Dewi Lestari', tglLahir: '10-11-1992', poliklinik: 'Kandungan', dokter: 'dr. Rina Marlina Sp.OG', asuransi: 'Asuransi Komersial', statusBPJS: 'Tidak Aktif', waktuDaftar: '08:45', prioritas: 'Citra' },
  { noRM: '2024-00104', nama: 'Dian Pratiwi', tglLahir: '05-09-1985', poliklinik: 'Mata', dokter: 'dr. Agus Wibowo Sp.M', asuransi: 'BPJS', statusBPJS: 'Pending', waktuDaftar: '09:00', prioritas: 'Biasa' },
  { noRM: '2024-00105', nama: 'Edi Susanto', tglLahir: '30-01-1955', poliklinik: 'Penyakit Dalam', dokter: 'dr. Budi Hartono Sp.PD', asuransi: 'BPJS', statusBPJS: 'Terverifikasi', waktuDaftar: '09:15', prioritas: 'Biasa' },
  { noRM: '2024-00106', nama: 'Fitri Handayani', tglLahir: '12-06-1990', poliklinik: 'Anak', dokter: 'dr. Sari Dewi Sp.A', asuransi: 'Umum', statusBPJS: 'Tidak Aktif', waktuDaftar: '09:30', prioritas: 'Prioritas' },
  { noRM: '2024-00107', nama: 'Gunawan Hidayat', tglLahir: '18-12-1972', poliklinik: 'Bedah Umum', dokter: 'dr. Hadi Prasetyo Sp.B', asuransi: 'BPJS', statusBPJS: 'Terverifikasi', waktuDaftar: '09:45', prioritas: 'Biasa' },
  { noRM: '2024-00108', nama: 'Hesti Nurul Aini', tglLahir: '25-08-1982', poliklinik: 'THT', dokter: 'dr. Indra Lesmana Sp.THT', asuransi: 'BPJS', statusBPJS: 'Pending', waktuDaftar: '10:00', prioritas: 'Biasa' },
];

const MOCK_BILLING_ITEMS: BillingItem[] = [
  { id: 'B001', jenis: 'Tindakan Medis', kode: '88.72', nama: 'Diagnostic Ultrasound, Heart (Ekokardiografi)', jumlah: 1, tarif: 2500000, icd9cm: '88.72', dokter: 'dr. Andi Pratama Sp.PD' },
  { id: 'B002', jenis: 'Tindakan Medis', kode: '99.04', nama: 'Transfusi Packed Red Cell', jumlah: 2, tarif: 1750000, icd9cm: '99.04', dokter: 'dr. Andi Pratama Sp.PD' },
  { id: 'B003', jenis: 'BMHP', kode: 'BMHP-001', nama: 'Infusion Set + Three Way Stopcock', jumlah: 3, tarif: 185000 },
  { id: 'B004', jenis: 'BMHP', kode: 'BMHP-042', nama: 'Nebulizer Kit + Masker Dewasa', jumlah: 1, tarif: 95000 },
  { id: 'B005', jenis: 'BMHP', kode: 'BMHP-018', nama: 'Handscoon Steril No.7', jumlah: 10, tarif: 125000 },
  { id: 'B006', jenis: 'Laboratorium', kode: 'LAB-112', nama: 'Hematologi Lengkap + LED', jumlah: 1, tarif: 285000 },
  { id: 'B007', jenis: 'Laboratorium', kode: 'LAB-205', nama: 'Kimia Klinik: SGOT/SGPT/Ureum/Kreatinin/GDS/Elektrolit', jumlah: 1, tarif: 425000 },
  { id: 'B008', jenis: 'Laboratorium', kode: 'LAB-301', nama: 'Analisa Gas Darah (AGD)', jumlah: 1, tarif: 350000 },
  { id: 'B009', jenis: 'Radiologi', kode: 'RAD-015', nama: 'Foto Thorax AP/Lateral', jumlah: 1, tarif: 320000 },
  { id: 'B010', jenis: 'Farmasi', kode: 'FARM-001', nama: 'Furosemide Inj 10mg/ml (Furosemide Injeksi)', jumlah: 4, tarif: 215000 },
  { id: 'B011', jenis: 'Farmasi', kode: 'FARM-002', nama: 'Ceftriaxone Inj 1gr', jumlah: 6, tarif: 450000 },
  { id: 'B012', jenis: 'Farmasi', kode: 'FARM-003', nama: 'Digoxin Tab 0.25mg', jumlah: 10, tarif: 85000 },
];

const MOCK_BPJS: BPJSVerifikasi = {
  noSEP: '0123-2024-00098472',
  statusSEP: 'Terbit Otomatis',
  fingerprintStatus: 'Tervalidasi',
  noRujukan: 'Ruj-2024-11-87261',
  pcare: 'PC-24-11-087261',
  tglRujukan: '21-06-2024',
  faskesPerujuk: 'Puskesmas Kecamatan Sewon',
  vclaimTrustMark: true,
  jnsPeserta: 'PBI APBN (Penerima Bantuan Iuran)',
  hakKelas: 'Kelas 3 (Rawat Inap), Kelas 2 (Rawat Jalan)',
};

const MOCK_SATUSEHAT: SatusehatSync = {
  pasienID: 'P02419827612',
  praktisiID: 'PR-198276-001',
  encounter: { status: 'Synced', lastSync: '10:23:45', total: 1428 },
  condition: { status: 'Synced', lastSync: '10:23:42', total: 2156 },
  observation: { status: 'Synced', lastSync: '10:23:40', total: 8972 },
  procedure: { status: 'Synced', lastSync: '10:23:38', total: 987 },
  medication: { status: 'Pending', lastSync: '10:23:35', total: 1234 },
};

const MOCK_INACBGS: InacbgsClaim = {
  diagnosis: 'I50.9',
  diagnosisName: 'Gagal Jantung Kongestif (Congestive Heart Failure)',
  cbgGroup: 'A-4-16-I',
  subAcute: 'I-4-16-II',
  procedureCode: '73.61',
  baseRate: 8750000,
  topUp: 1250000,
  totalClaim: 10000000,
  selisih: 1250000,
};

const MOCK_KAMAR: KamarRawat[] = [
  { bangsal: 'ICU', totalBed: 12, terisi: 11, bor: 91.7, status: 'Kritis' },
  { bangsal: 'ICCU', totalBed: 8, terisi: 8, bor: 100.0, status: 'Penuh' },
  { bangsal: 'NICU', totalBed: 15, terisi: 12, bor: 80.0, status: 'Padat' },
  { bangsal: 'PICU', totalBed: 8, terisi: 6, bor: 75.0, status: 'Stabil' },
  { bangsal: 'VIP', totalBed: 20, terisi: 16, bor: 80.0, status: 'Padat' },
  { bangsal: 'Kelas 1', totalBed: 30, terisi: 22, bor: 73.3, status: 'Stabil' },
  { bangsal: 'Kelas 2', totalBed: 40, terisi: 28, bor: 70.0, status: 'Stabil' },
  { bangsal: 'Kelas 3', totalBed: 80, terisi: 62, bor: 77.5, status: 'Padat' },
];

// ============================================================
// UTILITY FUNCTIONS
// ============================================================
const formatRupiah = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(val);

const formatCompactRupiah = (val: number) => {
  if (val >= 1000000) return `Rp${(val / 1000000).toFixed(1)}jt`;
  if (val >= 1000) return `Rp${(val / 1000).toFixed(0)}rb`;
  return `Rp${val}`;
};

const cls = (...classes: (string | false | undefined | null)[]) => classes.filter(Boolean).join(' ');

const statusBPJSWarna = (s: string) => {
  switch (s) {
    case 'Terverifikasi': return 'bg-emerald-50 text-emerald-700 border-emerald-200/50';
    case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-200/50';
    case 'Tidak Aktif': return 'bg-rose-50 text-rose-700 border-rose-200/50';
    default: return 'bg-slate-50 text-slate-600 border-slate-200/50';
  }
};

const statusSyncWarna = (s: string) => {
  switch (s) {
    case 'Synced': return 'text-emerald-600';
    case 'Pending': return 'text-amber-500';
    case 'Failed': return 'text-rose-500';
    default: return 'text-slate-400';
  }
};

const statusSyncBg = (s: string) => {
  switch (s) {
    case 'Synced': return 'bg-emerald-50 text-emerald-700 border-emerald-200/50';
    case 'Pending': return 'bg-amber-50 text-amber-700 border-amber-200/50';
    case 'Failed': return 'bg-rose-50 text-rose-700 border-rose-200/50';
    default: return 'bg-slate-50 text-slate-600 border-slate-200/50';
  }
};

// ============================================================
// MAIN COMPONENT
// ============================================================
export default function DashboardVerifikatorBilling() {
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchModal, setShowSearchModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(MOCK_ANTRIAN[0]);
  const [activeTab, setActiveTab] = useState<'biaya' | 'pembayaran'>('biaya');
  const [isRefreshing, setIsRefreshing] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const searchModalRef = useRef<HTMLDivElement>(null);

  const totalBiaya = useMemo(() =>
    MOCK_BILLING_ITEMS.reduce((sum, item) => sum + item.tarif * item.jumlah, 0),
    []
  );

  const biayaPerJenis = useMemo(() => {
    const map = new Map<string, number>();
    MOCK_BILLING_ITEMS.forEach(item => {
      map.set(item.jenis, (map.get(item.jenis) || 0) + item.tarif * item.jumlah);
    });
    return Array.from(map.entries());
  }, []);

  const filteredAntrian = useMemo(() => {
    if (!searchQuery.trim()) return MOCK_ANTRIAN;
    const q = searchQuery.toLowerCase();
    return MOCK_ANTRIAN.filter(p =>
      p.nama.toLowerCase().includes(q) || p.noRM.toLowerCase().includes(q) || p.poliklinik.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  const totalSEPHariIni = 89;
  const totalPasienHariIni = 142;
  const pendapatanHariIni = 87500000;
  const borKeseluruhan = useMemo(() => {
    const totalBed = MOCK_KAMAR.reduce((s, k) => s + k.totalBed, 0);
    const totalTerisi = MOCK_KAMAR.reduce((s, k) => s + k.terisi, 0);
    return ((totalTerisi / totalBed) * 100).toFixed(1);
  }, []);

  // ⌘K keyboard shortcut handler
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearchModal(prev => !prev);
      }
      if (e.key === 'Escape') {
        setShowSearchModal(false);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => {
    if (showSearchModal && searchRef.current) {
      searchRef.current.focus();
    }
  }, [showSearchModal]);

  // Click outside to close search modal
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (searchModalRef.current && !searchModalRef.current.contains(e.target as Node)) {
        setShowSearchModal(false);
      }
    };
    if (showSearchModal) {
      document.addEventListener('mousedown', handler);
    }
    return () => document.removeEventListener('mousedown', handler);
  }, [showSearchModal]);

  const handleRefresh = useCallback(() => {
    setIsRefreshing(true);
    setTimeout(() => setIsRefreshing(false), 1200);
  }, []);

  const [currentTime, setCurrentTime] = useState(new Date());
  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  // ============================================================
  // SEARCH MODAL
  // ============================================================
  const SearchModal = () => {
    if (!showSearchModal) return null;
    const searchResults = searchQuery.trim()
      ? MOCK_ANTRIAN.filter(p =>
          p.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.noRM.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.poliklinik.toLowerCase().includes(searchQuery.toLowerCase())
        )
      : MOCK_ANTRIAN;

    return (
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-[15vh] bg-black/20 backdrop-blur-sm">
        <div ref={searchModalRef} className="w-full max-w-2xl bg-white/95 backdrop-blur-xl border border-slate-200/80 rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.12)] overflow-hidden transition-all duration-300">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-slate-100">
            <Search className="w-5 h-5 text-slate-400 flex-shrink-0" />
            <input
              ref={searchRef}
              type="text"
              placeholder="Cari pasien, no RM, poliklinik, atau dokter..."
              className="flex-1 bg-transparent border-none outline-none text-slate-800 placeholder-slate-400 text-base"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-slate-100 px-2.5 py-1.5 rounded-lg">
              <ArrowUpDown className="w-3 h-3" />
              <span>⌘K</span>
            </div>
          </div>
          <div className="max-h-80 overflow-y-auto p-2">
            {searchResults.map((p, i) => (
              <button
                key={p.noRM}
                onClick={() => { setSelectedPatient(p); setShowSearchModal(false); setSearchQuery(''); }}
                className="w-full flex items-center gap-4 px-4 py-3 rounded-xl hover:bg-slate-50 transition-all duration-150 text-left group"
              >
                <div className={cls(
                  'w-10 h-10 rounded-xl flex items-center justify-center text-sm font-semibold transition-all',
                  i === 0 ? 'bg-blue-100 text-blue-700' : i === 1 ? 'bg-emerald-100 text-emerald-700' : 'bg-slate-100 text-slate-600'
                )}>
                  {p.nama.split(' ').map(w => w[0]).slice(0, 2).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-slate-900 truncate">{p.nama}</span>
                    <span className={cls('text-[10px] font-medium px-1.5 py-0.5 rounded-md border', statusBPJSWarna(p.statusBPJS))}>
                      {p.statusBPJS}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-slate-500 mt-0.5">
                    <span>RM {p.noRM}</span>
                    <span>•</span>
                    <span>{p.poliklinik}</span>
                    <span>•</span>
                    <span>{p.dokter}</span>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-slate-500 transition-all -translate-x-1 group-hover:translate-x-0" />
              </button>
            ))}
          </div>
          <div className="px-5 py-2.5 bg-slate-50/80 border-t border-slate-100 text-xs text-slate-400 flex items-center gap-4">
            <span><kbd className="bg-slate-200/70 px-1.5 py-0.5 rounded text-[11px] font-mono">↑↓</kbd> Navigasi</span>
            <span><kbd className="bg-slate-200/70 px-1.5 py-0.5 rounded text-[11px] font-mono">ESC</kbd> Tutup</span>
            <span className="ml-auto">{searchResults.length} hasil</span>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  // NETWORK STATUS WIDGET
  // ============================================================
  const NetworkStatus = () => (
    <div className="flex items-center gap-4 text-[11px] font-medium">
      <div className="flex items-center gap-1.5 bg-emerald-50/80 px-2.5 py-1.5 rounded-lg border border-emerald-100/50">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
        <span className="text-emerald-700">Server: Online (0ms)</span>
      </div>
      <div className="flex items-center gap-1.5 bg-emerald-50/80 px-2.5 py-1.5 rounded-lg border border-emerald-100/50">
        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_6px_rgba(16,185,129,0.5)]" />
        <span className="text-emerald-700">BPJS VClaim: Connected</span>
      </div>
      <div className="flex items-center gap-1.5 bg-amber-50/80 px-2.5 py-1.5 rounded-lg border border-amber-100/50">
        <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_6px_rgba(245,158,11,0.5)]" />
        <span className="text-amber-700">SatuSehat: Syncing...</span>
      </div>
    </div>
  );

  // ============================================================
  // TOPBAR
  // ============================================================
  const Topbar = () => (
    <header className="sticky top-0 z-40 bg-white/70 backdrop-blur-md border-b border-slate-200/40 shadow-[0_8px_30px_rgb(0,0,0,0.015)]">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-indigo-700 flex items-center justify-center shadow-sm">
              <Hospital className="w-5 h-5 text-white" />
            </div>
            <div className="leading-tight">
              <div className="text-sm font-bold text-slate-900 tracking-tight">AOne SIMRS</div>
              <div className="text-[10px] text-slate-400 font-medium tracking-wide">RUMAH SAKIT PENDIDIKAN TIPE A</div>
            </div>
          </div>
          <div className="h-6 w-px bg-slate-200 mx-2" />
          <nav className="flex items-center gap-1">
            {['Dashboard', 'Registrasi', 'Billing', 'BPJS', 'Laporan'].map(item => (
              <button key={item} className={cls(
                'px-3.5 py-1.5 text-xs font-medium rounded-lg transition-all duration-200',
                item === 'Billing'
                  ? 'bg-blue-50 text-blue-700 border border-blue-200/50'
                  : 'text-slate-500 hover:text-slate-800 hover:bg-slate-100/60'
              )}>
                {item}
              </button>
            ))}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <NetworkStatus />
          <button
            onClick={() => setShowSearchModal(true)}
            className="flex items-center gap-2.5 bg-slate-100/70 hover:bg-slate-100 border border-slate-200/50 rounded-xl px-4 py-2 text-xs text-slate-500 transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] min-w-[240px]"
          >
            <Search className="w-3.5 h-3.5 text-slate-400" />
            <span className="flex-1 text-left">Cepat cari pasien, RM, atau resep...</span>
            <div className="flex items-center gap-1 text-[10px] text-slate-400 bg-slate-200/60 px-1.5 py-0.5 rounded-md">
              <kbd className="font-mono">⌘</kbd>
              <span>K</span>
            </div>
          </button>
          <button className="relative p-2 rounded-xl hover:bg-slate-100/80 transition-all duration-200 hover:scale-[1.05] active:scale-[0.95]">
            <Bell className="w-4.5 h-4.5 text-slate-500" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center shadow-sm">3</span>
          </button>
          <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-sm">
              AD
            </div>
            <div className="text-left leading-tight">
              <div className="text-xs font-medium text-slate-800">dr. Adi Nugroho</div>
              <div className="text-[10px] text-slate-400">Verifikator BPJS</div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </div>
      </div>
    </header>
  );

  // ============================================================
  // KARTU ANTRIAN
  // ============================================================
  const KartuAntrian = () => (
    <div className="col-span-12 lg:col-span-3 bg-white rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.015)] overflow-hidden transition-all duration-300 hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <Users className="w-4.5 h-4.5 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-800">Antrian Pasien</h2>
          <span className="text-[11px] font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-lg border border-blue-200/50">{filteredAntrian.length}</span>
        </div>
        <div className="flex items-center gap-1.5">
          <button className="p-1.5 rounded-lg hover:bg-slate-100 transition-all text-slate-400 hover:text-slate-600">
            <Filter className="w-3.5 h-3.5" />
          </button>
          <button onClick={handleRefresh} className="p-1.5 rounded-lg hover:bg-slate-100 transition-all text-slate-400 hover:text-slate-600">
            <RefreshCw className={cls('w-3.5 h-3.5 transition-transform', isRefreshing && 'animate-spin')} />
          </button>
        </div>
      </div>
      <div className="px-3 py-2">
        {filteredAntrian.map((p, i) => (
          <button
            key={p.noRM}
            onClick={() => setSelectedPatient(p)}
            className={cls(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 text-left mb-0.5',
              selectedPatient.noRM === p.noRM
                ? 'bg-blue-50/80 border border-blue-200/50 shadow-sm'
                : 'hover:bg-slate-50 border border-transparent',
              'hover:scale-[1.005] active:scale-[0.995]'
            )}
          >
            <div className={cls(
              'w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold transition-all',
              p.prioritas === 'Prioritas' ? 'bg-rose-100 text-rose-700' :
              p.prioritas === 'Citra' ? 'bg-amber-100 text-amber-700' :
              'bg-slate-100 text-slate-600'
            )}>
              {p.nama.split(' ').map(w => w[0]).slice(0, 2).join('')}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-medium text-slate-800 truncate">{p.nama}</span>
                {p.asuransi === 'BPJS' && (
                  <span className={cls('text-[9px] font-medium px-1 py-0.5 rounded-md border', statusBPJSWarna(p.statusBPJS))}>
                    {p.statusBPJS === 'Terverifikasi' ? '✓' : p.statusBPJS === 'Pending' ? '○' : '✗'}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                <span>{p.noRM.slice(-5)}</span>
                <span>•</span>
                <span>{p.poliklinik.split(' ')[0]}</span>
                <span>•</span>
                <span>{p.waktuDaftar}</span>
              </div>
            </div>
            <div className={cls(
              'w-1.5 h-1.5 rounded-full flex-shrink-0',
              p.statusBPJS === 'Terverifikasi' ? 'bg-emerald-500' :
              p.statusBPJS === 'Pending' ? 'bg-amber-400' : 'bg-slate-300'
            )} />
          </button>
        ))}
      </div>
      <div className="px-4 py-3 border-t border-slate-100 bg-slate-50/50">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
          <input
            type="text"
            placeholder="Cari pasien dalam antrian..."
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-3 py-2 text-xs text-slate-700 placeholder-slate-400 outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300 transition-all"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
          />
        </div>
      </div>
    </div>
  );

  // ============================================================
  // BILLING SPLIT VIEW
  // ============================================================
  const BillingSplitView = () => (
    <div className="col-span-12 lg:col-span-5 bg-white rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.015)] overflow-hidden transition-all duration-300 hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <Receipt className="w-4.5 h-4.5 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-800">Billing Aktif</h2>
        </div>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 bg-slate-100/70 rounded-lg hover:bg-slate-100 transition-all hover:scale-[1.02] active:scale-[0.98]">
            <Printer className="w-3 h-3" />
            Cetak
          </button>
          <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 transition-all hover:scale-[1.02] active:scale-[0.98] shadow-sm">
            <Download className="w-3 h-3" />
            E-Klaim
          </button>
        </div>
      </div>

      {/* Patient Info Bar */}
      <div className="px-5 py-3 bg-blue-50/40 border-b border-blue-100/30">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-100 flex items-center justify-center text-sm font-bold text-blue-700">
              {selectedPatient.nama.split(' ').map(w => w[0]).slice(0, 2).join('')}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-slate-800">{selectedPatient.nama}</span>
                <span className="text-[10px] bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-md border border-blue-200/50 font-medium">
                  RM {selectedPatient.noRM}
                </span>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-0.5">
                <span>{selectedPatient.poliklinik}</span>
                <span>•</span>
                <span>{selectedPatient.dokter}</span>
              </div>
            </div>
          </div>
          <div className="text-right">
            <div className="text-xl font-bold text-slate-900 tracking-tight">{formatCompactRupiah(totalBiaya)}</div>
            <div className="text-[10px] text-slate-400 font-medium">Total Biaya</div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-slate-100">
        <button
          onClick={() => setActiveTab('biaya')}
          className={cls(
            'flex-1 text-xs font-medium py-3 px-4 transition-all relative',
            activeTab === 'biaya' ? 'text-blue-700' : 'text-slate-400 hover:text-slate-600'
          )}
        >
          Akumulasi Biaya
          {activeTab === 'biaya' && <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-blue-600 rounded-full" />}
        </button>
        <button
          onClick={() => setActiveTab('pembayaran')}
          className={cls(
            'flex-1 text-xs font-medium py-3 px-4 transition-all relative',
            activeTab === 'pembayaran' ? 'text-emerald-700' : 'text-slate-400 hover:text-slate-600'
          )}
        >
          Pembayaran / Klaim BPJS
          {activeTab === 'pembayaran' && <span className="absolute bottom-0 left-4 right-4 h-0.5 bg-emerald-600 rounded-full" />}
        </button>
      </div>

      {/* Content */}
      <div className="overflow-y-auto max-h-[360px]">
        {activeTab === 'biaya' ? (
          <div className="divide-y divide-slate-50">
            {/* Summary by type */}
            <div className="grid grid-cols-5 gap-2 px-5 py-3 bg-slate-50/50">
              {biayaPerJenis.map(([jenis, total]) => (
                <div key={jenis} className="text-center">
                  <div className="text-[10px] text-slate-400 font-medium truncate">{jenis}</div>
                  <div className="text-xs font-bold text-slate-700 mt-0.5">{formatCompactRupiah(total)}</div>
                </div>
              ))}
            </div>
            {/* Items */}
            {MOCK_BILLING_ITEMS.map((item, i) => (
              <div key={item.id} className="flex items-center gap-3 px-5 py-2.5 hover:bg-slate-50/60 transition-all">
                <div className={cls(
                  'w-7 h-7 rounded-lg flex items-center justify-center',
                  item.jenis === 'Tindakan Medis' ? 'bg-violet-50 text-violet-600' :
                  item.jenis === 'BMHP' ? 'bg-amber-50 text-amber-600' :
                  item.jenis === 'Kamar Rawat' ? 'bg-cyan-50 text-cyan-600' :
                  item.jenis === 'Laboratorium' ? 'bg-rose-50 text-rose-600' :
                  item.jenis === 'Radiologi' ? 'bg-indigo-50 text-indigo-600' :
                  'bg-emerald-50 text-emerald-600'
                )}>
                  {item.jenis === 'Tindakan Medis' ? <Scissors className="w-3.5 h-3.5" /> :
                   item.jenis === 'BMHP' ? <Syringe className="w-3.5 h-3.5" /> :
                   item.jenis === 'Kamar Rawat' ? <BedDouble className="w-3.5 h-3.5" /> :
                   item.jenis === 'Laboratorium' ? <Microscope className="w-3.5 h-3.5" /> :
                   item.jenis === 'Radiologi' ? <Thermometer className="w-3.5 h-3.5" /> :
                   <Pill className="w-3.5 h-3.5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium text-slate-700 truncate">{item.nama}</span>
                    <span className="text-[9px] text-slate-400 bg-slate-100 px-1 py-0.5 rounded">{item.kode}</span>
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-slate-400 mt-0.5">
                    <span>{item.jenis}</span>
                    {item.icd9cm && <><span>•</span><span>ICD-9-CM: {item.icd9cm}</span></>}
                    <span>•</span>
                    <span>{item.jumlah}x</span>
                  </div>
                </div>
                <div className="text-right flex-shrink-0">
                  <div className="text-xs font-semibold text-slate-800">{formatRupiah(item.tarif * item.jumlah)}</div>
                  <div className="text-[10px] text-slate-400">{formatRupiah(item.tarif)}/item</div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="p-5 space-y-4">
            {/* BPJS Claim Status */}
            <div className="bg-emerald-50/60 border border-emerald-200/50 rounded-xl p-4">
              <div className="flex items-center gap-2 mb-3">
                <Shield className="w-4 h-4 text-emerald-600" />
                <span className="text-xs font-semibold text-emerald-800">Klaim INA-CBGs BPJS</span>
                <span className="text-[10px] font-medium bg-emerald-100 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200">Aktif</span>
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-400">Group CBG</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{MOCK_INACBGS.cbgGroup}</div>
                </div>
                <div>
                  <span className="text-slate-400">Sub-Acute</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{MOCK_INACBGS.subAcute}</div>
                </div>
                <div>
                  <span className="text-slate-400">Base Rate</span>
                  <div className="font-semibold text-slate-800 mt-0.5">{formatRupiah(MOCK_INACBGS.baseRate)}</div>
                </div>
                <div>
                  <span className="text-slate-400">Top-Up</span>
                  <div className="font-semibold text-emerald-600 mt-0.5">+ {formatRupiah(MOCK_INACBGS.topUp)}</div>
                </div>
              </div>
              <div className="mt-3 pt-3 border-t border-emerald-200/40 flex items-center justify-between">
                <span className="text-xs font-medium text-slate-500">Total Klaim</span>
                <span className="text-base font-bold text-slate-900">{formatRupiah(MOCK_INACBGS.totalClaim)}</span>
              </div>
            </div>

            {/* Payment Method */}
            <div>
              <div className="text-xs font-semibold text-slate-700 mb-2">Metode Pembayaran</div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'BPJS INA-CBGs', total: MOCK_INACBGS.baseRate, active: true, color: 'emerald' },
                  { label: 'Top-Up Asuransi', total: MOCK_INACBGS.topUp, active: true, color: 'blue' },
                  { label: 'Tunai / Out-of-Pocket', total: MOCK_INACBGS.selisih, active: true, color: 'amber' },
                ].map((m, i) => (
                  <div key={i} className={cls(
                    `bg-${m.color}-50/60 border border-${m.color}-200/40 rounded-xl p-3 text-center transition-all hover:scale-[1.02]`,
                    !m.active && 'opacity-50'
                  )}>
                    <div className={cls(`text-[10px] text-${m.color}-700 font-medium`)}>{m.label}</div>
                    <div className={cls(`text-sm font-bold text-${m.color}-800 mt-1`)}>{formatCompactRupiah(m.total)}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Total */}
            <div className="bg-slate-900 rounded-xl p-4 flex items-center justify-between">
              <div>
                <div className="text-[10px] text-slate-400 font-medium">TOTAL TAGIHAN</div>
                <div className="text-sm text-slate-300 mt-0.5">Termasuk BPJS + Top-Up + Tunai</div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white tracking-tight">{formatRupiah(totalBiaya)}</div>
                <div className={cls(
                  'text-[10px] font-medium mt-0.5',
                  MOCK_INACBGS.selisih >= 0 ? 'text-emerald-400' : 'text-rose-400'
                )}>
                  {MOCK_INACBGS.selisih >= 0 ? 'Surplus' : 'Defisit'} {formatCompactRupiah(Math.abs(MOCK_INACBGS.selisih))}
                </div>
              </div>
            </div>

            <button className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-3 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] shadow-sm">
              <Upload className="w-4 h-4" />
              Kirim Klaim BPJS VClaim
            </button>
          </div>
        )}
      </div>
    </div>
  );

  // ============================================================
  // BPJS VERIFICATION CARD
  // ============================================================
  const BPJSCard = () => (
    <div className="col-span-12 sm:col-span-6 lg:col-span-2 bg-white rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.015)] overflow-hidden transition-all duration-300 hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-100">
        <Fingerprint className="w-4 h-4 text-slate-500" />
        <h2 className="text-sm font-semibold text-slate-800">BPJS Kesehatan</h2>
        <span className="text-[10px] font-medium bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-full border border-emerald-200/50 ml-auto">VClaim ✓</span>
      </div>
      <div className="p-4 space-y-3">
        <div className="bg-slate-50/70 rounded-xl p-3">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-slate-400 font-medium">No. SEP</span>
            <span className={cls('text-[9px] font-medium px-1.5 py-0.5 rounded border', statusSyncBg(MOCK_BPJS.statusSEP === 'Terbit Otomatis' ? 'Synced' : 'Pending'))}>
              {MOCK_BPJS.statusSEP}
            </span>
          </div>
          <div className="text-xs font-semibold text-slate-800 font-mono">{MOCK_BPJS.noSEP}</div>
        </div>

        <div className="flex items-center gap-3 bg-emerald-50/60 border border-emerald-200/40 rounded-xl px-3 py-2.5">
          <div className="w-7 h-7 rounded-lg bg-emerald-100 flex items-center justify-center">
            <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
          </div>
          <div className="flex-1">
            <div className="text-[11px] font-semibold text-emerald-800">Fingerprint Tervalidasi</div>
            <div className="text-[9px] text-emerald-600">Cocok dengan data Frite BPJS</div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">No. Rujukan</span>
            <span className="font-medium text-slate-700 font-mono text-[10px]">{MOCK_BPJS.noRujukan}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">P-Care / HFIS</span>
            <span className="font-medium text-slate-700 font-mono text-[10px]">{MOCK_BPJS.pcare}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Faskes Perujuk</span>
            <span className="font-medium text-slate-700 text-[10px] text-right">{MOCK_BPJS.faskesPerujuk}</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-slate-400">Hak Kelas</span>
            <span className="font-medium text-slate-700 text-[10px] text-right">{MOCK_BPJS.hakKelas.split(',')[0]}</span>
          </div>
        </div>

        <div className="pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between text-[10px]">
            <span className="text-slate-400">Trust-Mark VClaim</span>
            {MOCK_BPJS.vclaimTrustMark ? (
              <span className="flex items-center gap-1 text-emerald-600 font-medium">
                <CheckCircle className="w-3 h-3" /> Connected
              </span>
            ) : (
              <span className="flex items-center gap-1 text-rose-500 font-medium">
                <AlertCircle className="w-3 h-3" /> Disconnected
              </span>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================================
  // SATUSEHAT MONITOR CARD
  // ============================================================
  const SatusehatCard = () => {
    const resources: { label: string; key: keyof SatusehatSync; icon: React.ReactNode }[] = [
      { label: 'Encounter (Kunjungan)', key: 'encounter', icon: <Activity className="w-3 h-3" /> },
      { label: 'Condition (Kondisi)', key: 'condition', icon: <HeartPulse className="w-3 h-3" /> },
      { label: 'Observation (Observasi)', key: 'observation', icon: <BarChart3 className="w-3 h-3" /> },
      { label: 'Procedure (Prosedur)', key: 'procedure', icon: <Scissors className="w-3 h-3" /> },
      { label: 'Medication (Obat)', key: 'medication', icon: <Pill className="w-3 h-3" /> },
    ];

    return (
      <div className="col-span-12 sm:col-span-6 lg:col-span-2 bg-white rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.015)] overflow-hidden transition-all duration-300 hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
        <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-100">
          <Globe className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-800">SatuSehat</h2>
          <span className="text-[10px] font-medium bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full border border-blue-200/50 ml-auto">FHIR HL7</span>
        </div>
        <div className="p-4 space-y-2.5">
          <div className="flex items-center justify-between bg-slate-50/70 rounded-lg px-3 py-2">
            <span className="text-[10px] text-slate-400">ID Pasien</span>
            <span className="text-[10px] font-mono font-medium text-slate-700">{MOCK_SATUSEHAT.pasienID}</span>
          </div>
          <div className="flex items-center justify-between bg-slate-50/70 rounded-lg px-3 py-2">
            <span className="text-[10px] text-slate-400">ID Praktisi</span>
            <span className="text-[10px] font-mono font-medium text-slate-700">{MOCK_SATUSEHAT.praktisiID}</span>
          </div>
          <div className="space-y-1 mt-3">
            {resources.map(r => {
              const data = MOCK_SATUSEHAT[r.key] as { status: string; lastSync: string; total: number };
              return (
                <div key={r.key} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-50 transition-all">
                  <div className={cls('w-6 h-6 rounded-lg flex items-center justify-center', statusSyncBg(data.status).split(' ')[0])}>
                    {r.icon}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-[10px] text-slate-500 truncate">{r.label}</div>
                    <div className={cls('text-[9px] font-medium', statusSyncWarna(data.status))}>
                      {data.status === 'Synced' ? '✓ Tersinkronisasi' : data.status === 'Pending' ? '○ Menunggu' : '✗ Gagal'}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] font-semibold text-slate-700">{data.total.toLocaleString()}</div>
                    <div className="text-[8px] text-slate-400">{data.lastSync}</div>
                  </div>
                </div>
              );
            })}
          </div>
          <button className="w-full flex items-center justify-center gap-1.5 text-[10px] font-medium text-blue-600 bg-blue-50/60 hover:bg-blue-50 py-2 rounded-lg transition-all hover:scale-[1.01] active:scale-[0.99] border border-blue-100/50">
            <RefreshCw className="w-3 h-3" /> Sinkronkan Semua Resource
          </button>
        </div>
      </div>
    );
  };

  // ============================================================
  // INA-CBGs SIMULATOR
  // ============================================================
  const InacbgsSimulator = () => (
    <div className="col-span-12 sm:col-span-6 lg:col-span-3 bg-white rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.015)] overflow-hidden transition-all duration-300 hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-100">
        <Calculator className="w-4 h-4 text-slate-500" />
        <h2 className="text-sm font-semibold text-slate-800">Simulasi Klaim INA-CBGs</h2>
      </div>
      <div className="p-4 space-y-3">
        <div>
          <label className="text-[10px] text-slate-400 font-medium block mb-1">Diagnosis (ICD-10)</label>
          <div className="bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-slate-800 flex items-center justify-between">
            {MOCK_INACBGS.diagnosis} - {MOCK_INACBGS.diagnosisName}
            <FileText className="w-3.5 h-3.5 text-slate-400" />
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-slate-400 font-medium block mb-1">CBG Group</label>
            <div className="bg-indigo-50/60 border border-indigo-200/40 rounded-xl px-3 py-2 text-xs font-bold text-indigo-800 font-mono">{MOCK_INACBGS.cbgGroup}</div>
          </div>
          <div>
            <label className="text-[10px] text-slate-400 font-medium block mb-1">Sub-Acute</label>
            <div className="bg-amber-50/60 border border-amber-200/40 rounded-xl px-3 py-2 text-xs font-bold text-amber-800 font-mono">{MOCK_INACBGS.subAcute}</div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-[10px] text-slate-400 font-medium block mb-1">ICD-9-CM (Prosedur)</label>
            <div className="bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-xs font-mono font-semibold text-slate-800">73.61</div>
          </div>
          <div>
            <label className="text-[10px] text-slate-400 font-medium block mb-1">Kelas Rawat</label>
            <select className="w-full bg-slate-50/70 border border-slate-200 rounded-xl px-3 py-2 text-xs font-medium text-slate-700 outline-none focus:ring-2 focus:ring-blue-100">
              <option>Kelas 3</option>
              <option>Kelas 2</option>
              <option>Kelas 1</option>
              <option>VIP</option>
            </select>
          </div>
        </div>

        {/* Result */}
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-4 mt-1">
          <div className="text-[10px] text-slate-400 font-medium mb-3">HASIL SIMULASI KLAIM</div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-300">Base Rate (Kelas 3)</span>
              <span className="text-xs font-semibold text-white">{formatRupiah(MOCK_INACBGS.baseRate)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-300">Top-Up Kelas</span>
              <span className="text-xs font-semibold text-emerald-400">+ {formatRupiah(MOCK_INACBGS.topUp)}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-slate-300">Prosedur Tambahan</span>
              <span className="text-xs font-semibold text-white">Rp 350.000</span>
            </div>
            <div className="pt-2 mt-2 border-t border-slate-700 flex items-center justify-between">
              <span className="text-xs font-medium text-slate-300">Estimasi Klaim</span>
              <span className="text-lg font-bold text-white">{formatRupiah(MOCK_INACBGS.totalClaim + 350000)}</span>
            </div>
          </div>
        </div>

        <div className="flex gap-2">
          <button className="flex-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-2.5 rounded-xl transition-all duration-200 hover:scale-[1.01] active:scale-[0.99] shadow-sm">
            Verifikasi Klaim
          </button>
          <button className="px-3 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-medium rounded-xl transition-all hover:scale-[1.01] active:scale-[0.99]">
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );

  // ============================================================
  // STATISTIK WIDGETS
  // ============================================================
  const StatistikWidget = () => (
    <div className="col-span-12 sm:col-span-6 lg:col-span-2 bg-white rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.015)] overflow-hidden transition-all duration-300 hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
      <div className="flex items-center gap-2.5 px-5 py-4 border-b border-slate-100">
        <BarChart3 className="w-4 h-4 text-slate-500" />
        <h2 className="text-sm font-semibold text-slate-800">Statistik Hari Ini</h2>
      </div>
      <div className="p-4 space-y-3">
        {[
          { label: 'Total Pendapatan', value: formatRupiah(pendapatanHariIni), icon: <DollarSign className="w-3.5 h-3.5" />, color: 'emerald', trend: 'up', trendVal: '+12.5%' },
          { label: 'Pasien Dilayani', value: totalPasienHariIni.toString(), icon: <Users className="w-3.5 h-3.5" />, color: 'blue', trend: 'up', trendVal: '+5.2%' },
          { label: 'SEP Terbit', value: totalSEPHariIni.toString(), icon: <FileText className="w-3.5 h-3.5" />, color: 'violet', trend: 'up', trendVal: '+8.1%' },
          { label: 'BOR Keseluruhan', value: `${borKeseluruhan}%`, icon: <BedDouble className="w-3.5 h-3.5" />, color: 'amber', trend: 'up', trendVal: '+2.3%' },
          { label: 'Rata-rata Kunjungan', value: '7.2/hari', icon: <Activity className="w-3.5 h-3.5" />, color: 'rose', trend: 'down', trendVal: '-1.1%' },
        ].map((s, i) => (
          <div key={i} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-slate-50 transition-all">
            <div className={cls(
              `w-8 h-8 rounded-xl bg-${s.color}-50 flex items-center justify-center text-${s.color}-600`
            )}>
              {s.icon}
            </div>
            <div className="flex-1">
              <div className="text-[10px] text-slate-400 font-medium">{s.label}</div>
              <div className="text-sm font-bold text-slate-800 mt-0.5">{s.value}</div>
            </div>
            <div className={cls(
              'text-[10px] font-medium flex items-center gap-0.5',
              s.trend === 'up' ? 'text-emerald-600' : 'text-rose-500'
            )}>
              {s.trend === 'up' ? '↑' : '↓'} {s.trendVal}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  // ============================================================
  // BED MANAGEMENT MINI
  // ============================================================
  const BedManagementMini = () => (
    <div className="col-span-12 lg:col-span-2 bg-white rounded-2xl border border-slate-200/60 shadow-[0_8px_30px_rgb(0,0,0,0.015)] overflow-hidden transition-all duration-300 hover:shadow-[0_12px_40px_rgb(0,0,0,0.03)]">
      <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <Building className="w-4 h-4 text-slate-500" />
          <h2 className="text-sm font-semibold text-slate-800">Rawat Inap</h2>
        </div>
        <span className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-lg">{borKeseluruhan}% BOR</span>
      </div>
      <div className="p-3 space-y-1.5">
        {MOCK_KAMAR.slice(0, 7).map(k => (
          <div key={k.bangsal} className="flex items-center gap-2.5 px-2.5 py-2 rounded-lg hover:bg-slate-50 transition-all">
            <div className={cls(
              'w-2 h-2 rounded-full flex-shrink-0',
              k.bor >= 90 ? 'bg-rose-400' : k.bor >= 75 ? 'bg-amber-400' : 'bg-emerald-400'
            )} />
            <span className="text-[11px] font-medium text-slate-600 w-10">{k.bangsal}</span>
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={cls(
                  'h-full rounded-full transition-all',
                  k.bor >= 90 ? 'bg-rose-400' : k.bor >= 75 ? 'bg-amber-400' : 'bg-emerald-400'
                )}
                style={{ width: `${k.bor}%` }}
              />
            </div>
            <span className="text-[10px] font-semibold text-slate-600 w-12 text-right">
              {k.terisi}/{k.totalBed}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  // ============================================================
  // MAIN RENDER
  // ============================================================
  return (
    <div className="min-h-screen bg-slate-50/50 text-slate-900 antialiased font-sans overflow-x-hidden">
      <Topbar />
      <SearchModal />

      <main className="p-6 max-w-[1600px] mx-auto">
        <div className="grid grid-cols-12 gap-5">
          <KartuAntrian />
          <BillingSplitView />
          <BPJSCard />
          <SatusehatCard />
          <StatistikWidget />
          <BedManagementMini />
          <InacbgsSimulator />
        </div>

        {/* Footer Micro */}
        <div className="flex items-center justify-between mt-6 pt-4 border-t border-slate-200/60">
          <div className="text-[10px] text-slate-400">
            <span className="font-medium text-slate-500">AOne SIMRS</span> v3.2.0 • RS Pendidikan Tipe A • Terakhir sinkron: {currentTime.toLocaleTimeString('id-ID')}
          </div>
          <div className="flex items-center gap-3 text-[10px] text-slate-400">
            <span className="flex items-center gap-1">
              <Database className="w-3 h-3" /> MySQL 8.0
            </span>
            <span className="flex items-center gap-1">
              <Server className="w-3 h-3" /> Wails v2.9
            </span>
            <span className="flex items-center gap-1">
              <HeartPulse className="w-3 h-3 text-rose-400" /> Siap Operasi
            </span>
          </div>
        </div>
      </main>
    </div>
  );
}
