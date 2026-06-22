import React, { useState, useEffect, useRef, useMemo, useCallback, useReducer } from 'react';
import type { SessionUser } from '../App';
import {
  LayoutDashboard, Users, Receipt, Pill, BarChart3, Settings,
  Search, Bell, ChevronDown, Activity, HeartPulse, BedDouble, Building,
  Fingerprint, Shield, Globe, CheckCircle, AlertCircle, AlertTriangle,
  TrendingUp, TrendingDown, RefreshCw, Clock, FileText, DollarSign,
  Calendar, Plus, X, ChevronRight, Eye, Scissors, Syringe, Wifi, Menu, Droplets, Calculator, Database, ClipboardList, Printer, Moon, Sun, LogOut, Monitor, Radio
} from 'lucide-react';
import { MODULE_VIEWS } from '../views/ModuleViews';

function ClockDisplay({ className }: { className?: string }) {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 1000); return () => clearInterval(i); }, []);
  return <span className={className}>{t.toLocaleTimeString('id-ID')}</span>;
}
function ClockShort({ className }: { className?: string }) {
  const [t, setT] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setT(new Date()), 60000); return () => clearInterval(i); }, []);
  return <span className={className}>{t.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}</span>;
}

declare global {
  interface Window {
    runtime?: {
      WindowMinimise?: () => void;
      WindowMaximise?: () => void;
      WindowUnmaximise?: () => void;
      WindowClose?: () => void;
      WindowIsMaximised?: () => Promise<boolean>;
    };
  }
}

interface PatientVitals {
  id: string; name: string; noRM: string; age: number; gender: string;
  ward: string; bed: string; diagnosis: string; doctor: string;
  heartRate: number; systolicBP: number; diastolicBP: number;
  spo2: number; temperature: number;
  status: 'Stabil' | 'Warning' | 'Critical'; admitTime: string; bpjsVerified: boolean;
}
interface BedUnit { name: string; total: number; occupied: number; status: string; }
interface BPJSData { sepActive: number; sepToday: number; fingerprintMatch: number; fingerprintTotal: number; vclaimConnected: boolean; lastSync: string; }
interface SatusehatResource { name: string; fhirResource: string; synced: number; pending: number; failed: number; lastSync: string; status: string; }
interface ClinicalAlert { id: string; severity: string; patientName: string; message: string; time: string; acknowledged: boolean; }
interface Activity { id: string; type: string; description: string; time: string; user: string; }
type ViewType = 'dashboard' | 'registrasi' | 'antrian' | 'antrian_mandiri' | 'queue_display' | 'poliklinik' | 'igd' | 'ranap' | 'ok' | 'emr' | 'lab' | 'rad' | 'farmasi' | 'billing' | 'bpjs' | 'bpjs_antrian' | 'bpjs_logs' | 'satusehat' | 'laporan' | 'master' | 'pengaturan' | 'admin';

const MOCK_VITALS: PatientVitals[] = [
  { id: 'P001', name: 'Ny. Ani Wijayanti', noRM: '2024-0101', age: 47, gender: 'P', ward: 'ICU', bed: '03-A', diagnosis: 'Gagal Jantung Kongestif (I50.9)', doctor: 'dr. Andi Pratama Sp.PD', heartRate: 112, systolicBP: 85, diastolicBP: 55, spo2: 91, temperature: 37.8, status: 'Critical', admitTime: '3 jam', bpjsVerified: true },
  { id: 'P002', name: 'Tn. Budi Santoso', noRM: '2024-0102', age: 62, gender: 'L', ward: 'ICCU', bed: '07-B', diagnosis: 'STEMI Anterior (I21.0)', doctor: 'dr. Maya Anggraini Sp.JP', heartRate: 98, systolicBP: 110, diastolicBP: 70, spo2: 95, temperature: 37.2, status: 'Warning', admitTime: '2 jam', bpjsVerified: true },
  { id: 'P003', name: 'Ny. Citra Dewi', noRM: '2024-0103', age: 34, gender: 'P', ward: 'NICU', bed: '12-A', diagnosis: 'BBLR + Sepsis Neonatal (P36.9)', doctor: 'dr. Sari Dewi Sp.A', heartRate: 148, systolicBP: 52, diastolicBP: 32, spo2: 88, temperature: 38.5, status: 'Critical', admitTime: '5 jam', bpjsVerified: false },
  { id: 'P004', name: 'Tn. Dian Prasetyo', noRM: '2024-0104', age: 55, gender: 'L', ward: 'VIP', bed: '05', diagnosis: 'Diabetes Melitus T2 DM + Neuropati', doctor: 'dr. Budi Hartono Sp.PD', heartRate: 82, systolicBP: 130, diastolicBP: 80, spo2: 98, temperature: 36.6, status: 'Stabil', admitTime: '1 hr', bpjsVerified: true },
  { id: 'P005', name: 'An. Fitri Handayani', noRM: '2024-0105', age: 6, gender: 'P', ward: 'PICU', bed: '02-B', diagnosis: 'Pneumonia Berat (J15.9)', doctor: 'dr. Rina Marlina Sp.A', heartRate: 125, systolicBP: 92, diastolicBP: 58, spo2: 93, temperature: 38.1, status: 'Warning', admitTime: '4 jam', bpjsVerified: true },
  { id: 'P006', name: 'Tn. Gunawan Hidayat', noRM: '2024-0106', age: 71, gender: 'L', ward: 'Kelas 1', bed: '08', diagnosis: 'CKD Stage V + Hipertensi', doctor: 'dr. Hadi Prasetyo Sp.PD', heartRate: 76, systolicBP: 155, diastolicBP: 90, spo2: 96, temperature: 36.8, status: 'Stabil', admitTime: '6 jam', bpjsVerified: true },
];

const MOCK_BED: BedUnit[] = [
  { name: 'ICU', total: 12, occupied: 11, status: 'Kritis' },
  { name: 'ICCU', total: 8, occupied: 8, status: 'Penuh' },
  { name: 'NICU', total: 15, occupied: 12, status: 'Padat' },
  { name: 'PICU', total: 8, occupied: 6, status: 'Padat' },
  { name: 'VIP', total: 20, occupied: 16, status: 'Padat' },
  { name: 'Kelas 1', total: 30, occupied: 22, status: 'Normal' },
  { name: 'Kelas 2', total: 40, occupied: 27, status: 'Normal' },
  { name: 'Kelas 3', total: 80, occupied: 59, status: 'Normal' },
  { name: 'HCU', total: 6, occupied: 5, status: 'Padat' },
  { name: 'VK Bersalin', total: 8, occupied: 4, status: 'Normal' },
];

const MOCK_BPJS: BPJSData = { sepActive: 34, sepToday: 89, fingerprintMatch: 141, fingerprintTotal: 142, vclaimConnected: true, lastSync: '10:24:17' };

const MOCK_SATUSEHAT: SatusehatResource[] = [
  { name: 'Patient', fhirResource: 'Patient', synced: 2847, pending: 12, failed: 1, lastSync: '10:23:12', status: 'Synced' },
  { name: 'Encounter', fhirResource: 'Encounter', synced: 1428, pending: 5, failed: 0, lastSync: '10:23:10', status: 'Synced' },
  { name: 'Condition', fhirResource: 'Condition', synced: 2156, pending: 8, failed: 2, lastSync: '10:23:08', status: 'Syncing' },
  { name: 'Observation', fhirResource: 'Observation', synced: 8972, pending: 23, failed: 0, lastSync: '10:23:05', status: 'Synced' },
  { name: 'Procedure', fhirResource: 'Procedure', synced: 987, pending: 3, failed: 0, lastSync: '10:23:02', status: 'Synced' },
  { name: 'Medication', fhirResource: 'MedicationRequest', synced: 1234, pending: 15, failed: 1, lastSync: '10:22:58', status: 'Error' },
];

const MOCK_ALERTS: ClinicalAlert[] = [
  { id: 'A1', severity: 'Kritis', patientName: 'Citra Dewi', message: 'SpO2 turun 88% - Segera intervensi!', time: '2 menit', acknowledged: false },
  { id: 'A2', severity: 'Kritis', patientName: 'Ani Wijayanti', message: 'Tekanan darah 85/55 - Risiko syok kardiogenik', time: '5 menit', acknowledged: false },
  { id: 'A3', severity: 'Warning', patientName: 'Fitri Handayani', message: 'Suhu 38.5°C - Monitoring ketat', time: '8 menit', acknowledged: false },
  { id: 'A4', severity: 'Warning', patientName: 'Budi Santoso', message: 'HR tidak stabil (92-105 bpm) - Evaluasi irama', time: '12 menit', acknowledged: true },
  { id: 'A5', severity: 'Info', patientName: 'Gunawan Hidayat', message: 'Hasil laboratorium tersedia - Cek eGFR', time: '15 menit', acknowledged: true },
  { id: 'A6', severity: 'Info', patientName: 'Dian Prasetyo', message: 'Jadwal fisioterapi 30 menit lagi', time: '20 menit', acknowledged: true },
];

const MOCK_ACTIVITIES: Activity[] = [
  { id: 'AC1', type: 'Admisi', description: 'Pasien baru: Tn. Haryanto - Rawat Inap Kelas 2', time: '2 menit', user: 'dr. Joko' },
  { id: 'AC2', type: 'SEP', description: 'SEP terbit otomatis - Ny. Ani Wijayanti (BPJS PBI)', time: '3 menit', user: 'Sistem' },
  { id: 'AC3', type: 'Lab', description: 'Hasil lab: GDS Ny. Dewi: 287 mg/dL (tinggi)', time: '4 menit', user: 'Lab' },
  { id: 'AC4', type: 'Farmasi', description: 'Resep e-Fornas: Furosemide + Digoxin terverifikasi', time: '7 menit', user: 'Apt. Rina' },
  { id: 'AC5', type: 'SatuSehat', description: 'Sinkronisasi 23 data Observation ke SatuSehat', time: '9 menit', user: 'Bridge' },
  { id: 'AC6', type: 'BPJS', description: 'Fingerprint terverifikasi - Tn. Budi Santoso (Frite ✓)', time: '11 menit', user: 'Sistem' },
  { id: 'AC7', type: 'Tindakan', description: 'Ekokardiografi selesai - dr. Andi Pratama Sp.PD', time: '14 menit', user: 'R. Tindakan' },
  { id: 'AC8', type: 'Admisi', description: 'Pemulangan: Ny. Suryani - Kelas 3 (Rawat Jalan)', time: '17 menit', user: 'Kasir' },
];

const MOCK_INACBGS = {
  diagnosis: 'I50.9', diagnosisName: 'Gagal Jantung Kongestif (CHF)',
  cbgGroup: 'A-4-16-I', subAcute: 'I-4-16-II', procedureCode: '73.61',
  baseRate: 8750000, topUp: 1250000, totalClaim: 10000000, selisih: 1250000,
};

const MOCK_FARMASI = [
  { id: 'F1', obat: 'Furosemide Inj 10mg/ml', jumlah: 4, status: 'Terverifikasi e-Fornas', pasien: 'Ani Wijayanti', waktu: '5 menit' },
  { id: 'F2', obat: 'Ceftriaxone Inj 1gr', jumlah: 6, status: 'Menunggu Racik', pasien: 'Budi Santoso', waktu: '8 menit' },
  { id: 'F3', obat: 'Digoxin Tab 0.25mg', jumlah: 10, status: 'Terverifikasi e-Fornas', pasien: 'Citra Dewi', waktu: '12 menit' },
  { id: 'F4', obat: 'Salbutamol Nebulizer 0.5%', jumlah: 3, status: 'Siap Ambil', pasien: 'Fitri Handayani', waktu: '3 menit' },
  { id: 'F5', obat: 'Amlodipine Tab 10mg', jumlah: 30, status: 'Terverifikasi e-Fornas', pasien: 'Gunawan Hidayat', waktu: '15 menit' },
];

const MOCK_LAB: { id: string; pasien: string; jenis: string; pemeriksaan: string; status: string; waktu: string; prioritas: string; }[] = [
  { id: 'L1', pasien: 'Citra Dewi', jenis: 'Darah', pemeriksaan: 'AGD + Elektrolit', status: 'Proses', waktu: '10 menit', prioritas: 'CITO' },
  { id: 'L2', pasien: 'Ani Wijayanti', jenis: 'Darah', pemeriksaan: 'Hematologi Lengkap + LED', status: 'Proses', waktu: '15 menit', prioritas: 'CITO' },
  { id: 'L3', pasien: 'Fitri Handayani', jenis: 'Urine', pemeriksaan: 'Urinalisis + Kultur', status: 'Antrian', waktu: '20 menit', prioritas: 'Biasa' },
  { id: 'L4', pasien: 'Budi Santoso', jenis: 'Serum', pemeriksaan: 'Troponin I + CK-MB', status: 'Selesai', waktu: '5 menit', prioritas: 'CITO' },
  { id: 'L5', pasien: 'Dian Prasetyo', jenis: 'Darah', pemeriksaan: 'HbA1c + GDS + Lipid', status: 'Selesai', waktu: '2 menit', prioritas: 'Biasa' },
];

const MOCK_RADIOLOGI: { id: string; pasien: string; jenis: string; pemeriksaan: string; status: string; waktu: string; }[] = [
  { id: 'R1', pasien: 'Ani Wijayanti', jenis: 'Ekokardiografi', pemeriksaan: 'Echo 2D + Doppler', status: 'Selesai', waktu: '2 menit' },
  { id: 'R2', pasien: 'Budi Santoso', jenis: 'CT Scan', pemeriksaan: 'CT Angiografi Koroner', status: 'Proses', waktu: '8 menit' },
  { id: 'R3', pasien: 'Fitri Handayani', jenis: 'Rontgen', pemeriksaan: 'Foto Thorax AP', status: 'Antrian', waktu: '12 menit' },
];

const MOCK_FINANSIAL = {
  totalPendapatan: 87500000, totalKlaimBPJS: 62300000, totalPiutang: 12400000,
  totalTunai: 12800000, klaimPending: 12, klaimDisetujui: 77, klaimDitolak: 3,
};

const MOCK_KPIS = [
  { label: 'Bed Occupancy Rate', value: '76.8%', change: 2.3, trend: 'up', icon: BedDouble, color: 'indigo' },
  { label: 'Rata-rata LOS', value: '4.2 hr', change: -0.7, trend: 'down', icon: Clock, color: 'teal' },
  { label: 'Pasien Hari Ini', value: '142', change: 12.5, trend: 'up', icon: Users, color: 'emerald' },
  { label: 'Pendapatan (D+0)', value: 'Rp 87.5jt', change: 8.1, trend: 'up', icon: DollarSign, color: 'violet' },
];

const MENU_GROUPS: { label: string; items: { id: ViewType; label: string; Icon: any }[] }[] = [
  { label: 'UMUM', items: [
    { id: 'dashboard', label: 'Command Center', Icon: LayoutDashboard },
    { id: 'registrasi', label: 'Registrasi Pasien', Icon: Users },
    { id: 'antrian', label: 'Antrian & Scheduling', Icon: Clock },
    { id: 'antrian_mandiri', label: 'Antrian Mandiri', Icon: Users },
    { id: 'queue_display', label: 'Tampilan TV Antrian', Icon: Monitor },
  ]},
  { label: 'KLINIS', items: [
    { id: 'poliklinik', label: 'Poliklinik / Rawat Jalan', Icon: HeartPulse },
    { id: 'igd', label: 'IGD / Gawat Darurat', Icon: AlertTriangle },
    { id: 'ranap', label: 'Rawat Inap', Icon: BedDouble },
    { id: 'ok', label: 'Kamar Operasi / Bedah', Icon: Scissors },
    { id: 'emr', label: 'Rekam Medis / EMR', Icon: FileText },
  ]},
  { label: 'PENUNJANG', items: [
    { id: 'lab', label: 'Laboratorium', Icon: Droplets },
    { id: 'rad', label: 'Radiologi', Icon: Eye },
    { id: 'farmasi', label: 'Farmasi & Gudang', Icon: Pill },
  ]},
  { label: 'FINANSIAL', items: [
    { id: 'billing', label: 'Billing & Kasir', Icon: Receipt },
    { id: 'bpjs', label: 'BPJS / Klaim', Icon: Fingerprint },
    { id: 'bpjs_antrian', label: 'BPJS Antrean', Icon: Clock },
    { id: 'bpjs_logs', label: 'BPJS Sync Logs', Icon: ClipboardList },
    { id: 'satusehat', label: 'SatuSehat / Integrasi', Icon: Globe },
  ]},
  { label: 'MANAJEMEN', items: [
    { id: 'admin', label: 'Administrator', Icon: Shield },
    { id: 'laporan', label: 'Laporan & Analitik', Icon: BarChart3 },
    { id: 'master', label: 'Master Data', Icon: Database },
    { id: 'pengaturan', label: 'Pengaturan', Icon: Settings },
  ]},
];

const cls = (...classes: (string | false | undefined | null)[]) => classes.filter(Boolean).join(' ');

const statusVitalsBadge = (s: string) => {
  if (s === 'Critical') return 'bg-rose-500/10 text-rose-600 border-rose-500/20';
  if (s === 'Warning') return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
  return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
};

const bedStatusColor = (s: string) => {
  if (s === 'Kritis' || s === 'Penuh') return { bar: 'bg-rose-400', dot: 'bg-rose-400', text: 'text-rose-600', bg: 'bg-rose-500/10' };
  if (s === 'Padat') return { bar: 'bg-amber-400', dot: 'bg-amber-400', text: 'text-amber-600', bg: 'bg-amber-500/10' };
  return { bar: 'bg-emerald-400', dot: 'bg-emerald-400', text: 'text-emerald-600', bg: 'bg-emerald-500/10' };
};

const cardHover = 'transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]';
const cardBase = 'bg-white rounded-2xl border border-zinc-200/50 shadow-[0_2px_20px_rgba(0,0,0,0.02)] overflow-hidden';
const cardHeader = 'flex items-center justify-between px-5 py-4 border-b border-zinc-100/80';
const cardTitle = 'text-xs font-semibold text-zinc-400/70 uppercase tracking-wider';
const dataLabel = 'text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold';

const activityTypeConfig: Record<string, { bg: string; text: string; border: string }> = {
  Admisi: { bg: 'bg-blue-500/10', text: 'text-blue-600', border: 'border-blue-500/20' },
  SEP: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', border: 'border-emerald-500/20' },
  Lab: { bg: 'bg-violet-500/10', text: 'text-violet-600', border: 'border-violet-500/20' },
  Farmasi: { bg: 'bg-amber-500/10', text: 'text-amber-600', border: 'border-amber-500/20' },
  SatuSehat: { bg: 'bg-indigo-500/10', text: 'text-indigo-600', border: 'border-indigo-500/20' },
  BPJS: { bg: 'bg-emerald-500/10', text: 'text-emerald-600', border: 'border-emerald-500/20' },
  Tindakan: { bg: 'bg-rose-500/10', text: 'text-rose-600', border: 'border-rose-500/20' },
};

const activityIcons: Record<string, React.ReactNode> = {
  Admisi: <Plus className="w-3 h-3" />,
  SEP: <Fingerprint className="w-3 h-3" />,
  Lab: <Droplets className="w-3 h-3" />,
  Farmasi: <Pill className="w-3 h-3" />,
  SatuSehat: <Globe className="w-3 h-3" />,
  BPJS: <Shield className="w-3 h-3" />,
  Tindakan: <Scissors className="w-3 h-3" />,
};

export default function ClinicalCommandCenter({ user, onLogout }: { user: SessionUser; onLogout: () => void }) {
  const darkRef = useRef(localStorage.getItem('aone_theme') === 'dark');
  const [, forceRender] = useReducer(x => x + 1, 0);
  useEffect(() => {
    if (darkRef.current) document.documentElement.classList.add('dark');
  }, []);
  const toggleDark = () => {
    darkRef.current = !darkRef.current;
    document.documentElement.classList.toggle('dark', darkRef.current);
    localStorage.setItem('aone_theme', darkRef.current ? 'dark' : 'light');
    forceRender();
  };
  const getDarkMode = () => darkRef.current;
  const [searchQuery, setSearchQuery] = useState('');

  const [showSearchModal, setShowSearchModal] = useState(false);
  const [selectedSeverity, setSelectedSeverity] = useState<string | null>(null);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<PatientVitals | null>(null);
  const [acknowledgedAlerts, setAcknowledgedAlerts] = useState<Set<string>>(new Set());
  const [activeFarmasiTab, setActiveFarmasiTab] = useState<string>('Semua');
  const [currentView, setCurrentView] = useState<ViewType>('dashboard');
  const [fullscreen, setFullscreen] = useState(false);
  const [isMaximised, setIsMaximised] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const sidebarNavRef = useRef<HTMLElement>(null);

  const totalBed = useMemo(() => MOCK_BED.reduce((s, u) => s + u.total, 0), []);
  const totalOccupied = useMemo(() => MOCK_BED.reduce((s, u) => s + u.occupied, 0), []);
  const borOverall = ((totalOccupied / totalBed) * 100).toFixed(1);
  const criticalCount = MOCK_VITALS.filter(p => p.status === 'Critical').length;
  const warningCount = MOCK_VITALS.filter(p => p.status === 'Warning').length;
  const ackCount = MOCK_ALERTS.filter(a => !a.acknowledged && !acknowledgedAlerts.has(a.id)).length;

  const filteredVitals = searchQuery.trim()
    ? MOCK_VITALS.filter(p => p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.noRM.includes(searchQuery))
    : MOCK_VITALS;

  const filteredAlerts = MOCK_ALERTS.filter(a => {
    if (selectedSeverity && a.severity !== selectedSeverity) return false;
    return true;
  });

  const dismissAlert = (id: string) => {
    setAcknowledgedAlerts(prev => new Set(prev).add(id));
  };

  const filteredFarmasi = activeFarmasiTab === 'Semua'
    ? MOCK_FARMASI : MOCK_FARMASI.filter(f => f.status.includes(activeFarmasiTab));

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setShowSearchModal(p => !p); }
      if (e.key === 'Escape') setShowSearchModal(false);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, []);

  useEffect(() => { if (showSearchModal && searchRef.current) searchRef.current.focus(); }, [showSearchModal]);
  useEffect(() => {
    const handler = (e: MouseEvent) => { if (modalRef.current && !modalRef.current.contains(e.target as Node)) setShowSearchModal(false); };
    if (showSearchModal) { document.addEventListener('mousedown', handler); return () => document.removeEventListener('mousedown', handler); }
  }, [showSearchModal]);
  useEffect(() => {
    const el = sidebarNavRef.current;
    if (!el) return;
    const onWheel = (e: WheelEvent) => {
      const { scrollTop, scrollHeight, clientHeight } = el;
      const atTop = scrollTop === 0;
      const atBottom = scrollTop + clientHeight >= scrollHeight - 1;
      if ((atTop && e.deltaY < 0) || (atBottom && e.deltaY > 0)) e.preventDefault();
    };
    el.addEventListener('wheel', onWheel, { passive: false });
    return () => el.removeEventListener('wheel', onWheel);
  }, [sidebarCollapsed]);
  useEffect(() => {
    if (!window.runtime?.WindowIsMaximised) return;
    const check = async () => { try { setIsMaximised(await window.runtime!.WindowIsMaximised!()); } catch {} };
    check();
    const onResize = () => check();
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const SearchModal = () => {
    if (!showSearchModal) return null;
    const results = MOCK_VITALS.filter(p =>
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) || p.noRM.includes(searchQuery)
    );
    return (
      <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] bg-zinc-900/20 backdrop-blur-sm">
        <div ref={modalRef} className="w-full max-w-xl bg-white/95 backdrop-blur-xl border border-zinc-200/60 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.12)] overflow-hidden">
          <div className="flex items-center gap-3 px-5 py-4 border-b border-zinc-100/80">
            <Search className="w-4 h-4 text-zinc-400 flex-shrink-0" />
            <input ref={searchRef} type="text" placeholder="Cari pasien, diagnosa, atau ruangan..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="flex-1 bg-transparent border-none outline-none text-zinc-800 placeholder-zinc-400 text-sm" />
            <kbd className="text-[10px] text-zinc-400 bg-zinc-100 px-2 py-1 rounded-md font-mono font-semibold">ESC</kbd>
          </div>
          <div className="max-h-72 overflow-y-auto p-2">
            {results.map(p => (
              <button key={p.id} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-zinc-50 transition-all duration-200 text-left group">
                <div className={cls('w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold', statusVitalsBadge(p.status))}>
                  {p.name.split(' ').slice(1).map(w => w[0]).join('').slice(0, 2) || p.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-zinc-800">{p.name}</div>
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5">
                    <span>RM {p.noRM}</span><span>•</span><span>{p.ward} - {p.bed}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={cls('text-[10px] font-semibold px-2 py-0.5 rounded-md border', statusVitalsBadge(p.status))}>{p.status}</span>
                  <ChevronRight className="w-4 h-4 text-zinc-300 group-hover:text-zinc-500 transition-all -translate-x-1 group-hover:translate-x-0" />
                </div>
              </button>
            ))}
            {results.length === 0 && <div className="text-center py-8 text-zinc-400 text-sm">Tidak ditemukan</div>}
          </div>
          <div className="px-5 py-2.5 bg-zinc-50/80 border-t border-zinc-100 text-[10px] text-zinc-400 flex items-center gap-4">
            <span><kbd className="bg-zinc-200/70 px-1.5 py-0.5 rounded text-[10px] font-mono">↑↓</kbd> Navigasi</span>
            <span><kbd className="bg-zinc-200/70 px-1.5 py-0.5 rounded text-[10px] font-mono">⏎</kbd> Buka</span>
            <span className="ml-auto">{results.length} hasil</span>
          </div>
        </div>
      </div>
    );
  };

  const Sidebar = useCallback(() => (
    <aside className={cls(
      'fixed left-0 top-0 h-screen z-40 flex flex-col transition-all duration-300',
      'bg-white/40 backdrop-blur-xl border-r border-white/60 shadow-[0_4px_30px_rgba(0,0,0,0.02)]',
      sidebarCollapsed ? 'w-16' : 'w-56'
    )}>
      <div className={cls('flex items-center border-b border-zinc-200/30', sidebarCollapsed ? 'p-3 justify-center' : 'p-4 gap-3')}>
        {sidebarCollapsed ? (
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-lg shadow-indigo-500/20 flex-shrink-0">
            <Activity className="w-5 h-5 text-white" />
          </div>
        ) : (
          <>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-lg shadow-indigo-500/20 flex-shrink-0">
              <Activity className="w-5 h-5 text-white" />
            </div>
            <div className="overflow-hidden">
              <div className="text-sm font-bold text-zinc-800 tracking-tight whitespace-nowrap">AOne SIMRS</div>
              <div className="text-[8px] text-zinc-400/70 uppercase tracking-[0.2em] font-semibold whitespace-nowrap">Tipe A • Pendidikan</div>
            </div>
          </>
        )}
      </div>
      <nav ref={sidebarNavRef} className={cls('flex-1 min-h-0 space-y-3 overflow-y-auto overscroll-contain', sidebarCollapsed ? 'p-2' : 'p-3')}>
        {MENU_GROUPS.map((group) => (
          <div key={group.label}>
            {!sidebarCollapsed && (
              <div className="px-2 mb-1.5">
                <span className="text-[8px] text-zinc-400/60 uppercase tracking-[0.2em] font-bold">{group.label}</span>
              </div>
            )}
            <div className="space-y-0.5">
              {group.items.map((item) => {
                const Icon = item.Icon;
                const isActive = currentView === item.id;
                return (
                  <button key={item.id} onClick={() => setCurrentView(item.id)} className={cls(
                    'w-full flex items-center gap-3 rounded-xl transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]',
                    sidebarCollapsed ? 'p-2.5 justify-center' : 'px-3 py-2.5',
                    isActive ? 'bg-indigo-50/80 text-indigo-700 border border-indigo-200/40 shadow-sm' : 'text-zinc-400 hover:text-zinc-700 hover:bg-white/40 border border-transparent'
                  )}>
                    <Icon className={cls('flex-shrink-0', sidebarCollapsed ? 'w-5 h-5' : 'w-4 h-4')} />
                    {!sidebarCollapsed && <span className="text-xs font-semibold whitespace-nowrap">{item.label}</span>}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="absolute -right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full border border-zinc-200/60 shadow-sm flex items-center justify-center text-zinc-400 hover:text-zinc-600 transition-all">
        <ChevronRight className={cls('w-3 h-3 transition-transform duration-300', sidebarCollapsed && 'rotate-180')} />
      </button>
    </aside>
  ), [sidebarCollapsed, currentView]);

  const Topbar = useCallback(() => (
    <header className="sticky top-0 z-30 bg-white/40 backdrop-blur-xl border-b border-white/60 shadow-[0_4px_30px_rgba(0,0,0,0.02)]">
      <div className="flex items-center justify-between px-6 py-3">
        <div className="flex items-center gap-4 min-w-0">
          <button onClick={() => setSidebarCollapsed(!sidebarCollapsed)} className="p-1.5 rounded-lg hover:bg-zinc-100/60 text-zinc-400 hover:text-zinc-600 transition-all lg:hidden">
            <Menu className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h1 className="text-sm font-bold text-zinc-900 tracking-tight truncate">Clinical Command Center</h1>
            <p className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold truncate">Real-Time Surveillance & Integrasi SatuSehat</p>
          </div>
        </div>
        <button onClick={() => setShowSearchModal(true)} className="flex items-center gap-2.5 bg-zinc-100/50 hover:bg-zinc-100/80 border border-zinc-200/40 rounded-xl px-4 py-2 text-xs text-zinc-400 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] min-w-[200px] flex-shrink-0">
          <Search className="w-3.5 h-3.5 text-zinc-400" />
          <span className="flex-1 text-left">Search anything...</span>
          <kbd className="text-[9px] text-zinc-400 bg-zinc-200/60 px-1.5 py-0.5 rounded-md font-mono font-semibold">⌘K</kbd>
        </button>
        <div className="flex items-center gap-3 flex-shrink-0">
          <div className="flex items-center gap-2 text-[10px] font-semibold">
            <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2 py-1.5 rounded-lg border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
              <span className="text-emerald-600">Server</span>
            </div>
            <div className="relative group">
              <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2 py-1.5 rounded-lg border border-emerald-500/20 cursor-default">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
                <span className="text-emerald-600">BPJS</span>
              </div>
              <div className="absolute top-full mt-1.5 right-0 w-44 bg-white/95 backdrop-blur-xl border border-zinc-200/60 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.08)] p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="space-y-2 text-[10px]">
                  <div className="flex items-center justify-between"><span className="text-zinc-500">VClaim</span><span className="flex items-center gap-1 text-emerald-600"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> OK</span></div>
                  <div className="flex items-center justify-between"><span className="text-zinc-500">Antrean Online</span><span className="flex items-center gap-1 text-emerald-600"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> OK</span></div>
                  <div className="flex items-center justify-between"><span className="text-zinc-500">Fingerprint (Frite)</span><span className="flex items-center gap-1 text-emerald-600"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> OK</span></div>
                  <div className="flex items-center justify-between"><span className="text-zinc-500">Mobile JKN</span><span className="flex items-center gap-1 text-amber-600"><span className="w-1.5 h-1.5 rounded-full bg-amber-400" /> Gangguan</span></div>
                </div>
              </div>
            </div>
            <div className="relative group">
              <div className="flex items-center gap-1.5 bg-amber-500/10 px-2 py-1.5 rounded-lg border border-amber-500/20 cursor-default">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse shadow-[0_0_15px_rgba(245,158,11,0.5)]" />
                <span className="text-amber-600">SatuSehat</span>
                <span className="text-[8px] font-bold bg-rose-500/10 text-rose-600 px-1 py-0.5 rounded">12</span>
              </div>
              <div className="absolute top-full mt-1.5 right-0 w-44 bg-white/95 backdrop-blur-xl border border-zinc-200/60 rounded-xl shadow-[0_12px_40px_rgba(0,0,0,0.08)] p-3 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <div className="space-y-2 text-[10px]">
                  <div className="flex items-center justify-between text-zinc-500">Antrean Sync</div>
                  <div className="flex items-center justify-between"><span className="text-zinc-500">Encounter</span><span className="text-amber-600 font-semibold">4 pending</span></div>
                  <div className="flex items-center justify-between"><span className="text-zinc-500">Condition</span><span className="text-emerald-600 font-semibold">OK</span></div>
                  <div className="flex items-center justify-between"><span className="text-zinc-500">Observation</span><span className="text-amber-600 font-semibold">8 pending</span></div>
                  <div className="flex items-center justify-between"><span className="text-zinc-500">Procedure</span><span className="text-emerald-600 font-semibold">OK</span></div>
                </div>
              </div>
            </div>
          </div>
          <button className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 transition-all text-rose-600 text-[10px] font-bold" title="Code Blue / Emergency">
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping absolute top-1.5 right-1.5 opacity-60" />
            <AlertTriangle className="w-3.5 h-3.5" />
            Emergency
          </button>
          <div className="flex items-center gap-1.5 px-2 py-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-600 text-[10px] font-semibold" title="Fingerprint Scanner">
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12A10 10 0 0 1 12 2"/><path d="M2 12a10 10 0 0 0 10 10"/><path d="M12 2a10 10 0 0 1 10 10"/><path d="M12 2a10 10 0 0 0 0 20"/><path d="M4.93 4.93a10 10 0 0 1 14.14 0"/><path d="M4.93 19.07a10 10 0 0 0 14.14 0"/><path d="M8 12a4 4 0 0 1 8 0"/><path d="M8 12a4 4 0 0 0 8 0"/></svg>
            <span>Fingerprint</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          </div>
          <button onClick={toggleDark} className="p-2 rounded-xl hover:bg-zinc-100/60 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]" title={getDarkMode() ? 'Mode Terang' : 'Mode Gelap'}>
            {getDarkMode() ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-zinc-500" />}
          </button>
          <button className="relative p-2 rounded-xl hover:bg-zinc-100/60 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]">
            <Bell className="w-4 h-4 text-zinc-500" />
            <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-rose-400 text-white text-[8px] font-bold rounded-md flex items-center justify-center shadow-sm">{ackCount}</span>
          </button>
          <div className="flex items-center gap-2 pl-3 border-l border-zinc-200/40">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-indigo-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold shadow-sm flex-shrink-0">{user.name?.charAt(0)?.toUpperCase() || 'U'}</div>
            <div className="leading-tight hidden sm:block">
              <div className="text-xs font-semibold text-zinc-800">{user.name}</div>
              <div className="text-[9px] text-zinc-400/70 uppercase tracking-wider font-semibold">{user.role} • Shift {user.shift}</div>
            </div>
            <ChevronDown className="w-3 h-3 text-zinc-400 flex-shrink-0" />
          </div>
          <button onClick={onLogout} className="p-1.5 rounded-lg hover:bg-rose-50/60 text-zinc-400 hover:text-rose-500 transition-all ml-1" title="Logout">
            <LogOut className="w-3.5 h-3.5" />
          </button>
          <div className="flex items-center gap-1.5 ml-2 pl-3 border-l border-zinc-200/40">
            <button onClick={() => window.runtime?.WindowMinimise?.()} className="p-1.5 rounded-lg hover:bg-zinc-100/60 text-zinc-400 hover:text-zinc-600 transition-all" title="Minimize">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="5" y1="12" x2="19" y2="12"/></svg>
            </button>
            <button onClick={async () => { if (window.runtime?.WindowIsMaximised) { const m = await window.runtime.WindowIsMaximised(); if (m) window.runtime?.WindowUnmaximise?.(); else window.runtime?.WindowMaximise?.(); } else window.runtime?.WindowMaximise?.(); setIsMaximised(!isMaximised); }} className="p-1.5 rounded-lg hover:bg-zinc-100/60 text-zinc-400 hover:text-zinc-600 transition-all" title={isMaximised ? 'Restore' : 'Maximize'}>
              {isMaximised ? (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="9" width="12" height="12" rx="1"/><path d="M9 3h10a2 2 0 012 2v10"/></svg>
              ) : (
                <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="4" width="16" height="16" rx="2"/></svg>
              )}
            </button>
            <button onClick={() => window.runtime?.WindowClose?.()} className="p-1.5 rounded-lg hover:bg-rose-100/60 text-zinc-400 hover:text-rose-500 transition-all" title="Close">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="6" y1="6" x2="18" y2="18"/><line x1="6" y1="18" x2="18" y2="6"/></svg>
            </button>
          </div>
        </div>
      </div>
    </header>
  ), [sidebarCollapsed, ackCount, isMaximised]);

  const SurveillanceCard = () => (
    <div className={cls(cardBase, cardHover, 'col-span-12 md:col-span-5 row-span-2')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <Activity className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>Patient Surveillance</span>
        </div>
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 px-2 py-0.5 bg-rose-500/10 text-rose-600 rounded-md border border-rose-500/20 text-[9px] font-bold"><span className="w-1.5 h-1.5 rounded-full bg-rose-500 animate-pulse" />{criticalCount} Kritis</div>
          <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-500/10 text-amber-600 rounded-md border border-amber-500/20 text-[9px] font-bold"><span className="w-1.5 h-1.5 rounded-sm bg-amber-400" />{warningCount} Warning</div>
          <div className="flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-600 rounded-md border border-emerald-500/20 text-[9px] font-bold"><span className="w-1.5 h-1.5 rounded-sm bg-emerald-500" />{MOCK_VITALS.length - criticalCount - warningCount} Stabil</div>
        </div>
      </div>
      <div className="px-4 py-3 border-b border-zinc-100/50">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
          <input type="text" placeholder="Cari pasien, RM..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-zinc-50/80 border border-zinc-200/40 rounded-xl pl-9 pr-3 py-2 text-xs text-zinc-700 placeholder-zinc-400 outline-none focus:ring-2 focus:ring-indigo-100 focus:border-indigo-300/50 transition-all" />
        </div>
      </div>
      <div className="divide-y divide-zinc-100/50 max-h-[380px] overflow-y-auto">
        {filteredVitals.map(p => (
          <div key={p.id} onClick={() => setSelectedPatient(p)} className="flex items-center gap-3 px-5 py-3 hover:bg-zinc-50/60 transition-all duration-200 cursor-pointer group">
            <div className={cls('w-9 h-9 rounded-xl flex items-center justify-center text-xs font-bold', statusVitalsBadge(p.status))}>
              {p.name.split(' ').slice(1).map(w => w[0]).join('').slice(0, 2) || p.name[0]}
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold text-zinc-800 truncate">{p.name}</span>
                <span className={cls('text-[9px] font-semibold px-1.5 py-0.5 rounded-md border', statusVitalsBadge(p.status))}>{p.status}</span>
                {p.bpjsVerified && <Fingerprint className="w-3 h-3 text-emerald-500 flex-shrink-0" />}
              </div>
              <div className="flex items-center gap-2.5 text-[10px] text-zinc-400 mt-0.5">
                <span className="font-mono">{p.noRM.slice(-5)}</span><span>•</span><span>{p.ward} ({p.bed})</span><span>•</span><span>{p.doctor.split(' ').slice(0, 2).join(' ')}</span>
                <span className="ml-auto text-[9px] text-zinc-300">{p.admitTime}</span>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-1.5 bg-zinc-50/70 border border-zinc-200/30 rounded-lg px-2 py-1">
                <span className="text-[11px] font-bold text-zinc-800">{p.heartRate}</span>
                <span className="text-[7px] text-zinc-400 font-semibold">HR</span>
              </div>
              <div className="flex items-center gap-1.5 bg-zinc-50/70 border border-zinc-200/30 rounded-lg px-2 py-1">
                <span className="text-[11px] font-bold text-zinc-800">{p.systolicBP}/{p.diastolicBP}</span>
                <span className="text-[7px] text-zinc-400 font-semibold">TD</span>
              </div>
              <div className="flex items-center gap-1.5 bg-zinc-50/70 border border-zinc-200/30 rounded-lg px-2 py-1">
                <span className={cls('text-[11px] font-bold', p.spo2 < 92 ? 'text-rose-600' : 'text-zinc-800')}>{p.spo2}%</span>
                <span className="text-[7px] text-zinc-400 font-semibold">SpO₂</span>
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className={cls(cardHeader, 'bg-zinc-50/40')}>
        <div className="flex items-center gap-4">
          <span className="text-[10px] text-zinc-400">Update: <ClockDisplay /></span>
          <span className="text-[10px] text-zinc-300">{filteredVitals.length} pasien</span>
        </div>
        <button className="flex items-center gap-1 text-[10px] font-semibold text-indigo-600 hover:text-indigo-700 transition-all">
          <RefreshCw className="w-3 h-3" /> Refresh
        </button>
      </div>
    </div>
  );

  const DonutChart = ({ pct, size = 48 }: { pct: number; size?: number }) => {
    const half = size / 2;
    const r = half - 4;
    const circ = 2 * Math.PI * r;
    const offset = circ - (pct / 100) * circ;
    const color = pct >= 85 ? '#e11d48' : pct >= 70 ? '#d97706' : '#10b981';
    return (
      <svg width={size} height={size} className="transform -rotate-90 flex-shrink-0">
        <circle cx={half} cy={half} r={r} fill="none" stroke="#e4e4e7" strokeWidth="5" />
        <circle cx={half} cy={half} r={r} fill="none" stroke={color} strokeWidth="5" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-700" />
      </svg>
    );
  };

  const BedOccupancyCard = () => (
    <div className={cls(cardBase, cardHover, 'col-span-12 md:col-span-4')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <BedDouble className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>Bed Occupancy</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-400 font-semibold">{totalOccupied}/{totalBed}</span>
          <span className={cls('text-[10px] font-semibold px-2 py-0.5 rounded-md border',
            parseFloat(borOverall) >= 85 ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' :
            parseFloat(borOverall) >= 70 ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' :
            'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
          )}>BOR {borOverall}%</span>
        </div>
      </div>
      <div className="p-4">
        <div className="flex items-center justify-center gap-6 mb-4 p-3 bg-zinc-50/50 rounded-xl border border-zinc-200/30">
          <DonutChart pct={parseFloat(borOverall)} size={72} />
          <div>
            <div className="text-2xl font-bold text-zinc-900">{borOverall}%</div>
            <div className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">Overall BOR</div>
            <div className="flex items-center gap-3 mt-1 text-[9px]">
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-emerald-500" /> Tersedia</span>
              <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-sm bg-rose-400" /> Terisi</span>
            </div>
          </div>
        </div>
        <div className="space-y-1.5">
          {MOCK_BED.map(unit => {
            const colors = bedStatusColor(unit.status);
            const pct = (unit.occupied / unit.total) * 100;
            return (
              <div key={unit.name} className="flex items-center gap-3 px-2 py-1.5 rounded-xl hover:bg-zinc-50/60 transition-all cursor-pointer group">
                <span className={cls('w-1.5 h-1.5 rounded-sm flex-shrink-0', colors.dot)} />
                <span className="text-xs font-semibold text-zinc-700 w-14 flex-shrink-0">{unit.name}</span>
                <div className="flex-1 h-1.5 bg-zinc-100 rounded-lg overflow-hidden">
                  <div className={cls('h-full rounded-lg transition-all duration-500', colors.bar)} style={{ width: `${pct}%` }} />
                </div>
                <span className="text-[11px] font-bold text-zinc-800 w-12 text-right font-mono">{unit.occupied}/{unit.total}</span>
                <span className={cls('text-[9px] font-semibold px-1.5 py-0.5 rounded-md border', colors.bg, colors.text)}>{unit.status}</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );

  const BPJSCard = () => (
    <div className={cls(cardBase, cardHover, 'col-span-12 md:col-span-3')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <Fingerprint className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>BPJS Kesehatan</span>
        </div>
        {MOCK_BPJS.vclaimConnected && (
          <div className="flex items-center gap-1.5 bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)]" />
            <span className="text-[9px] font-semibold text-emerald-600">VClaim ✓</span>
          </div>
        )}
      </div>
      <div className="p-4 space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-zinc-50/70 border border-zinc-200/40 rounded-xl p-3">
            <div className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">SEP Active</div>
            <div className="text-xl font-bold text-zinc-900 mt-1">{MOCK_BPJS.sepActive}</div>
            <div className="text-[10px] text-emerald-600 font-semibold mt-1">+{MOCK_BPJS.sepToday} hari ini</div>
          </div>
          <div className="bg-zinc-50/70 border border-zinc-200/40 rounded-xl p-3">
            <div className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">Fingerprint</div>
            <div className="text-xl font-bold text-zinc-900 mt-1">{MOCK_BPJS.fingerprintMatch}</div>
            <div className="text-[10px] text-zinc-400 font-semibold mt-1">dari {MOCK_BPJS.fingerprintTotal}</div>
          </div>
        </div>
        <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-xl p-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <div className="text-xs font-semibold text-emerald-800">SEP Terbit Otomatis</div>
                <div className="text-[10px] text-emerald-600/70 font-medium">Fingerprint Frite tervalidasi</div>
              </div>
            </div>
            <Shield className="w-4 h-4 text-emerald-500/50" />
          </div>
        </div>
        <div className="flex items-center justify-between bg-zinc-50/70 rounded-xl px-3.5 py-2.5 border border-zinc-200/30">
          <span className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">Trust-Mark Bridging</span>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
            <span className="text-[10px] font-semibold text-emerald-600">Connected</span>
          </div>
        </div>
        <div className="flex items-center justify-between bg-zinc-50/70 rounded-xl px-3.5 py-2.5 border border-zinc-200/30">
          <span className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">Last Sync VClaim</span>
          <span className="text-[10px] font-semibold text-zinc-600 font-mono">{MOCK_BPJS.lastSync}</span>
        </div>
      </div>
    </div>
  );

  const SatusehatCard = () => {
    const statusIcon = (s: string) => {
      if (s === 'Synced') return <CheckCircle className="w-3 h-3 text-emerald-500" />;
      if (s === 'Syncing') return <span className="w-3 h-3 rounded-full bg-amber-400 animate-pulse shadow-[0_0_10px_rgba(245,158,11,0.5)]" />;
      if (s === 'Error') return <AlertCircle className="w-3 h-3 text-rose-500" />;
      return <Clock className="w-3 h-3 text-zinc-400" />;
    };
    return (
      <div className={cls(cardBase, cardHover, 'col-span-12 md:col-span-4')}>
        <div className={cardHeader}>
          <div className="flex items-center gap-2.5">
            <Globe className="w-4 h-4 text-zinc-400" />
            <span className={cardTitle}>SatuSehat FHIR Sync</span>
            <span className="bg-indigo-50/80 text-indigo-600 text-[9px] font-semibold px-2 py-0.5 rounded-md border border-indigo-200/40">HL7 FHIR R4</span>
          </div>
          <button className="flex items-center gap-1 text-[10px] font-semibold text-indigo-600 hover:text-indigo-700 transition-all">
            <RefreshCw className="w-3 h-3" /> Sync All
          </button>
        </div>
        <div className="p-3 space-y-1">
          {MOCK_SATUSEHAT.map(r => {
            const total = r.synced + r.pending + r.failed;
            const pctSynced = total > 0 ? (r.synced / total) * 100 : 0;
            return (
              <div key={r.fhirResource} className="flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-zinc-50/60 transition-all">
                <div className="w-7 h-7 rounded-lg bg-zinc-50 border border-zinc-200/40 flex items-center justify-center flex-shrink-0">{statusIcon(r.status)}</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-semibold text-zinc-700">{r.name}</span>
                    <span className="text-[8px] text-zinc-400 font-mono">{r.fhirResource}</span>
                  </div>
                  <div className="flex items-center gap-2 mt-1">
                    <div className="flex-1 h-1.5 bg-zinc-100 rounded-full overflow-hidden">
                      <div className={cls('h-full rounded-full', r.status === 'Error' ? 'bg-rose-400' : r.status === 'Syncing' ? 'bg-amber-400' : 'bg-emerald-400')} style={{ width: `${pctSynced}%` }} />
                    </div>
                    <span className="text-[9px] font-semibold text-zinc-500 flex-shrink-0">{r.synced}</span>
                  </div>
                  <div className="flex items-center gap-3 text-[9px] text-zinc-400 mt-0.5">
                    <span className={r.pending > 0 ? 'text-amber-500' : ''}>{r.pending} pending</span>
                    {r.failed > 0 && <span className="text-rose-500">{r.failed} failed</span>}
                    <span className="ml-auto">{r.lastSync}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  const AlertsCard = () => (
    <div className={cls(cardBase, cardHover, 'col-span-12 md:col-span-4')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <AlertTriangle className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>Clinical Alerts</span>
          <span className="bg-rose-500/10 text-rose-600 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-rose-500/20">{ackCount} Unread</span>
        </div>
        <div className="flex items-center gap-1 bg-zinc-100 rounded-lg p-0.5">
          {[null, 'Kritis', 'Warning', 'Info'].map(s => (
            <button key={s || 'all'} onClick={() => setSelectedSeverity(s)} className={cls(
              'text-[9px] font-semibold px-2 py-1 rounded-md transition-all',
              selectedSeverity === s ? 'bg-white text-zinc-800 shadow-sm border border-zinc-200/50' : 'text-zinc-400 hover:text-zinc-600'
            )}>{s || 'All'}</button>
          ))}
        </div>
      </div>
      <div className="divide-y divide-zinc-100/50 max-h-[260px] overflow-y-auto">
        {filteredAlerts.map(a => (
          <div key={a.id} className={cls('flex items-start gap-3 px-5 py-3 transition-all', (a.acknowledged || acknowledgedAlerts.has(a.id)) ? 'opacity-50' : 'hover:bg-zinc-50/60')}>
            <div className={cls('w-2 h-2 rounded-sm mt-1.5 flex-shrink-0', a.severity === 'Kritis' ? 'bg-rose-500' : a.severity === 'Warning' ? 'bg-amber-500' : 'bg-blue-400')} />
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-800">{a.patientName}</span>
                <span className={cls('text-[9px] font-semibold px-1.5 py-0.5 rounded-md border',
                  a.severity === 'Kritis' ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' :
                  a.severity === 'Warning' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' :
                  'bg-blue-500/10 text-blue-600 border-blue-500/20'
                )}>{a.severity}</span>
              </div>
              <p className="text-[11px] text-zinc-500 mt-0.5 leading-relaxed">{a.message}</p>
              <div className="flex items-center gap-1.5 mt-1">
                <Clock className="w-2.5 h-2.5 text-zinc-400" />
                <span className="text-[9px] text-zinc-400">{a.time} lalu</span>
              </div>
            </div>
            {!a.acknowledged && !acknowledgedAlerts.has(a.id) && (
              <button onClick={() => dismissAlert(a.id)} className="text-zinc-300 hover:text-zinc-500 transition-all p-1 rounded-lg hover:bg-zinc-100">
                <X className="w-3 h-3" />
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );

  const MiniRing = ({ pct, color }: { pct: number; color: string }) => {
    const r = 12;
    const circ = 2 * Math.PI * r;
    const offset = circ - (pct / 100) * circ;
    return (
      <svg width="32" height="32" className="transform -rotate-90 flex-shrink-0">
        <circle cx="16" cy="16" r={r} fill="none" stroke="#e4e4e7" strokeWidth="3" />
        <circle cx="16" cy="16" r={r} fill="none" stroke={color} strokeWidth="3" strokeDasharray={circ} strokeDashoffset={offset} strokeLinecap="round" className="transition-all duration-700" />
      </svg>
    );
  };

  const KPICard = () => (
    <div className={cls(cardBase, 'col-span-12 md:col-span-4')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <BarChart3 className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>Operational KPIs</span>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 p-4">
        {MOCK_KPIS.map((k, i) => {
          const Icon = k.icon;
          const ringPct = i === 0 ? parseFloat(k.value) : i === 1 ? 60 : i === 2 ? 75 : 80;
          const ringColors = ['#6366f1', '#10b981', '#14b8a6', '#8b5cf6'];
          return (
            <div key={i} className="bg-zinc-50/70 border border-zinc-200/40 rounded-xl p-3 transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98] cursor-pointer flex items-center gap-3">
              <MiniRing pct={ringPct} color={ringColors[i]} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-lg font-bold text-zinc-900 tracking-tight">{k.value}</span>
                  <span className={cls('text-[9px] font-semibold flex items-center gap-0.5', k.trend === 'up' ? 'text-emerald-600' : 'text-rose-500')}>
                    {k.trend === 'up' ? <TrendingUp className="w-2.5 h-2.5" /> : <TrendingDown className="w-2.5 h-2.5" />}
                    {Math.abs(k.change)}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className={cls('w-5 h-5 rounded-md flex items-center justify-center flex-shrink-0',
                    k.color === 'indigo' ? 'bg-indigo-500/10 text-indigo-600' :
                    k.color === 'teal' || k.color === 'emerald' ? 'bg-emerald-500/10 text-emerald-600' :
                    'bg-violet-500/10 text-violet-600'
                  )}><Icon className="w-3 h-3" /></div>
                  <span className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold truncate">{k.label}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const ActivityCard = () => (
    <div className={cls(cardBase, cardHover, 'col-span-12 lg:col-span-4')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <Activity className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>Real-Time Activity</span>
        </div>
        <button className="text-[10px] font-semibold text-indigo-600 hover:text-indigo-700 transition-all">View All</button>
      </div>
      <div className="divide-y divide-zinc-100/50 max-h-[260px] overflow-y-auto">
        {MOCK_ACTIVITIES.map(a => {
          const cfg = activityTypeConfig[a.type] || { bg: 'bg-zinc-100', text: 'text-zinc-600', border: 'border-zinc-200/50' };
          return (
            <div key={a.id} className="flex items-center gap-3.5 px-5 py-3 hover:bg-zinc-50/60 transition-all">
              <div className={cls('w-8 h-8 rounded-lg flex items-center justify-center', cfg.bg, cfg.text)}>
                {activityIcons[a.type] || <Activity className="w-3 h-3" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xs text-zinc-700 truncate">{a.description}</div>
                <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                  <span>{a.user}</span><span>•</span><span>{a.time} lalu</span>
                </div>
              </div>
              <span className={cls('text-[9px] font-semibold px-2 py-0.5 rounded-md border flex-shrink-0', cfg.bg, cfg.text, cfg.border)}>{a.type}</span>
            </div>
          );
        })}
      </div>
    </div>
  );

  const InacbgsCard = () => (
    <div className={cls(cardBase, cardHover, 'col-span-12 lg:col-span-4')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <FileText className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>Simulasi Klaim INA-CBGs</span>
        </div>
        <span className="text-[9px] bg-indigo-50/80 text-indigo-600 font-semibold px-2 py-0.5 rounded-md border border-indigo-200/40">Kalkulator</span>
      </div>
      <div className="p-4 space-y-3">
        <div className="bg-zinc-50/70 border border-zinc-200/40 rounded-xl p-3">
          <div className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold mb-1">Diagnosa Utama (ICD-10)</div>
          <div className="text-xs font-bold text-zinc-800">{MOCK_INACBGS.diagnosis} - {MOCK_INACBGS.diagnosisName}</div>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-indigo-50/60 border border-indigo-200/40 rounded-xl p-3">
            <div className="text-[9px] text-zinc-400/70 uppercase tracking-wider font-semibold">CBG Group</div>
            <div className="text-sm font-bold text-indigo-700 mt-0.5">{MOCK_INACBGS.cbgGroup}</div>
          </div>
          <div className="bg-amber-50/60 border border-amber-200/40 rounded-xl p-3">
            <div className="text-[9px] text-zinc-400/70 uppercase tracking-wider font-semibold">Sub-Acute</div>
            <div className="text-sm font-bold text-amber-700 mt-0.5">{MOCK_INACBGS.subAcute}</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-4">
          <div className="text-[9px] text-zinc-400/70 uppercase tracking-wider font-semibold mb-3">Estimasi Klaim</div>
          <div className="space-y-2">
            <div className="flex items-center justify-between"><span className="text-[10px] text-zinc-300">Base Rate</span><span className="text-xs font-semibold text-white">Rp {(MOCK_INACBGS.baseRate / 1000000).toFixed(1)}jt</span></div>
            <div className="flex items-center justify-between"><span className="text-[10px] text-zinc-300">Top-Up Kelas</span><span className="text-xs font-semibold text-emerald-400">+ Rp {(MOCK_INACBGS.topUp / 1000000).toFixed(1)}jt</span></div>
            <div className="pt-2 mt-2 border-t border-slate-700 flex items-center justify-between">
              <span className="text-[10px] font-medium text-zinc-300">Total Klaim</span>
              <span className="text-lg font-bold text-white">Rp {(MOCK_INACBGS.totalClaim / 1000000).toFixed(1)}jt</span>
            </div>
          </div>
        </div>
        <button className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2.5 rounded-xl transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]">
          <Calculator className="w-3.5 h-3.5" /> Verifikasi & Kirim Klaim
        </button>
      </div>
    </div>
  );

  const FarmasiCard = () => (
    <div className={cls(cardBase, cardHover, 'col-span-12 lg:col-span-4')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <Pill className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>e-Resep & Farmasi</span>
        </div>
        <span className="text-[9px] bg-emerald-50/80 text-emerald-600 font-semibold px-2 py-0.5 rounded-md border border-emerald-200/40">e-Fornas</span>
      </div>
      <div className="px-4 py-2 border-b border-zinc-100/50">
        <div className="flex gap-1">
          {['Semua', 'Terverifikasi', 'Menunggu', 'Siap'].map(tab => (
            <button key={tab} onClick={() => setActiveFarmasiTab(tab)}
              className={cls('text-[9px] font-semibold px-2 py-1 rounded-md transition-all',
                activeFarmasiTab === tab ? 'bg-indigo-50/80 text-indigo-700 border border-indigo-200/40' : 'text-zinc-400 hover:text-zinc-600'
              )}>{tab}</button>
          ))}
        </div>
      </div>
      <div className="divide-y divide-zinc-100/50 max-h-[200px] overflow-y-auto">
        {filteredFarmasi.map(f => (
          <div key={f.id} className="flex items-center gap-3 px-5 py-3 hover:bg-zinc-50/60 transition-all">
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-600"><Syringe className="w-3.5 h-3.5" /></div>
            <div className="flex-1 min-w-0">
              <div className="text-xs font-semibold text-zinc-700 truncate">{f.obat}</div>
              <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                <span>{f.pasien}</span><span>•</span><span>{f.jumlah} pcs</span>
              </div>
            </div>
            <span className={cls('text-[9px] font-semibold px-1.5 py-0.5 rounded-md border flex-shrink-0',
              f.status.includes('Terverifikasi') ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' :
              f.status.includes('Menunggu') ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' :
              'bg-blue-500/10 text-blue-600 border-blue-500/20'
            )}>{f.status}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const LabRadCard = () => (
    <div className={cls(cardBase, cardHover, 'col-span-12 lg:col-span-4')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <Droplets className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>Laboratorium & Radiologi</span>
        </div>
      </div>
      <div className="divide-y divide-zinc-100/50 max-h-[260px] overflow-y-auto">
        {[...MOCK_LAB, ...MOCK_RADIOLOGI].map(item => (
          <div key={item.id} className="flex items-center gap-3 px-5 py-3 hover:bg-zinc-50/60 transition-all">
            <div className={cls('w-7 h-7 rounded-lg flex items-center justify-center',
              'prioritas' in item && (item as any).prioritas === 'CITO' ? 'bg-rose-500/10 text-rose-600' : 'bg-violet-500/10 text-violet-600'
            )}>
              {'jenis' in item && (item.jenis === 'Ekokardiografi' || item.jenis === 'CT Scan' || item.jenis === 'Rontgen')
                ? <Scissors className="w-3.5 h-3.5" /> : <Droplets className="w-3.5 h-3.5" />
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-zinc-700 truncate">{item.pemeriksaan}</span>
                {'prioritas' in item && (item as any).prioritas === 'CITO' && (
                  <span className="text-[8px] font-bold bg-rose-500/10 text-rose-600 px-1 py-0.5 rounded border border-rose-500/20">CITO</span>
                )}
              </div>
              <div className="flex items-center gap-2 text-[10px] text-zinc-400 mt-0.5">
                <span>{item.pasien}</span><span>•</span><span>{item.waktu} lalu</span>
              </div>
            </div>
            <span className={cls('text-[9px] font-semibold px-1.5 py-0.5 rounded-md border flex-shrink-0',
              item.status === 'Selesai' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' :
              item.status === 'Proses' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' :
              'bg-zinc-100 text-zinc-600 border-zinc-200/50'
            )}>{item.status}</span>
          </div>
        ))}
      </div>
    </div>
  );

  const FinansialCard = () => (
    <div className={cls(cardBase, cardHover, 'col-span-12 lg:col-span-4')}>
      <div className={cardHeader}>
        <div className="flex items-center gap-2.5">
          <DollarSign className="w-4 h-4 text-zinc-400" />
          <span className={cardTitle}>Financial Summary</span>
        </div>
        <span className="text-[9px] bg-emerald-50/80 text-emerald-600 font-semibold px-2 py-0.5 rounded-md border border-emerald-200/40">Hari Ini</span>
      </div>
      <div className="p-4">
        <div className="bg-gradient-to-br from-slate-900 to-slate-800 rounded-xl p-4 mb-3">
          <div className="text-[9px] text-zinc-400/70 uppercase tracking-wider font-semibold">Total Pendapatan</div>
          <div className="text-xl font-bold text-white mt-1">Rp {(MOCK_FINANSIAL.totalPendapatan / 1000000).toFixed(1)}jt</div>
          <div className="flex items-center gap-3 mt-2 text-[10px]">
            <span className="text-emerald-400">↑ 12.5%</span>
            <span className="text-zinc-400">vs kemarin</span>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <div className="bg-zinc-50/70 border border-zinc-200/40 rounded-xl p-3">
            <div className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">Klaim BPJS</div>
            <div className="text-sm font-bold text-zinc-800 mt-0.5">Rp {(MOCK_FINANSIAL.totalKlaimBPJS / 1000000).toFixed(0)}jt</div>
          </div>
          <div className="bg-zinc-50/70 border border-zinc-200/40 rounded-xl p-3">
            <div className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">Tunai</div>
            <div className="text-sm font-bold text-zinc-800 mt-0.5">Rp {(MOCK_FINANSIAL.totalTunai / 1000000).toFixed(0)}jt</div>
          </div>
          <div className="bg-amber-50/60 border border-amber-200/40 rounded-xl p-3">
            <div className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">Piutang</div>
            <div className="text-sm font-bold text-amber-700 mt-0.5">Rp {(MOCK_FINANSIAL.totalPiutang / 1000000).toFixed(0)}jt</div>
          </div>
          <div className="bg-rose-50/60 border border-rose-200/40 rounded-xl p-3">
            <div className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">Klaim Pending</div>
            <div className="text-sm font-bold text-rose-600 mt-0.5">{MOCK_FINANSIAL.klaimPending}</div>
          </div>
        </div>
      </div>
    </div>
  );

  const PatientDetailModal = () => {
    if (!selectedPatient) return null;
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-zinc-900/20 backdrop-blur-sm" onClick={() => setSelectedPatient(null)}>
        <div ref={detailRef} className="w-full max-w-lg bg-white/95 backdrop-blur-xl border border-zinc-200/60 rounded-2xl shadow-[0_24px_80px_rgba(0,0,0,0.12)] overflow-hidden mx-4" onClick={e => e.stopPropagation()}>
          <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100/80">
            <div className="flex items-center gap-3">
              <div className={cls('w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold', statusVitalsBadge(selectedPatient.status))}>
                {selectedPatient.name.split(' ').slice(1).map(w => w[0]).join('').slice(0, 2) || selectedPatient.name[0]}
              </div>
              <div>
                <div className="text-sm font-semibold text-zinc-800">{selectedPatient.name}</div>
                <div className="text-[10px] text-zinc-400">RM {selectedPatient.noRM} • {selectedPatient.gender === 'L' ? 'Laki-laki' : 'Perempuan'} • {selectedPatient.age} th</div>
              </div>
            </div>
            <button onClick={() => setSelectedPatient(null)} className="text-zinc-400 hover:text-zinc-600 p-1 rounded-lg hover:bg-zinc-100 transition-all">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-3 gap-3">
              <div className="bg-zinc-50/70 rounded-xl p-3 text-center">
                <div className="text-lg font-bold text-zinc-800">{selectedPatient.heartRate}</div>
                <div className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold">HR (bpm)</div>
              </div>
              <div className="bg-zinc-50/70 rounded-xl p-3 text-center">
                <div className="text-lg font-bold text-zinc-800">{selectedPatient.systolicBP}/{selectedPatient.diastolicBP}</div>
                <div className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold">TD (mmHg)</div>
              </div>
              <div className="bg-zinc-50/70 rounded-xl p-3 text-center">
                <div className={cls('text-lg font-bold', selectedPatient.spo2 < 92 ? 'text-rose-600' : 'text-zinc-800')}>{selectedPatient.spo2}%</div>
                <div className="text-[9px] text-zinc-400 uppercase tracking-wider font-semibold">SpO₂</div>
              </div>
            </div>
            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between bg-zinc-50/70 rounded-xl px-4 py-3">
                <span className="text-zinc-400">Diagnosis</span>
                <span className="font-semibold text-zinc-800 text-right">{selectedPatient.diagnosis}</span>
              </div>
              <div className="flex items-center justify-between bg-zinc-50/70 rounded-xl px-4 py-3">
                <span className="text-zinc-400">Dokter</span>
                <span className="font-semibold text-zinc-800">{selectedPatient.doctor}</span>
              </div>
              <div className="flex items-center justify-between bg-zinc-50/70 rounded-xl px-4 py-3">
                <span className="text-zinc-400">Ruang / Bed</span>
                <span className="font-semibold text-zinc-800">{selectedPatient.ward} - {selectedPatient.bed}</span>
              </div>
              <div className="flex items-center justify-between bg-zinc-50/70 rounded-xl px-4 py-3">
                <span className="text-zinc-400">Status BPJS</span>
                <span className={cls('text-[10px] font-semibold px-2 py-0.5 rounded-md border', selectedPatient.bpjsVerified ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : 'bg-rose-500/10 text-rose-600 border-rose-500/20')}>
                  {selectedPatient.bpjsVerified ? 'Terverifikasi ✓' : 'Belum Validasi'}
                </span>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold py-2.5 rounded-xl transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]">
                <FileText className="w-3.5 h-3.5 inline mr-1.5" /> Buka Rekam Medis
              </button>
              <button className="flex-1 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-semibold py-2.5 rounded-xl transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]">
                <Activity className="w-3.5 h-3.5 inline mr-1.5" /> Vital Sign
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  const HeroMetric = ({ label, value, sub, icon: Icon, color, pulse }: { label: string; value: string; sub?: string; icon: any; color: string; pulse?: boolean }) => (
    <div className="flex items-center gap-3 bg-white/50 backdrop-blur-sm border border-zinc-200/40 rounded-xl px-4 py-3 shadow-[0_2px_12px_rgba(0,0,0,0.02)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md">
      <div className={cls('w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0', color)}><Icon className="w-4 h-4" /></div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-lg font-bold text-zinc-900 tracking-tight">{value}</span>
          {pulse && <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.5)] flex-shrink-0" />}
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold">{label}</span>
          {sub && <span className="text-[9px] font-semibold text-emerald-600">{sub}</span>}
        </div>
      </div>
    </div>
  );

  const viewHeader = (title: string, desc: string, action?: React.ReactNode) => (
    <div className="mb-5">
      <div className="flex items-center justify-between mb-3">
        <div><h2 className="text-lg font-bold text-zinc-800">{title}</h2><p className="text-xs text-zinc-400/80 mt-0.5">{desc}</p></div>
        <div className="flex items-center gap-2">
          {action}
          <div className="flex items-center gap-2 text-[10px] font-semibold text-zinc-400 bg-white/50 border border-zinc-200/30 rounded-xl px-3 py-1.5"><Clock className="w-3 h-3" /><ClockShort /></div>
        </div>
      </div>
      <div className="grid grid-cols-12 gap-3">
        <div className="col-span-12 md:col-span-3"><HeroMetric label="Pasien Hari Ini" value="142" icon={Users} color="bg-indigo-500/10 text-indigo-600" pulse /></div>
        <div className="col-span-12 md:col-span-3"><HeroMetric label={`Bed Occupancy`} value={`${borOverall}%`} sub={`${totalOccupied}/${totalBed}`} icon={BedDouble} color={parseFloat(borOverall) >= 85 ? 'bg-rose-500/10 text-rose-600' : parseFloat(borOverall) >= 70 ? 'bg-amber-500/10 text-amber-600' : 'bg-emerald-500/10 text-emerald-600'} pulse /></div>
        <div className="col-span-12 md:col-span-3"><HeroMetric label="Pendapatan" value={`Rp${(MOCK_FINANSIAL.totalPendapatan / 1000000).toFixed(0)}jt`} sub="↑12.5%" icon={DollarSign} color="bg-emerald-500/10 text-emerald-600" /></div>
        <div className="col-span-12 md:col-span-3"><HeroMetric label="SEP Hari Ini" value={String(MOCK_BPJS.sepToday)} sub={`${MOCK_BPJS.sepActive} aktif`} icon={Fingerprint} color="bg-violet-500/10 text-violet-600" pulse /></div>
      </div>
    </div>
  );
  const placeholderCards = [
    { id: 'registrasi', title: 'Registrasi Pasien', desc: 'Pendaftaran & administrasi pasien baru dan lama', Icon: ClipboardList, info: '24 pasien hari ini' },
    { id: 'antrian', title: 'Antrian & Scheduling', desc: 'Manajemen antrian poliklinik dan jadwal operasi', Icon: Calendar, info: '48 antrian aktif' },
    { id: 'poliklinik', title: 'Poliklinik / Rawat Jalan', desc: 'Layanan poli spesialis dan sub-spesialis', Icon: HeartPulse, info: '6 poli buka' },
    { id: 'igd', title: 'IGD / Gawat Darurat', desc: 'Penanganan pasien gawat darurat 24 jam', Icon: AlertTriangle, info: '3 pasien, 1 kritis' },
    { id: 'ranap', title: 'Rawat Inap', desc: 'Manajemen bangsal, perawatan, dan visite dokter', Icon: BedDouble, info: '42 pasien rawat inap' },
    { id: 'ok', title: 'Kamar Operasi / Bedah', desc: 'Jadwal operasi elektif dan cito', Icon: Scissors, info: '2 OK aktif, 3 terjadwal' },
    { id: 'emr', title: 'Rekam Medis / EMR', desc: 'Electronic Medical Record pasien terintegrasi', Icon: FileText, info: '1,242 berkas hari ini' },
    { id: 'lab', title: 'Laboratorium', desc: 'Pemeriksaan lab darah, urin, dan spesimen', Icon: Droplets, info: '12 sampel dalam proses' },
    { id: 'rad', title: 'Radiologi', desc: 'Pencitraan diagnostik: X-ray, CT, MRI, USG', Icon: Eye, info: '8 antrian radiologi' },
    { id: 'farmasi', title: 'Farmasi & Gudang', desc: 'Resep, e-Fornas, stok obat & logistik', Icon: Pill, info: '15 resep hari ini, 2 antrian' },
    { id: 'billing', title: 'Billing & Kasir', desc: 'Transaksi keuangan pasien rawat jalan & rawat inap', Icon: Receipt, info: 'Rp 87.5jt pendapatan hari ini' },
    { id: 'bpjs', title: 'BPJS / Klaim', desc: 'Verifikasi SEP, finger, VClaim, dan klaim INA-CBGs', Icon: Fingerprint, info: '89 klaim aktif' },
    { id: 'bpjs_antrian', title: 'BPJS Antrean Online', desc: 'Ambil antrean BPJS via Antrol', Icon: Clock, info: 'Antrean BPJS' },
    { id: 'bpjs_logs', title: 'BPJS Sync Logs', desc: 'Log request BPJS VClaim & Antrean', Icon: ClipboardList, info: 'Log integrasi BPJS' },
    { id: 'satusehat', title: 'SatuSehat / Integrasi', desc: 'FHIR R4 sync: Encounter, Condition, Observation, Procedure', Icon: Globe, info: '6 resource tersinkron' },
    { id: 'laporan', title: 'Laporan & Analitik', desc: 'Laporan manajemen, SIRS, dan dashboard operasional', Icon: BarChart3, info: '12 template laporan' },
    { id: 'master', title: 'Master Data', desc: 'Data referensi: ICD-10, ICD-9, tarif, obat, SDM', Icon: Database, info: '18 kategori master' },
    { id: 'pengaturan', title: 'Pengaturan', desc: 'Konfigurasi sistem, user, hak akses, dan integrasi', Icon: Settings, info: '32 opsi konfigurasi' },
    { id: 'antrian_mandiri', title: 'Antrian Mandiri', desc: 'Cek status antrian pasien secara mandiri', Icon: Users, info: 'Kiosk antrian pasien' },
    { id: 'queue_display', title: 'Tampilan TV Antrian', desc: 'Display nomor antrian real-time untuk ruang tunggu', Icon: Monitor, info: 'Tampilan TV publik' },
  ];

  const renderView = () => {
    if (currentView === 'dashboard') return (
      <div className="grid grid-cols-12 gap-5">
        <SurveillanceCard /><BedOccupancyCard /><InacbgsCard /><BPJSCard /><SatusehatCard />
        <LabRadCard /><FarmasiCard /><AlertsCard /><FinansialCard /><KPICard /><ActivityCard />
      </div>
    );
    const ViewComponent = MODULE_VIEWS[currentView];
    if (ViewComponent) return <ViewComponent />;
    return null;
  };

  useEffect(() => {
    if (!fullscreen) return;
    const handler = (e: KeyboardEvent) => { if (e.key === 'Escape') setFullscreen(false); };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [fullscreen]);

  if (fullscreen && currentView === 'queue_display') {
    const QD = MODULE_VIEWS['queue_display'];
    return (
      <div className="h-screen overflow-hidden bg-zinc-900 relative">
        <QD />
        <button onClick={() => setFullscreen(false)} className="absolute top-4 right-4 z-50 px-3 py-1.5 text-[10px] font-semibold bg-white/10 text-white/60 hover:text-white hover:bg-white/20 rounded-xl transition-all backdrop-blur-sm border border-white/10 opacity-0 hover:opacity-100 focus:opacity-100">Keluar (Esc)</button>
      </div>
    );
  }

  return (
    <div className="h-screen overflow-hidden bg-zinc-50/60 text-zinc-900 antialiased font-sans">
      <Sidebar />
      <div className={cls('h-screen flex flex-col transition-all duration-300', sidebarCollapsed ? 'ml-16' : 'ml-56')}>
        <Topbar />
        <SearchModal />
        <main className="flex-1 min-h-0 overflow-y-auto p-6">
          {viewHeader(
            currentView === 'dashboard' ? 'Command Center' : (placeholderCards.find(c => c.id === currentView)?.title || 'Dashboard'),
            currentView === 'dashboard' ? 'Clinical Surveillance & Operational Overview' : (placeholderCards.find(c => c.id === currentView)?.desc || ''),
            currentView === 'queue_display' ? <button onClick={() => setFullscreen(true)} className="px-3 py-1.5 text-[10px] font-semibold bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100/60 transition-all flex items-center gap-1.5 border border-indigo-200/40"><Monitor className="w-3 h-3" /> Layar Penuh</button> : undefined
          )}
          {renderView()}
          {currentView === 'dashboard' && <PatientDetailModal />}
          {currentView === 'dashboard' && (
            <div className="mt-6 flex items-center gap-6 bg-white/40 backdrop-blur-sm border border-zinc-200/40 rounded-2xl px-5 py-3 shadow-[0_2px_12px_rgba(0,0,0,0.02)]">
              <span className="text-[9px] text-zinc-400/70 uppercase tracking-wider font-semibold flex items-center gap-1.5"><Radio className="w-3 h-3" /> System</span>
              <div className="flex items-center gap-4 flex-1">
                <span className="flex items-center gap-1.5 text-[10px]"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /><span className="font-semibold text-zinc-700">Database</span><span className="text-zinc-400">PostgreSQL 16</span></span>
                <span className="flex items-center gap-1.5 text-[10px]"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /><span className="font-semibold text-zinc-700">VClaim</span><span className="text-zinc-400">2.0</span></span>
                <span className="flex items-center gap-1.5 text-[10px]"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /><span className="font-semibold text-zinc-700">Antrean</span><span className="text-zinc-400">Online</span></span>
                <span className="flex items-center gap-1.5 text-[10px]"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /><span className="font-semibold text-zinc-700">FHIR</span><span className="text-zinc-400">R4</span></span>
                <span className="flex items-center gap-1.5 text-[10px]"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /><span className="font-semibold text-zinc-700">INA-CBGs</span><span className="text-zinc-400">Simulasi</span></span>
              </div>
              <span className="text-[9px] text-zinc-400 font-mono">Uptime: 99.97%</span>
            </div>
          )}
          <footer className="flex items-center justify-between mt-6 pt-4 border-t border-zinc-200/40">
            <div className="text-[10px] text-zinc-400">
              <span className="font-semibold text-zinc-500">AOne SIMRS</span> v3.2.0 • RS Pendidikan Tipe A
            </div>
            <div className="flex items-center gap-3 text-[10px] text-zinc-400">
              <span className="flex items-center gap-1"><Wifi className="w-3 h-3" /> Server: <ClockDisplay /></span>
              <span className="flex items-center gap-1"><Printer className="w-3 h-3 text-zinc-500" /> Printer: <span className="flex items-center gap-1 text-emerald-600"><span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Online</span></span>
              <span className="flex items-center gap-1"><HeartPulse className="w-3 h-3 text-rose-400" /> All Systems Nominal</span>
            </div>
          </footer>
        </main>
      </div>
    </div>
  );
}
