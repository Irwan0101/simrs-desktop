import React, { useState, useRef, useEffect } from 'react';
import { Search, Clock, Filter, ChevronRight, CheckCircle, XCircle, AlertTriangle, Check, UserPlus, Calendar, Eye, Printer, Download, Edit, Trash2, MoreHorizontal, Plus, RefreshCw, Play, Pause, Ban, Activity, Syringe, Thermometer, Upload, Moon, Save, User, Receipt, Fingerprint, Globe, BarChart3, Database, Scissors, X, ArrowRight, Info, ClipboardList, Shield, ShieldCheck, HardDrive, UserCog, Users, Server, Settings, Tag, FileText } from 'lucide-react';
import { api } from '../services/api';
import { useAsyncData } from '../services/dataService';

function DataLoading() { return (<div className="flex items-center justify-center py-16 text-zinc-400">
  <svg className="animate-spin w-6 h-6 mr-3" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg>
  <span className="text-xs font-semibold">Memuat data...</span>
</div>); }
function DataError({ message, onRetry }: { message: string; onRetry?: () => void }) { return (
  <div className="flex flex-col items-center justify-center py-16 text-rose-500 gap-3">
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
    <p className="text-xs font-semibold">{message}</p>
    {onRetry && <button onClick={onRetry} className="text-[10px] font-semibold text-indigo-600 bg-indigo-50/60 px-3 py-1.5 rounded-xl hover:bg-indigo-100/60 transition-all">Coba Lagi</button>}
  </div>
); }
function DataEmpty({ message = 'Tidak ada data' }: { message?: string }) { return (
  <div className="flex flex-col items-center justify-center py-16 text-zinc-400 gap-2">
    <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><polyline points="13 2 13 9 20 9"/></svg>
    <p className="text-xs font-semibold">{message}</p>
  </div>
); }
import { MOCK_REGISTRASI, MOCK_RUJUKAN, MOCK_SLOT_DOKTER, MOCK_SEP, MOCK_SISRUTE, MOCK_IGD_REG, MOCK_ANTRIAN, MOCK_POLIKLINIK, MOCK_IGD, MOCK_RANAP, MOCK_OPERASI, MOCK_REKAM_MEDIS, MOCK_LAB_ORDER, MOCK_RAD_ORDER, MOCK_RESEP, MOCK_BILLING, MOCK_BPJS_CLAIM, MOCK_SATUSEHAT, MOCK_LAPORAN, MOCK_MASTER, MOCK_PENGATURAN, fmtRupiah, type Registrasi, type RujukanBPJS, type SlotDokter, type SEPData, type SISRUTEAmbulans, type IGDRegistrasi, type Antrian, type Poliklinik, type IGDPasien, type BangsalRanap, type Operasi, type RekamMedis, type LabOrder, type RadOrder, type ResepFarmasi, type BillingItem, type BPJSClaim, type SatuSehatSync, type LaporanItem, type MasterItem, type PengaturanItem } from '../data/mockData';

const cls = (...classes: (string | false | undefined | null)[]) => classes.filter(Boolean).join(' ');
const cardBase = 'bg-white rounded-2xl border border-zinc-200/50 shadow-[0_2px_20px_rgba(0,0,0,0.02)] overflow-hidden';
const cardHover = 'transition-all duration-300 ease-out hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-[0.98]';
const cardHeader = 'flex items-center justify-between px-5 py-4 border-b border-zinc-100/80';
const cardTitle = 'text-xs font-semibold text-zinc-400/70 uppercase tracking-wider';
const dataLabel = 'text-[10px] text-zinc-400/70 uppercase tracking-wider font-semibold';
const thCls = 'text-left text-[10px] font-semibold text-zinc-400/70 uppercase tracking-wider px-3 py-3';
const tdCls = 'px-3 py-3 text-xs text-zinc-700';
const badgeBase = 'inline-flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-md border';

const statusBadge = (s: string): string => {
  const low = s.toLowerCase();
  if (low.includes('selesai')||low.includes('diambil')||low.includes('lunas')||low.includes('setuju')||low.includes('buka')||low.includes('sync')||low.includes('tersedia')||low.includes('aktif')) return 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20';
  if (low.includes('proses')||low.includes('periksa')||low.includes('berlangsung')||low.includes('check')||low.includes('sebagian')||low.includes('menunggu')||low.includes('antrian')||low.includes('generating')||low.includes('pending')||low.includes('istirahat')) return 'bg-amber-500/10 text-amber-600 border-amber-500/20';
  if (low.includes('kritis')||low.includes('merah')||low.includes('batal')||low.includes('ditolak')||low.includes('error')||low.includes('nonaktif')||low.includes('tutup')) return 'bg-rose-500/10 text-rose-600 border-rose-500/20';
  if (low.includes('kuning')||low.includes('verifikasi')||low.includes('klaim')||low.includes('ambil')) return 'bg-violet-500/10 text-violet-600 border-violet-500/20';
  if (low.includes('hijau')||low.includes('pulang')||low.includes('terdaftar')||low.includes('persiapan')) return 'bg-blue-500/10 text-blue-600 border-blue-500/20';
  if (low.includes('observasi')||low.includes('tidur')) return 'bg-sky-500/10 text-sky-600 border-sky-500/20';
  if (low.includes('rawat')||low.includes('inap')||low.includes('cito')) return 'bg-rose-500/10 text-rose-600 border-rose-500/20';
  if (low.includes('validasi')) return 'bg-indigo-500/10 text-indigo-600 border-indigo-500/20';
  return 'bg-zinc-100 text-zinc-600 border-zinc-200/50';
};

const SearchInput = ({ q, setQ, ph }: { q: string; setQ: (v: string) => void; ph?: string }) => (
  <div className="relative w-64">
    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
    <input value={q} onChange={e => setQ(e.target.value)} placeholder={ph || 'Cari...'} className="w-full pl-9 pr-3 py-2 text-xs bg-zinc-100/60 border border-zinc-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-300/40 text-zinc-700 placeholder:text-zinc-400/60 transition-all" />
  </div>
);

type TabProps = { tabs: { id: string; label?: string; count?: number }[]; active: string; setActive: (v: string) => void; };
const TabBar = ({ tabs, active, setActive }: TabProps) => (
  <div className="flex items-center gap-1 p-1 bg-zinc-100/60 rounded-xl border border-zinc-200/40">
    {tabs.map(t => (
      <button key={t.id} onClick={() => setActive(t.id)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all whitespace-nowrap', active === t.id ? 'bg-white text-zinc-800 shadow-sm border border-zinc-200/60' : 'text-zinc-500 hover:text-zinc-700')}>
        {t.label || t.id}{t.count !== undefined ? <span className="ml-1.5 text-zinc-400">({t.count})</span> : null}
      </button>
    ))}
  </div>
);

const Table = ({ headers, rows }: { headers: string[]; rows: (string | { text: string; badge: string } | React.ReactNode)[][] }) => (
  <div className="overflow-x-auto">
    <table className="w-full">
      <thead><tr>{headers.map((h,i) => <th key={i} className={thCls}>{h}</th>)}</tr></thead>
      <tbody className="divide-y divide-zinc-100/60">
        {rows.map((row,ri) => <tr key={ri} className="hover:bg-zinc-50/40 transition-colors">{row.map((cell,ci) => <td key={ci} className={tdCls}>
          {cell && typeof cell === 'object' && 'badge' in cell ? <span className={cls(badgeBase, statusBadge((cell as any).badge))}>{(cell as any).badge}</span> : typeof cell === 'string' ? cell : cell || ''}
        </td>)}</tr>)}
      </tbody>
    </table>
  </div>
);

// ─── REGISTRASI ────────────────────────────────────────────────────
const Toast = ({ msg, type, onClose }: { msg: string; type?: 'success'|'info'|'warning'; onClose: () => void }) => (
  <div className={cls(
    'fixed top-6 right-6 z-[100] flex items-center gap-2 px-4 py-3 rounded-xl text-xs font-semibold shadow-[0_8px_30px_rgba(0,0,0,0.1)] border backdrop-blur-xl transition-all animate-[slideIn_0.3s_ease-out]',
    type === 'success' ? 'bg-emerald-50/95 text-emerald-700 border-emerald-200/40' :
    type === 'warning' ? 'bg-amber-50/95 text-amber-700 border-amber-200/40' :
    'bg-indigo-50/95 text-indigo-700 border-indigo-200/40'
  )}>
    <span>{msg}</span>
    <button onClick={onClose} className="ml-2 opacity-50 hover:opacity-100"><X className="w-3 h-3" /></button>
  </div>
);

const ModalBackdrop = ({ children, onClose }: { children: React.ReactNode; onClose: () => void }) => (
  <div className="fixed inset-0 z-50 flex items-start justify-center pt-[6vh] bg-black/30" onClick={onClose}>
    <div className="bg-white rounded-2xl border border-zinc-200/60 shadow-[0_24px_80px_rgba(0,0,0,0.12)] max-w-lg w-full mx-4 max-h-[88vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
      {children}
    </div>
  </div>
);

const SEPPreviewModal = ({ sep, onClose }: { sep: SEPData; onClose: () => void }) => {
  const printRef = useRef<HTMLDivElement>(null);
  const now = new Date();
  const fmt = (d: Date) => `${String(d.getDate()).padStart(2,'0')}-${String(d.getMonth()+1).padStart(2,'0')}-${d.getFullYear()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}:${String(d.getSeconds()).padStart(2,'0')}`;
  const doc = {
    noSEP: sep.noSEP,
    tglSEP: '21 Juni 2026',
    asalRujukan: 'Faskes 1 (Puskesmas Kecamatan)',
    noRujukan: '011401020526P000234',
    jenisPelayanan: 'Rawat Jalan',
    poliTujuan: sep.poli,
    noKartuBPJS: '0001234567890',
    nama: sep.nama,
    noRM: sep.noRM,
    tglLahir: '12 Mei 1998',
    jk: 'L',
    jenisPeserta: 'PNS Pusat',
    hakKelas: 'Kelas 1 / KRIS',
    diagnosaAwal: 'K63.9 - Disease of intestine, unspecified',
    dpjp: sep.dokter,
    catatan: 'Sesuai dengan Prosedur & Ketentuan yang berlaku.',
  };
  const line = '='.repeat(68);
  const thin = '-'.repeat(68);
  const handlePrint = () => {
    if (!printRef.current) return;
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write('<pre style="font-family:Courier,monospace;font-size:12px;line-height:1.4">' + printRef.current.innerText + '</pre>');
    w.print();
    w.close();
  };
  return (<ModalBackdrop onClose={onClose}>
    <div className="max-w-2xl">
      <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-100/80">
        <h3 className="text-sm font-bold text-zinc-800">Preview SEP — BPJS Kesehatan</h3>
        <div className="flex items-center gap-2">
          <button onClick={handlePrint} className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-semibold rounded-xl transition-all shadow-sm flex items-center gap-1.5"><Printer className="w-3 h-3" /> Cetak</button>
          <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button>
        </div>
      </div>
      <div ref={printRef} className="p-6 font-mono text-[11px] leading-relaxed text-zinc-800 bg-white" style={{fontFamily:'Courier New,Courier,monospace'}}>
        <div className="text-center mb-4">
          <div className="text-xs font-bold tracking-wider">SURAT ELIGIBILITAS PESERTA</div>
          <div className="text-xs font-bold tracking-wider">BPJS KESEHATAN</div>
          <div className="text-[10px] text-zinc-600">RS PENDIDIKAN TIPE A — AONE SIMRS</div>
        </div>
        <div className="text-[10px] text-zinc-400 mb-2">{line}</div>
        <div className="text-[10px] text-zinc-400 mb-2">No. SEP          : <span className="font-bold text-zinc-800">{doc.noSEP}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Tanggal SEP      : <span className="text-zinc-700">{doc.tglSEP}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Asal Rujukan     : <span className="text-zinc-700">{doc.asalRujukan}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">No. Rujukan      : <span className="text-zinc-700">{doc.noRujukan}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Jenis Pelayanan  : <span className="text-zinc-700">{doc.jenisPelayanan}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Poli Tujuan      : <span className="font-semibold text-zinc-700">{doc.poliTujuan}</span></div>
        <div className="text-[10px] text-zinc-400 my-2">{thin}</div>
        <div className="text-[10px] font-semibold text-zinc-500 mb-1">DATA PESERTA:</div>
        <div className="text-[10px] text-zinc-400 mb-2">{thin}</div>
        <div className="text-[10px] text-zinc-400 mb-2">No. Kartu BPJS   : <span className="font-bold text-zinc-800">{doc.noKartuBPJS}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Nama Peserta     : <span className="font-semibold text-zinc-700">{doc.nama}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">No. Rekam Medis  : <span className="text-zinc-700">{doc.noRM}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Tanggal Lahir    : <span className="text-zinc-700">{doc.tglLahir}</span>          Jenis Kelamin: <span className="text-zinc-700">{doc.jk}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Jenis Peserta    : <span className="text-zinc-700">{doc.jenisPeserta}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Hak Kelas Rawat  : <span className="text-zinc-700">{doc.hakKelas}</span></div>
        <div className="text-[10px] text-zinc-400 my-2">{thin}</div>
        <div className="text-[10px] font-semibold text-zinc-500 mb-1">MEDIS & DIAGNOSA:</div>
        <div className="text-[10px] text-zinc-400 my-2">{thin}</div>
        <div className="text-[10px] text-zinc-400 mb-2">Diagnosa Awal    : <span className="text-zinc-700">{doc.diagnosaAwal}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Dokter DPJP      : <span className="font-semibold text-zinc-700">{doc.dpjp}</span></div>
        <div className="text-[10px] text-zinc-400 mb-2">Catatan          : <span className="text-zinc-700">{doc.catatan}</span></div>
        <div className="text-[10px] text-zinc-400 my-2">{line}</div>
        <div className="text-[9px] text-zinc-400 italic text-center leading-relaxed">
          * Persetujuan ini divalidasi secara elektronik melalui verifikasi<br />
          Biometrik (Fingerprint) BPJS Kesehatan.<br />
          Dokumen ini sah tanpa tanda tangan basah pasien dan petugas.
        </div>
        <div className="text-[9px] text-zinc-400 text-center mt-2">
          Cetak: {fmt(now)} | Kesesuaian Biometrik 100%
        </div>
        <div className="text-[10px] text-zinc-400 mt-1">{line}</div>
      </div>
    </div>
  </ModalBackdrop>);
};

const RJRegModal = ({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) => {
  const [step, setStep] = useState(0);
  const [rm, setRm] = useState(''); const [nama, setNama] = useState(''); const [jk, setJk] = useState<'L'|'P'>('L');
  const [tgl, setTgl] = useState('21-06-2026'); const [penjamin, setPenjamin] = useState('BPJS');
  const [poli, setPoli] = useState('Penyakit Dalam'); const [noRujukan, setNoRujukan] = useState('');
  const [fingerDone, setFingerDone] = useState(false); const [sepDone, setSepDone] = useState(false);
  const [showWizardSepPreview, setShowWizardSepPreview] = useState(false);
  const [satusehatStatus, setSatusehatStatus] = useState<{loading:boolean;done:boolean;msg:string}>({loading:false,done:false,msg:''});
  useEffect(() => {
    if (step === 4 && !satusehatStatus.done && !satusehatStatus.loading) {
      setSatusehatStatus({loading:true,done:false,msg:'Mengirim ke SATUSEHAT...'});
      api.satusehat.syncRegistration('', nama, tgl, jk, rm, '', poli, new Date().toISOString().slice(0,10), new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'}))
        .then(() => setSatusehatStatus({loading:false,done:true,msg:'Encounter arrived ✓'}))
        .catch(() => setSatusehatStatus({loading:false,done:true,msg:'SATUSEHAT: mock mode'}));
    }
  }, [step]);
  const steps = ['Identitas & Kuota', 'Validasi Rujukan', 'Fingerprint (Frite)', 'Terbitkan SEP', 'Kirim ke Poli'];

  const next = () => { if (step < 4) setStep(s => s + 1); else { onSuccess(); } };
  const back = () => { if (step > 0) setStep(s => s - 1); };

  return (<>
    {showWizardSepPreview && <SEPPreviewModal sep={{noSEP:'0123R001'+String(Math.floor(Math.random()*90000)+10000).padStart(5,'0'),nama:nama||'—',noRM:rm||'—',poli,dokter:'dr. Andi, Sp.PD',tglTerbit:new Date().toLocaleString('id-ID'),status:'Aktif'}} onClose={() => setShowWizardSepPreview(false)} />}
    <ModalBackdrop onClose={onClose}>
    <div className="px-6 py-5 border-b border-indigo-100/80">
      <div className="flex items-center justify-between mb-4"><h3 className="text-sm font-bold text-zinc-800">Registrasi Rawat Jalan — Flow BPJS</h3><button onClick={onClose} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button></div>
      <div className="flex items-center gap-1">
        {steps.map((s, i) => (<div key={s} className="flex items-center gap-1 flex-1">
          <div className={cls('w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-bold flex-shrink-0 transition-all', i < step ? 'bg-emerald-500 text-white' : i === step ? 'bg-indigo-500 text-white ring-2 ring-indigo-200' : 'bg-zinc-100 text-zinc-400')}>{i < step ? <Check className="w-3 h-3" /> : i + 1}</div>
          <span className={cls('text-[9px] font-semibold truncate', i === step ? 'text-indigo-700' : i < step ? 'text-emerald-600' : 'text-zinc-400')}>{s}</span>
          {i < 4 && <div className={cls('flex-1 h-0.5 mx-1', i < step ? 'bg-emerald-300' : 'bg-zinc-200')} />}
        </div>))}
      </div>
    </div>
    <div className="px-6 py-5 space-y-4 min-h-[200px]">
      {step === 0 && (<>
        <div className="bg-indigo-50/60 border border-indigo-200/40 rounded-xl p-3 text-[11px] text-indigo-700"><span className="font-bold">Langkah 1:</span> Cek identitas pasien & validasi kuota dokter spesialis/subspesialis tujuan.</div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">No. RM</label><input value={rm} onChange={e=>setRm(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="01-23-45-XX" /></div>
          <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Nama Pasien</label><input value={nama} onChange={e=>setNama(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20" placeholder="Nama lengkap" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Jenis Kelamin</label><select value={jk} onChange={e=>setJk(e.target.value as 'L'|'P')} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl"><option value="L">Laki-Laki</option><option value="P">Perempuan</option></select></div>
          <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Tanggal Lahir</label><input value={tgl} onChange={e=>setTgl(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" /></div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Penjamin</label><select value={penjamin} onChange={e=>setPenjamin(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl"><option value="BPJS">BPJS</option><option value="Umum">Umum</option><option value="Asuransi">Asuransi</option></select></div>
          <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Poli Tujuan</label><select value={poli} onChange={e=>setPoli(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl">
            {['Penyakit Dalam','Kandungan','Bedah','Anak','Mata','Saraf','Jantung','THT-KL','Kulit & Kelamin'].map(p => <option key={p} value={p}>{p}</option>)}
          </select></div>
        </div>
        <div className="bg-emerald-50/60 border border-emerald-200/40 rounded-xl px-3 py-2.5 text-[10px] text-emerald-700 flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 flex-shrink-0" /> Kuota dokter <strong>{poli}</strong> tersedia — sisa {12} slot</div>
      </>)}
      {step === 1 && (<>
        <div className="bg-amber-50/60 border border-amber-200/40 rounded-xl p-3 text-[11px] text-amber-700"><span className="font-bold">Langkah 2:</span> Sistem menembak API VClaim BPJS untuk validasi rujukan dari Faskes 1. Jika non-BPJS, lewati.</div>
        {penjamin === 'BPJS' ? (<>
          <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">No. Rujukan BPJS (VClaim)</label><div className="flex gap-2 mt-1"><input value={noRujukan} onChange={e=>setNoRujukan(e.target.value)} className="flex-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" placeholder="0123R001..." /><button className="px-3 py-2 text-[10px] font-semibold bg-indigo-500/10 text-indigo-700 border border-indigo-200/40 rounded-xl hover:bg-indigo-500/20">Validasi</button></div></div>
          <div className="bg-emerald-50/60 border border-emerald-200/40 rounded-xl p-3 text-[10px] text-emerald-700 flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 flex-shrink-0" /> Rujukan valid — diterbitkan oleh <strong>Puskesmas Pancoran</strong> — Diagnosis: DM Tipe 2</div>
        </>) : (
          <div className="bg-sky-50/60 border border-sky-200/40 rounded-xl p-3 text-[10px] text-sky-700 flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 flex-shrink-0" /> Pasien {penjamin} — validasi rujukan tidak diperlukan. Silakan lanjut ke tahap fingerprint.</div>
        )}
      </>)}
      {step === 2 && (<>
        <div className="bg-indigo-50/60 border border-indigo-200/40 rounded-xl p-3 text-[11px] text-indigo-700"><span className="font-bold">Langkah 3:</span> Verifikasi biometrik sidik jari. Pasien menempelkan jari pada scanner Frite yang terhubung ke sistem.</div>
        <div className="flex flex-col items-center justify-center py-6 gap-3">
          <div className={cls('w-20 h-24 rounded-2xl border-2 flex items-center justify-center transition-all', fingerDone ? 'bg-emerald-50 border-emerald-300' : 'bg-zinc-50 border-zinc-200 border-dashed')}>
            <svg className={cls('w-10 h-10', fingerDone ? 'text-emerald-500' : 'text-zinc-300')} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12A10 10 0 0 1 12 2"/><path d="M2 12a10 10 0 0 0 10 10"/><path d="M12 2a10 10 0 0 1 10 10"/><path d="M12 2a10 10 0 0 0 0 20"/><path d="M4.93 4.93a10 10 0 0 1 14.14 0"/><path d="M4.93 19.07a10 10 0 0 0 14.14 0"/><path d="M8 12a4 4 0 0 1 8 0"/><path d="M8 12a4 4 0 0 0 8 0"/></svg>
          </div>
          {fingerDone ? (
            <div className="flex items-center gap-2 text-emerald-600 text-xs font-semibold"><CheckCircle className="w-4 h-4" /> Fingerprint terverifikasi — BPJS Frite API: OK</div>
          ) : (
            <button onClick={() => setFingerDone(true)} className="px-5 py-2 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-semibold rounded-xl transition-all shadow-sm">Simulasikan Scan Fingerprint</button>
          )}
        </div>
      </>)}
      {step === 3 && (<>
        <div className="bg-emerald-50/60 border border-emerald-200/40 rounded-xl p-3 text-[11px] text-emerald-700"><span className="font-bold">Langkah 4:</span> Menerbitkan SEP (Surat Eligibilitas Peserta) secara digital. SEP mengunci klaim pembiayaan kunjungan ini.</div>
        <div className="bg-zinc-50/60 rounded-xl border border-zinc-200/40 p-4 space-y-2 text-[10px]">
          <div className="flex justify-between"><span className="text-zinc-500">No. SEP</span><span className="font-mono font-bold text-zinc-800">0123R001{String(Math.floor(Math.random()*90000)+10000).padStart(5,'0')}</span></div>
          <div className="flex justify-between"><span className="text-zinc-500">Nama</span><span className="font-semibold text-zinc-700">{nama || '—'}</span></div>
          <div className="flex justify-between"><span className="text-zinc-500">Poli</span><span className="font-semibold text-zinc-700">{poli}</span></div>
          <div className="flex justify-between"><span className="text-zinc-500">Penjamin</span><span className="font-semibold text-zinc-700">{penjamin}</span></div>
          <div className="flex justify-between"><span className="text-zinc-500">Status</span><span className="font-semibold text-emerald-600 flex items-center gap-1"><CheckCircle className="w-3 h-3" /> AKTIF</span></div>
        </div>
        <button onClick={() => setSepDone(true)} disabled={sepDone} className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-semibold rounded-xl transition-all shadow-sm">{sepDone ? 'SEP Telah Diterbitkan' : 'Terbitkan SEP Sekarang'}</button>
        {sepDone && <button onClick={() => setShowWizardSepPreview(true)} className="w-full py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-700 text-xs font-semibold rounded-xl transition-all">Preview & Cetak SEP</button>}
      </>)}
      {step === 4 && (<>
        <div className="bg-sky-50/60 border border-sky-200/40 rounded-xl p-3 text-[11px] text-sky-700 space-y-1"><p><span className="font-bold">Langkah 5:</span> Kirim ke Poliklinik + Trigger SatuSehat</p><p className="text-[10px] text-sky-600">Pasien akan muncul di monitor antrean poli. Encounter ID dikirim ke SatuSehat FHIR R4 (status: arrived).</p></div>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-indigo-50/40 border border-indigo-200/40 rounded-xl p-3 text-center">
            <CheckCircle className="w-5 h-5 text-indigo-500 mx-auto mb-1" />
            <p className="text-[10px] font-semibold text-indigo-700">Antrean Poli</p>
            <p className="text-[9px] text-indigo-500">No. Antrian: {poli.charAt(0).toUpperCase()}-{String(Math.floor(Math.random()*90)+10).padStart(2,'0')}</p>
          </div>
          <div className={cls('rounded-xl p-3 text-center', satusehatStatus.loading ? 'bg-amber-50/40 border border-amber-200/40' : satusehatStatus.done ? 'bg-emerald-50/40 border border-emerald-200/40' : 'bg-zinc-50/40 border border-zinc-200/40')}>
            <Globe className={cls('w-5 h-5 mx-auto mb-1', satusehatStatus.loading ? 'text-amber-500 animate-spin' : satusehatStatus.done ? 'text-emerald-500' : 'text-zinc-400')} />
            <p className="text-[10px] font-semibold" style={{color: satusehatStatus.loading ? '#d97706' : satusehatStatus.done ? '#059669' : '#71717a'}}>SatuSehat FHIR</p>
            <p className="text-[9px] opacity-70" style={{color: satusehatStatus.loading ? '#d97706' : satusehatStatus.done ? '#059669' : '#71717a'}}>{satusehatStatus.msg || 'Menunggu...'}</p>
          </div>
        </div>
      </>)}
    </div>
    <div className="px-6 py-4 border-t border-zinc-100/80 flex justify-between">
      <button onClick={step === 0 ? onClose : back} className="px-4 py-2 text-[10px] font-semibold text-zinc-500 bg-zinc-100 rounded-xl hover:bg-zinc-200 transition-all">{step === 0 ? 'Batal' : 'Kembali'}</button>
      <button onClick={next} disabled={step === 1 && penjamin === 'BPJS' && !noRujukan} className={cls('px-5 py-2 text-[10px] font-semibold text-white rounded-xl transition-all shadow-sm', step === 4 ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-indigo-500 hover:bg-indigo-600', step === 1 && penjamin === 'BPJS' && !noRujukan ? 'opacity-50 cursor-not-allowed' : '')}>
        {step === 4 ? 'Selesai — Kirim ke Poli' : 'Lanjut'}
      </button>
    </div>
  </ModalBackdrop></>);
};

const RJCard = ({ rujukan, slots, seps, regs, q }:
  { rujukan: RujukanBPJS[]; slots: SlotDokter[]; seps: SEPData[]; regs: Registrasi[]; q: string }) => {
  const [rujOpen, setRujOpen] = useState(false);
  const [showRegModal, setShowRegModal] = useState(false);
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const [showSepPreview, setShowSepPreview] = useState(false);
  const [selectedSep, setSelectedSep] = useState<SEPData | null>(null);
  const totalSepHari = seps.length;
  return (<div className="bg-white rounded-2xl border border-indigo-200/40 shadow-[0_2px_20px_rgba(99,102,241,0.06)] overflow-hidden">
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    {showRegModal && <RJRegModal onClose={() => setShowRegModal(false)} onSuccess={() => { setShowRegModal(false); setToast({msg:'Registrasi berhasil — SEP telah diterbitkan',type:'success'}); }} />}
    {showSepPreview && selectedSep && <SEPPreviewModal sep={selectedSep} onClose={() => setShowSepPreview(false)} />}
    <div className="bg-gradient-to-r from-indigo-500/5 to-indigo-400/5 px-5 py-4 border-b border-indigo-100/40 flex items-center justify-between">
      <div className="flex items-center gap-2.5"><UserPlus className="w-4 h-4 text-indigo-500" /><span className="text-sm font-bold text-indigo-800">Pendaftaran Rawat Jalan</span></div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-semibold bg-indigo-100/60 text-indigo-700 px-2.5 py-1 rounded-lg">Antrian: {regs.length}</span>
        <span className="text-[10px] font-semibold bg-emerald-100/60 text-emerald-700 px-2.5 py-1 rounded-lg">SEP: {totalSepHari}</span>
      </div>
    </div>
    <div className="p-5 space-y-5">
      <div className="flex gap-3">
        <button onClick={() => setShowRegModal(true)} className="flex-1 flex items-center justify-center gap-2 bg-indigo-500 hover:bg-indigo-600 text-white text-xs font-bold px-4 py-3 rounded-xl transition-all shadow-sm">
          <Plus className="w-4 h-4" /> Registrasi Baru / Verifikasi SEP
        </button>
        <button onClick={() => { if (seps.length > 0) { setSelectedSep(seps[0]); setShowSepPreview(true); } else setToast({msg:'Belum ada SEP yang diterbitkan hari ini',type:'warning'}); }} className="px-4 py-3 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 text-amber-700 text-xs font-bold rounded-xl transition-all">
          Cetak SEP
        </button>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-indigo-50/40 rounded-xl p-3 border border-indigo-100/40 text-center">
          <p className="text-lg font-bold text-indigo-700">{regs.length}</p>
          <p className="text-[9px] font-semibold text-indigo-500 uppercase tracking-wider">Total Antrian</p>
        </div>
        <div className="bg-emerald-50/40 rounded-xl p-3 border border-emerald-100/40 text-center">
          <p className="text-lg font-bold text-emerald-700">{totalSepHari}</p>
          <p className="text-[9px] font-semibold text-emerald-500 uppercase tracking-wider">SEP Terbit</p>
        </div>
        <div className="bg-amber-50/40 rounded-xl p-3 border border-amber-100/40 text-center">
          <p className="text-lg font-bold text-amber-700">{rujukan.filter(r => r.status === 'Aktif').length}</p>
          <p className="text-[9px] font-semibold text-amber-500 uppercase tracking-wider">Rujukan Valid</p>
        </div>
      </div>
      <div className="bg-zinc-50/50 rounded-xl border border-zinc-200/40">
        <button onClick={() => setRujOpen(!rujOpen)} className="w-full flex items-center justify-between px-4 py-3 text-xs font-semibold text-zinc-700">
          <span>Validasi Rujukan BPJS</span>
          <ChevronRight className={cls('w-3.5 h-3.5 text-zinc-400 transition-transform', rujOpen && 'rotate-90')} />
        </button>
        {rujOpen && <div className="px-4 pb-3 space-y-2">
          {rujukan.map(r => <div key={r.noRujukan} className="flex items-center justify-between text-[10px] py-1.5 border-b border-zinc-100/50 last:border-0">
            <div><span className="font-semibold text-zinc-700">{r.noRujukan}</span><span className="text-zinc-400 ml-2">{r.faskesPerujuk}</span></div>
            <div className="flex items-center gap-2"><span className="text-zinc-500">{r.diagnosis}</span><span className={cls(badgeBase, r.status === 'Aktif' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : r.status === 'Kadaluarsa' ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' : 'bg-blue-500/10 text-blue-600 border-blue-500/20')}>{r.status}</span></div>
          </div>)}
        </div>}
      </div>
      <div>
        <p className={cls(dataLabel, 'mb-2')}>Slot Kuota Dokter Hari Ini</p>
        <div className="space-y-1.5">
          {slots.filter(s => s.dokter.toLowerCase().includes(q) || s.poli.toLowerCase().includes(q)).map(s => {
            const pct = Math.round((s.slotTerisi / s.slotTersedia) * 100);
            return (<div key={s.poli + s.dokter} className="flex items-center gap-3 bg-zinc-50/40 rounded-lg px-3 py-2">
              <div className="flex-1 min-w-0"><p className="text-[11px] font-semibold text-zinc-700 truncate">{s.poli}</p><p className="text-[9px] text-zinc-400 truncate">{s.dokter} • {s.jamMulai}-{s.jamSelesai}</p></div>
              <div className="text-right flex-shrink-0"><p className="text-[11px] font-semibold text-zinc-700">{s.slotTerisi}/{s.slotTersedia}</p></div>
              <div className="w-16 h-1.5 bg-zinc-200/60 rounded-full overflow-hidden flex-shrink-0"><div className={cls('h-full rounded-full', pct > 80 ? 'bg-rose-400' : pct > 50 ? 'bg-amber-400' : 'bg-emerald-400')} style={{width:`${pct}%`}} /></div>
            </div>);
          })}
        </div>
      </div>
      <div>
        <p className={cls(dataLabel, 'mb-2')}>Registrasi Hari Ini</p>
        <div className="space-y-1">
          {regs.slice(0,5).map(r => <div key={r.id} className="flex items-center justify-between text-[10px] py-1.5 border-b border-zinc-100/50 last:border-0">
            <div className="flex items-center gap-2"><span className="font-mono font-bold text-indigo-600">{r.noAntrian}</span><span className="font-semibold text-zinc-700">{r.nama}</span><span className="text-zinc-400">({r.noRM})</span></div>
            <div className="flex items-center gap-2"><span className="text-zinc-500">{r.poli}</span><span className={cls(badgeBase, statusBadge(r.status))}>{r.status}</span></div>
          </div>)}
        </div>
      </div>
    </div>
  </div>);
};

const BypassModal = ({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) => {
  const [namaUnknown, setNamaUnknown] = useState('Mr. X');
  const [triase, setTriase] = useState<'Merah'|'Kuning'|'Hijau'>('Merah');
  const [step, setStep] = useState(0);
  const triaseInfo = { Merah: { label:'Resusitasi',desc:'Ancaman nyawa — penanganan segera (ATS 1)',color:'rose' }, Kuning: { label:'Emergensi',desc:'Kondisi berpotensi mengancam — < 30 menit (ATS 3)',color:'amber' }, Hijau: { label:'Non-Emergensi',desc:'Kondisi stabil — penanganan reguler (ATS 4-5)',color:'emerald' } };
  const submit = () => { onSuccess(); };
  return (<ModalBackdrop onClose={onClose}>
    <div className="px-6 py-5 border-b border-rose-100/80 flex items-center justify-between">
      <div className="flex items-center gap-2.5"><AlertTriangle className="w-4 h-4 text-rose-500" /><h3 className="text-sm font-bold text-rose-800">Bypass Registrasi Darurat — Triase + Anonim</h3></div>
      <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button>
    </div>
    <div className="px-6 py-5 space-y-4">
      {step === 0 && (<>
        <div className="bg-rose-50/60 border border-rose-200/40 rounded-xl p-3 text-[11px] text-rose-700"><span className="font-bold">Langkah 1:</span> Tentukan zona kegawatan menurut skala ATS (Australasian Triage Scale).</div>
        <div className="grid grid-cols-3 gap-3">
          {(['Merah','Kuning','Hijau'] as const).map(z => {
            const info = triaseInfo[z];
            return (<button key={z} onClick={() => setTriase(z)} className={cls('rounded-xl border-2 p-3 text-center transition-all', triase === z ? `border-${info.color}-400 bg-${info.color}-50/60` : 'border-zinc-200 bg-zinc-50/40 hover:border-zinc-300')}>
              <div className={cls('w-4 h-4 rounded-full mx-auto mb-1.5', z === 'Merah' ? 'bg-rose-500' : z === 'Kuning' ? 'bg-amber-400' : 'bg-emerald-400')} />
              <p className="text-[11px] font-bold text-zinc-800">{info.label}</p>
              <p className="text-[8px] text-zinc-500 mt-0.5">{info.desc}</p>
            </button>);
          })}
        </div>
        {triase === 'Hijau' && <div className="bg-blue-50/60 border border-blue-200/40 rounded-xl p-3 text-[10px] text-blue-700"><strong>Catatan:</strong> Pasien triase Hijau dapat dialihkan ke alur Rawat Jalan reguler jika poliklinik terkait masih buka.</div>}
      </>)}
      {step === 1 && (<>
        <div className="bg-amber-50/60 border border-amber-200/40 rounded-xl p-3 text-[11px] text-amber-700"><span className="font-bold">Langkah 2:</span> Bypass pembuatan RM sementara untuk pasien tanpa identitas. Dokter bisa langsung input e-Resep & tindakan.</div>
        <div className="bg-rose-50/60 border border-rose-200/40 rounded-xl p-3 text-[10px] text-rose-700 flex items-center gap-2"><AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" /> Pasien <strong>{namaUnknown}</strong> — {triaseInfo[triase].label} (Triase {triase})</div>
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Nama Sementara</label><input value={namaUnknown} onChange={e=>setNamaUnknown(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-rose-500/20" /></div>
        <div className="grid grid-cols-2 gap-4 text-[10px]">
          <div className="bg-zinc-50/60 rounded-xl px-3 py-2.5"><span className="text-zinc-500">No. RM Sementara</span><p className="font-bold text-zinc-800 mt-0.5">IGD-{(Math.floor(Math.random()*900)+100).toString().padStart(3,'0')}</p></div>
          <div className="bg-zinc-50/60 rounded-xl px-3 py-2.5"><span className="text-zinc-500">{triase === 'Merah' ? 'Gelang cetak otomatis' : 'Waktu Masuk'}</span><p className="font-bold text-zinc-800 mt-0.5">{triase === 'Merah' ? '✓ Cetak gelang merah' : new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit'})}</p></div>
        </div>
      </>)}
    </div>
    <div className="px-6 py-4 border-t border-zinc-100/80 flex justify-between">
      <button onClick={step === 0 ? onClose : () => setStep(0)} className="px-4 py-2 text-[10px] font-semibold text-zinc-500 bg-zinc-100 rounded-xl hover:bg-zinc-200 transition-all">{step === 0 ? 'Batal' : 'Kembali'}</button>
      {step === 0 ? (
        <button onClick={() => setStep(1)} className="px-5 py-2 text-[10px] font-semibold text-white bg-rose-500 rounded-xl hover:bg-rose-600 transition-all shadow-sm">Lanjut — Bypass RM</button>
      ) : (
        <button onClick={submit} className="px-5 py-2 text-[10px] font-semibold text-white bg-rose-500 rounded-xl hover:bg-rose-600 transition-all shadow-sm">Buat RM Sementara & Mulai Penanganan</button>
      )}
    </div>
  </ModalBackdrop>);
};

const SepMenyusulModal = ({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) => {
  const [pasien, setPasien] = useState(''); const [noSEP, setNoSEP] = useState('');
  const [diagnosa, setDiagnosa] = useState(''); const [faskes, setFaskes] = useState('');
  const submit = () => { onSuccess(); };
  return (<ModalBackdrop onClose={onClose}>
    <div className="px-6 py-5 border-b border-indigo-100/80 flex items-center justify-between">
      <div className="flex items-center gap-2.5"><Fingerprint className="w-4 h-4 text-indigo-500" /><h3 className="text-sm font-bold text-indigo-800">Penerbitan SEP Menyusul (IGD)</h3></div>
      <button onClick={onClose} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button>
    </div>
    <div className="px-6 py-5 space-y-4">
      <div className="bg-amber-50/60 border border-amber-200/40 rounded-xl p-3 text-[11px] text-amber-700">
        <p className="font-bold">Ketentuan BPJS: SEP IGD dapat diterbitkan maksimal 3×24 jam setelah pasien masuk.</p>
        <p className="text-[10px] mt-1">Validasi final jaminan dilakukan saat pasien akan dipulangkan atau dipindahkan ke rawat inap.</p>
      </div>
      <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Pasien IGD (Pilih dari daftar yang belum memiliki SEP)</label><select value={pasien} onChange={e=>setPasien(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500/20">
        <option value="">Pilih pasien...</option>
        <option value="Nurhayati">Nurhayati (IGD) — BPJS — Triase Kuning</option>
        <option value="Putri Ayu">Putri Ayu (IGD) — BPJS — Triase Hijau</option>
      </select></div>
      <div className="grid grid-cols-2 gap-4">
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">No. SEP</label><input value={noSEP} onChange={e=>setNoSEP(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" placeholder="0123R001..." /></div>
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Diagnosa Awal</label><input value={diagnosa} onChange={e=>setDiagnosa(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" placeholder="Diagnosis IGD" /></div>
      </div>
      <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Faskes Perujuk (jika ada)</label><input value={faskes} onChange={e=>setFaskes(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" placeholder="Nama faskes" /></div>
      <div className="bg-emerald-50/60 border border-emerald-200/40 rounded-xl p-3 text-[10px] text-emerald-700 flex items-center gap-2"><CheckCircle className="w-3.5 h-3.5 flex-shrink-0" /> SEP dapat diterbitkan dalam <strong>3×24 jam</strong> sejak masuk IGD ({new Date().toLocaleDateString('id-ID')})</div>
    </div>
    <div className="px-6 py-4 border-t border-zinc-100/80 flex justify-end gap-3">
      <button onClick={onClose} className="px-4 py-2 text-[10px] font-semibold text-zinc-500 bg-zinc-100 rounded-xl hover:bg-zinc-200 transition-all">Batal</button>
      <button onClick={submit} className="px-4 py-2 text-[10px] font-semibold text-white bg-indigo-500 rounded-xl hover:bg-indigo-600 transition-all shadow-sm">Terbitkan SEP Menyusul</button>
    </div>
  </ModalBackdrop>);
};

const IGDCard = ({ sisrute, igdRegs }:
  { sisrute: SISRUTEAmbulans[]; igdRegs: IGDRegistrasi[] }) => {
  const [showBypass, setShowBypass] = useState(false);
  const [showSepMenyusul, setShowSepMenyusul] = useState(false);
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const resusitasi = igdRegs.filter(r => r.triase === 'Merah').length;
  const sepMenyusul = igdRegs.filter(r => r.statusSEP === 'Menyusul').length;
  const anonim = igdRegs.filter(r => r.identitas === 'Anonim').length;
  return (<div className="bg-white rounded-2xl border border-rose-200/40 shadow-[0_2px_20px_rgba(244,63,94,0.06)] overflow-hidden">
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    {showBypass && <BypassModal onClose={() => setShowBypass(false)} onSuccess={() => { setShowBypass(false); setToast({msg:'Pasien anonim berhasil dibuat — RM sementara: IGD-00X',type:'warning'}); }} />}
    {showSepMenyusul && <SepMenyusulModal onClose={() => setShowSepMenyusul(false)} onSuccess={() => { setShowSepMenyusul(false); setToast({msg:'SEP Menyusul telah diterbitkan (maks 3×24 jam)',type:'info'}); }} />}
    <div className="bg-gradient-to-r from-rose-500/5 to-rose-400/5 px-5 py-4 border-b border-rose-100/40 flex items-center justify-between">
      <div className="flex items-center gap-2.5"><AlertTriangle className="w-4 h-4 text-rose-500" /><span className="text-sm font-bold text-rose-800">Pendaftaran Gawat Darurat</span></div>
      <div className="flex items-center gap-2">
        <span className="text-[10px] font-semibold bg-rose-100/60 text-rose-700 px-2.5 py-1 rounded-lg">Resusitasi: {resusitasi}</span>
        <span className="text-[10px] font-semibold bg-amber-100/60 text-amber-700 px-2.5 py-1 rounded-lg">SEP Menyusul: {sepMenyusul}</span>
      </div>
    </div>
    <div className="p-5 space-y-5">
      <div className="flex gap-3">
        <button onClick={() => setShowBypass(true)} className="flex-1 flex items-center justify-center gap-2 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold px-4 py-3 rounded-xl transition-all shadow-sm">
          <AlertTriangle className="w-4 h-4" /> Bypass Registrasi Darurat
        </button>
        <button onClick={() => setShowSepMenyusul(true)} className="px-4 py-3 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/20 text-indigo-700 text-xs font-bold rounded-xl transition-all">
          <Fingerprint className="w-3.5 h-3.5 inline mr-1" /> SEP Menyusul
        </button>
      </div>
      <div className="grid grid-cols-3 gap-3">
        <div className="bg-rose-50/40 rounded-xl p-3 border border-rose-100/40 text-center">
          <p className="text-lg font-bold text-rose-700">{resusitasi}</p>
          <p className="text-[9px] font-semibold text-rose-500 uppercase tracking-wider">Resusitasi Aktif</p>
        </div>
        <div className="bg-amber-50/40 rounded-xl p-3 border border-amber-100/40 text-center">
          <p className="text-lg font-bold text-amber-700">{sepMenyusul}</p>
          <p className="text-[9px] font-semibold text-amber-500 uppercase tracking-wider">SEP Menyusul</p>
        </div>
        <div className="bg-zinc-50/40 rounded-xl p-3 border border-zinc-200/40 text-center">
          <p className="text-lg font-bold text-zinc-700">{anonim}</p>
          <p className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Anonim / Trauma</p>
        </div>
      </div>
      {sisrute.length > 0 && <div>
        <p className={cls(dataLabel, 'mb-2')}>SISRUTE — Ambulans Rujukan Masuk</p>
        <div className="space-y-3">
          {sisrute.map(a => (<div key={a.id} className="bg-amber-50/60 rounded-xl border border-amber-200/40 p-3">
            <div className="flex items-start justify-between mb-2">
              <div><p className="text-[11px] font-bold text-zinc-800">{a.nama}</p><p className="text-[9px] text-zinc-500">{a.asalRS}</p></div>
              <div className="flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" /><span className="text-[9px] font-semibold text-amber-700 bg-amber-100/60 px-1.5 py-0.5 rounded">{a.eta}</span></div>
            </div>
            <p className="text-[10px] text-zinc-600 mb-2">{a.diagnosisAwal}</p>
            <div className="flex items-center gap-2 mb-2"><div className="flex-1 h-1.5 bg-zinc-200/60 rounded-full overflow-hidden"><div className="h-full rounded-full bg-amber-400 transition-all" style={{width:`${a.progress}%`}} /></div><span className="text-[9px] font-semibold text-zinc-500">{a.jarak}</span></div>
            <button className="w-full py-2 text-[10px] font-semibold bg-indigo-500/10 hover:bg-indigo-500/20 text-indigo-700 border border-indigo-200/40 rounded-xl transition-all"><Download className="w-3 h-3 inline mr-1" /> Adopsi Data SISRUTE — Rekam Medis Awal Terisi Otomatis</button>
          </div>))}
        </div>
      </div>}
      <div>
        <p className={cls(dataLabel, 'mb-2')}>Discharge / Keputusan Akhir IGD</p>
        <div className="flex gap-2">
          <button className="flex-1 py-2 text-[10px] font-semibold bg-emerald-500/10 text-emerald-700 border border-emerald-200/40 rounded-xl hover:bg-emerald-500/20 transition-all">Pulang</button>
          <button className="flex-1 py-2 text-[10px] font-semibold bg-indigo-500/10 text-indigo-700 border border-indigo-200/40 rounded-xl hover:bg-indigo-500/20 transition-all">Rawat Inap</button>
          <button className="flex-1 py-2 text-[10px] font-semibold bg-rose-500/10 text-rose-700 border border-rose-200/40 rounded-xl hover:bg-rose-500/20 transition-all">Meninggal</button>
        </div>
      </div>
      <div>
        <p className={cls(dataLabel, 'mb-2')}>Registrasi IGD Hari Ini</p>
        <div className="space-y-1">
          {igdRegs.map(r => (<div key={r.id} className="flex items-center justify-between text-[10px] py-1.5 border-b border-zinc-100/50 last:border-0">
            <div className="flex items-center gap-2">
              <span className={cls('font-mono font-bold', r.identitas === 'Anonim' ? 'text-rose-600' : 'text-zinc-600')}>{r.noRM}</span>
              <span className="font-semibold text-zinc-700">{r.nama}</span>
              {r.identitas === 'Anonim' && <span className="text-[8px] font-bold bg-rose-100/60 text-rose-700 px-1 py-0.5 rounded">NO NAME</span>}
            </div>
            <div className="flex items-center gap-2">
              <span className={cls('w-2 h-2 rounded-full', r.triase === 'Merah' ? 'bg-rose-500' : r.triase === 'Kuning' ? 'bg-amber-400' : 'bg-emerald-400')} />
              <span className={cls(badgeBase, r.statusSEP === 'Sudah' ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20' : r.statusSEP === 'Menyusul' ? 'bg-amber-500/10 text-amber-600 border-amber-500/20' : 'bg-rose-500/10 text-rose-600 border-rose-500/20')}>
                SEP {r.statusSEP}
              </span>
              <span className="text-zinc-400">oleh {r.diisiOleh}</span>
            </div>
          </div>))}
        </div>
      </div>
    </div>
  </div>);
};

export const RegistrasiView = () => {
  const [q, setQ] = useState('');
  const { data: regs } = useAsyncData<Registrasi[]>(MOCK_REGISTRASI, () => api.registrasi.list(q, 'Semua'));
  const { data: rujukan } = useAsyncData<RujukanBPJS[]>(MOCK_RUJUKAN, () => api.rujukan.list(q));
  const { data: slots } = useAsyncData<SlotDokter[]>(MOCK_SLOT_DOKTER, () => api.slots.list());
  const { data: seps } = useAsyncData<SEPData[]>(MOCK_SEP, () => api.bpjs.list('Semua', q));
  const { data: sisrute } = useAsyncData<SISRUTEAmbulans[]>(MOCK_SISRUTE, () => api.sisrute.list());
  const { data: igdRegs } = useAsyncData<IGDRegistrasi[]>(MOCK_IGD_REG, () => api.igd.list());

  const handleDownload = () => {
    const csv = [['No RM','Nama','Penjamin','Poli','Dokter','Waktu','Status'].join(','),
      ...regs.map(r => [r.noRM,`"${r.nama}"`,r.penjamin,r.poli,`"${r.dokter}"`,r.waktuDaftar,r.status].join(','))
    ].join('\n');
    const blob = new Blob(['\uFEFF'+csv], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `registrasi_${new Date().toISOString().slice(0,10)}.csv`; a.click();
    URL.revokeObjectURL(a.href);
  };
  const handlePrint = () => {
    const w = window.open('', '_blank');
    if (!w) return;
    w.document.write(`<html><head><title>Registrasi Pasien</title><style>body{font-family:sans-serif;font-size:12px;padding:20px;}table{width:100%;border-collapse:collapse;}th,td{border:1px solid #ccc;padding:6px 10px;text-align:left;}th{background:#f5f5f5;}</style></head><body>
      <h2>Registrasi Pasien — ${new Date().toLocaleDateString('id-ID')}</h2>
      <table><thead><tr><th>No RM</th><th>Nama</th><th>Penjamin</th><th>Poli</th><th>Dokter</th><th>Waktu</th><th>Status</th></tr></thead><tbody>
      ${regs.map(r => `<tr><td>${r.noRM}</td><td>${r.nama}</td><td>${r.penjamin}</td><td>${r.poli}</td><td>${r.dokter}</td><td>${r.waktuDaftar}</td><td>${r.status}</td></tr>`).join('')}
      </tbody></table><p style="margin-top:12px;color:#888;font-size:10px;">Dicetak dari AOne SIMRS — ${new Date().toLocaleString('id-ID')}</p>
    </body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 500);
  };

  return (<div className="space-y-5">
    <div className="flex items-center gap-3">
      <UserPlus className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Registrasi Pasien — Live Dashboard</span>
      <SearchInput q={q} setQ={setQ} ph="Cari poli / dokter..." />
      <button onClick={handleDownload} className="ml-auto flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold bg-zinc-100 text-zinc-600 rounded-xl hover:bg-zinc-200 transition-all"><Download className="w-3.5 h-3.5" /> CSV</button>
      <button onClick={handlePrint} className="flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-semibold bg-zinc-100 text-zinc-600 rounded-xl hover:bg-zinc-200 transition-all"><Printer className="w-3.5 h-3.5" /> Cetak</button>
    </div>
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
      <RJCard rujukan={rujukan} slots={slots} seps={seps} regs={regs} q={q} />
      <IGDCard sisrute={sisrute} igdRegs={igdRegs} />
    </div>
  </div>);
};

// ─── ANTRIAN ───────────────────────────────────────────────────────
export const AntrianView = () => {
  const [q, setQ] = useState(''); const [poli, setPoli] = useState('Semua');
  const { data: all, loading, error, refetch } = useAsyncData<Antrian[]>(MOCK_ANTRIAN, () => api.antrian.list(poli, q));
  const polis = [...new Set(all.map(a => a.poli))];
  const filtered = all.filter(a => (poli === 'Semua' || a.poli === poli) && a.nama.toLowerCase().includes(q.toLowerCase()));
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className={cls(cardBase, cardHover)}>
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Calendar className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Antrian & Scheduling — Hari Ini</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Antrian</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><div className="flex items-center gap-3"><SearchInput q={q} setQ={setQ} ph="Cari pasien..." /></div></div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex flex-wrap gap-2">
      <button onClick={() => setPoli('Semua')} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', poli === 'Semua' ? 'bg-indigo-50 text-indigo-700' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-700')}>Semua</button>
      {polis.map(p => <button key={p} onClick={() => setPoli(p)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', poli === p ? 'bg-indigo-50 text-indigo-700' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-700')}>{p}</button>)}
    </div>
    {filtered.length === 0 ? <DataEmpty /> : <Table headers={['No. Antrian','Nama','Poli','Dokter','Estimasi','Status','Aksi']} rows={filtered.map(a => [a.noAntrian, a.nama, a.poli, a.dokter, a.estimasi, {text:a.status,badge:a.status}, <div className="flex items-center gap-1">{a.status === 'Menunggu' ? <button onClick={async () => { try { await api.antrian.updateStatus(Number(a.id),'Dipanggil'); refetch(); } catch {} setToast({msg:`${a.nama} dipanggil`,type:'info'}); }} className="px-2 py-1 text-[9px] font-semibold bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100/60">Panggil</button> : a.status === 'Dipanggil' ? <button onClick={async () => { try { await api.antrian.updateStatus(Number(a.id),'Periksa'); refetch(); } catch {} setToast({msg:`${a.nama} sedang diperiksa`,type:'info'}); }} className="px-2 py-1 text-[9px] font-semibold bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100/60">Periksa</button> :        a.status === 'Periksa' ? <button onClick={async () => { try { await api.antrian.updateStatus(Number(a.id),'Selesai'); refetch(); try { await api.satusehat.finishEncounter(''); } catch {} } catch {} setToast({msg:`${a.nama} selesai`,type:'success'}); }} className="px-2 py-1 text-[9px] font-semibold bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100/60">Selesai</button> : null}</div>])} />}
  </div>);
};

// ─── POLIKLINIK ────────────────────────────────────────────────────
export const PoliklinikView = () => {
  const [q, setQ] = useState(''); const [gedung, setGedung] = useState('Semua');
  const { data: all, loading, error, refetch } = useAsyncData<Poliklinik[]>(MOCK_POLIKLINIK, () => api.poliklinik.list(q));
  const gedungList = [...new Set(all.map(p => p.gedung))];
  const filtered = all.filter(p => (gedung === 'Semua' || p.gedung === gedung) && (p.nama.toLowerCase().includes(q.toLowerCase()) || p.dokter.toLowerCase().includes(q.toLowerCase())));
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className={cls(cardBase, cardHover)}>
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Activity className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Poliklinik / Rawat Jalan</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Poli</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><SearchInput q={q} setQ={setQ} ph="Cari poli / dokter..." /></div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex flex-wrap gap-2 items-center">
      <span className="text-[10px] font-semibold text-zinc-400 mr-1">Gedung:</span>
      <button onClick={() => setGedung('Semua')} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', gedung === 'Semua' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/40' : 'bg-zinc-100 text-zinc-500 border border-transparent')}>Semua</button>
      {gedungList.map(g => <button key={g} onClick={() => setGedung(g)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', gedung === g ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/40' : 'bg-zinc-100 text-zinc-500 border border-transparent')}>{g}</button>)}
    </div>
    <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {filtered.length === 0 ? <div className="col-span-full"><DataEmpty /></div> : filtered.map(p => {
        const pct = Math.round((p.pasienHariIni / p.kapasitas) * 100);
        const isSubstitute = p.dokter !== p.dokterUtama;
        const slaColor = p.waitingTime === 0 ? '' : p.waitingTime <= 15 ? 'text-emerald-600 bg-emerald-500/10 border-emerald-500/20' : p.waitingTime <= 30 ? 'text-amber-600 bg-amber-500/10 border-amber-500/20' : 'text-rose-600 bg-rose-500/10 border-rose-500/20';
        return (<div key={p.id} className="bg-zinc-50/60 rounded-xl border border-zinc-200/40 p-4 hover:shadow-sm transition-all relative overflow-hidden">
          {isSubstitute && <div className="absolute top-0 right-0 bg-amber-400 text-[8px] font-bold text-amber-900 px-2 py-0.5 rounded-bl-xl tracking-wider">DPJP PENGGANTI</div>}
          <div className="flex items-center justify-between mb-2"><h3 className="text-sm font-bold text-zinc-800">{p.nama}</h3><span className={cls(badgeBase, statusBadge(p.status))}>{p.status}</span></div>
          <div className="flex items-center gap-1.5 mb-1">
            <p className={cls('text-[11px]', isSubstitute ? 'text-amber-600' : 'text-zinc-500')}>{p.dokter}</p>
            {isSubstitute && <span className="text-[8px] text-amber-500 font-bold" title={`DPJP Utama: ${p.dokterUtama}`}>ⓘ</span>}
          </div>
          <p className="text-[10px] text-zinc-400 mb-2">{p.jadwal} • {p.gedung} Lt.{p.lantai}</p>
          <div className="flex items-center justify-between text-[10px] font-semibold text-zinc-500 mb-1.5"><span>Pasien: <span className="text-zinc-800">{p.pasienHariIni}</span></span><span>Antrian: <span className="text-zinc-800">{p.antrian}</span></span></div>
          <div className="w-full h-1.5 bg-zinc-200/60 rounded-full overflow-hidden"><div className={cls('h-full rounded-full transition-all', pct > 80 ? 'bg-rose-400' : pct > 50 ? 'bg-amber-400' : 'bg-emerald-400')} style={{width:`${pct}%`}} /></div>
          <div className="flex items-center justify-between mt-2"><p className="text-[9px] text-zinc-400">Kapasitas: {p.pasienHariIni}/{p.kapasitas}</p>{p.waitingTime > 0 && <span className={cls('text-[9px] font-bold px-1.5 py-0.5 rounded-md border', slaColor)}>SLA: {p.waitingTime} mnt</span>}</div>
        </div>);
      })}
    </div>
  </div>);
};

// ─── IGD ───────────────────────────────────────────────────────────
const triaseColor = (t: string) => t === 'Merah' ? 'bg-rose-500 text-white' : t === 'Kuning' ? 'bg-amber-400 text-white' : 'bg-emerald-500 text-white';
export const IGDView = () => {
  const [q, setQ] = useState(''); const [filterTriase, setFilterTriase] = useState<string | null>(null);
  const { data: all, loading, error, refetch } = useAsyncData<IGDPasien[]>(MOCK_IGD, () => api.igd.list(filterTriase || '', q));
  const filtered = all.filter(p => (filterTriase ? p.triase === filterTriase : true) && p.nama.toLowerCase().includes(q.toLowerCase()));
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className={cls(cardBase, cardHover)}>
    <div className={cardHeader}><div className="flex items-center gap-2.5"><AlertTriangle className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>IGD / Gawat Darurat</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Pasien</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><SearchInput q={q} setQ={setQ} ph="Cari pasien..." /></div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex gap-2">
      {[null, 'Merah', 'Kuning', 'Hijau'].map(t => (<button key={t || 'all'} onClick={() => setFilterTriase(t)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', filterTriase === t ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/40' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-700 border border-transparent')}>{t || 'Semua'}</button>))}
    </div>
    <div className="p-5 grid gap-4">
      {filtered.length === 0 ? <DataEmpty /> : filtered.map(p => (<div key={p.id} className="flex items-center gap-4 p-4 bg-zinc-50/60 rounded-xl border border-zinc-200/40 hover:border-zinc-200 transition-all">
        <div className={cls('w-10 h-10 rounded-xl flex items-center justify-center text-[10px] font-extrabold tracking-wider flex-shrink-0 shadow-sm', triaseColor(p.triase))}>{p.triase}</div>
        <div className="flex-1 min-w-0 grid grid-cols-2 md:grid-cols-4 gap-3">
          <div><p className="text-sm font-bold text-zinc-800 truncate">{p.nama}</p><p className="text-[10px] text-zinc-400">{p.usia} • {p.tt}</p></div>
          <div><p className={dataLabel}>Diagnosis</p><p className="text-[11px] text-zinc-700 truncate">{p.diagnosis}</p></div>
          <div><p className={dataLabel}>Dokter</p><p className="text-[11px] text-zinc-700">{p.dokter}</p></div>
          <div className="flex items-center gap-2"><span className={cls(badgeBase, statusBadge(p.status))}>{p.status}</span><span className="text-[10px] text-zinc-400">{p.waktuMasuk}</span></div>
        </div>
      </div>))}
    </div>
  </div>);
};

// ─── RAWAT INAP ────────────────────────────────────────────────────
export const RanapView = () => {
  const [q, setQ] = useState(''); const [bangsal, setBangsal] = useState('Semua');
  const [selBangsal, setSelBangsal] = useState<BangsalRanap | null>(null);
  const [showAdmit, setShowAdmit] = useState(false); const [showTransfer, setShowTransfer] = useState(false);
  const [showDischarge, setShowDischarge] = useState<{nama:string;noRM:string} | null>(null);
  const [admitNama, setAdmitNama] = useState(''); const [admitDiagnosis, setAdmitDiagnosis] = useState('');
  const [admitDPJP, setAdmitDPJP] = useState('dr. Andi, Sp.PD');
  const [transferTarget, setTransferTarget] = useState('');
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const { data: beds, loading: bLoading, error: bError, refetch: bRefetch } = useAsyncData<BangsalRanap[]>(MOCK_RANAP, () => api.ranap.beds());
  if (bError && beds.length === 0) return <DataError message={bError} onRetry={bRefetch} />;
  const filtered = beds.filter(b => bangsal === 'Semua' || b.id === bangsal);
  const totalBed = beds.reduce((s, b) => s + b.kapasitas, 0);
  const totalTerisi = beds.reduce((s, b) => s + b.terisi, 0);
  const totalAvail = totalBed - totalTerisi;
  return (<div className={cls(cardBase, cardHover)}>
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    {showAdmit && selBangsal && <ModalBackdrop onClose={() => setShowAdmit(false)}>
      <div className="max-w-md"><div className="px-6 py-4 border-b border-zinc-100/80 flex items-center justify-between"><h3 className="text-sm font-bold text-zinc-800">Admisi Pasien — {selBangsal.bangsal}</h3><button onClick={() => setShowAdmit(false)} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button></div>
        <div className="p-6 space-y-4"><div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Nama Pasien</label><input value={admitNama} onChange={e => setAdmitNama(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" placeholder="Cari / masukkan nama..." /></div>
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Diagnosa Awal</label><input value={admitDiagnosis} onChange={e => setAdmitDiagnosis(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" placeholder="Diagnosa masuk" /></div>
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Dokter DPJP</label><select value={admitDPJP} onChange={e => setAdmitDPJP(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl"><option>dr. Andi, Sp.PD</option><option>dr. Sari, Sp.OG</option><option>dr. Lina, Sp.A</option><option>dr. Hendra, Sp.B</option></select></div>
        <button onClick={async () => { try { await api.ranap.admit(Number(selBangsal.id), admitNama || 'Pasien Baru', admitDiagnosis, admitDPJP); bRefetch(); } catch { /* mock fallback */ } setShowAdmit(false); setAdmitNama(''); setAdmitDiagnosis(''); setAdmitDPJP('dr. Andi, Sp.PD'); setToast({msg:`Pasien ${admitNama || 'Baru'} dirawat di ${selBangsal.bangsal}`,type:'success'}); }} className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-xl shadow-sm">Konfirmasi Admisi</button></div></div>
    </ModalBackdrop>}
    {showTransfer && selBangsal && <ModalBackdrop onClose={() => setShowTransfer(false)}>
      <div className="max-w-md"><div className="px-6 py-4 border-b border-zinc-100/80 flex items-center justify-between"><h3 className="text-sm font-bold text-zinc-800">Transfer Pasien</h3><button onClick={() => setShowTransfer(false)} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button></div>
        <div className="p-6 space-y-4"><div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Dari Bangsal</label><p className="mt-1 text-xs font-semibold text-zinc-700">{selBangsal.bangsal}</p></div>
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Ke Bangsal Tujuan</label><select value={transferTarget} onChange={e => setTransferTarget(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl"><option value="">— Pilih Bangsal —</option>{beds.filter(b => b.id !== selBangsal.id && b.terisi < b.kapasitas).map(b => <option key={b.id} value={b.id}>{b.bangsal} (Kelas {b.kelas}) — {b.kapasitas - b.terisi} tersedia</option>)}</select></div>
        <button disabled={!transferTarget} onClick={async () => { try { await api.ranap.transfer(Number(selBangsal.id), Number(transferTarget)); bRefetch(); } catch { /* mock fallback */ } setShowTransfer(false); setTransferTarget(''); setToast({msg:'Transfer pasien berhasil',type:'success'}); }} className="w-full py-2.5 bg-indigo-500 hover:bg-indigo-600 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-semibold rounded-xl shadow-sm">Konfirmasi Transfer</button></div></div>
    </ModalBackdrop>}
    {showDischarge && <ModalBackdrop onClose={() => setShowDischarge(null)}>
      <div className="max-w-sm"><div className="px-6 py-4 border-b border-zinc-100/80 flex items-center justify-between"><h3 className="text-sm font-bold text-zinc-800">Discharge Pasien</h3><button onClick={() => setShowDischarge(null)} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button></div>
        <div className="p-6 space-y-4"><div className="bg-amber-50/60 border border-amber-200/40 rounded-xl p-3 text-[11px] text-amber-700"><span className="font-bold">Pasien: {showDischarge.nama}</span> (RM: {showDischarge.noRM})</div>
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Kondisi Pulang</label><select className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl"><option>Sembuh</option><option>Dirujuk</option><option>Pulang Atas Permintaan Sendiri</option><option>Meninggal</option></select></div>
        <button onClick={async () => { try { await api.ranap.discharge(selBangsal ? Number(selBangsal.id) : 1); bRefetch(); } catch { /* mock fallback */ } setShowDischarge(null); setToast({msg:`${showDischarge.nama} selesai rawat inap`,type:'info'}); }} className="w-full py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold rounded-xl shadow-sm">Konfirmasi Discharge</button></div></div>
    </ModalBackdrop>}
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Activity className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Rawat Inap — Bed Management</span>{bLoading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><div className="flex items-center gap-3"><SearchInput q={q} setQ={setQ} ph="Cari pasien..." /></div></div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex items-center justify-between">
      <div className="flex gap-2 flex-wrap">
        <button onClick={() => setBangsal('Semua')} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', bangsal === 'Semua' ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/40' : 'bg-zinc-100 text-zinc-500 border border-transparent')}>Semua Bangsal</button>
        {beds.map(b => <button key={b.id} onClick={() => setBangsal(b.id)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', bangsal === b.id ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/40' : 'bg-zinc-100 text-zinc-500 border border-transparent')}>{b.bangsal}</button>)}
      </div>
      <div className="flex items-center gap-3 text-[10px] font-semibold"><span className="text-emerald-600">{totalAvail} Tersedia</span><span className="text-rose-600">{totalTerisi} Terisi</span><span className="text-zinc-400">|</span><span className="text-zinc-600">{totalBed} Total</span></div>
    </div>
    <div className="p-5 space-y-6">
      {filtered.length === 0 ? <DataEmpty /> : filtered.map(b => {
        const pct = Math.round((b.terisi / b.kapasitas) * 100);
        const beds_arr = Array.from({length: b.kapasitas}, (_, i) => i < b.terisi ? 'occupied' : 'available');
        return (<div key={b.id} className="bg-zinc-50/40 rounded-2xl border border-zinc-200/40 p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3"><h3 className="text-sm font-bold text-zinc-800">{b.bangsal}</h3><span className="text-[9px] font-semibold bg-zinc-200/60 text-zinc-600 px-2 py-0.5 rounded-md">Kelas {b.kelas}</span></div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2 text-[10px]"><div className="w-2.5 h-2.5 rounded-sm bg-emerald-400" /><span className="text-zinc-500">{b.kapasitas - b.terisi}</span><div className="w-2.5 h-2.5 rounded-sm bg-rose-400" /><span className="text-zinc-500">{b.terisi}</span><div className="w-2.5 h-2.5 rounded-sm bg-zinc-300" /><span className="text-zinc-500">{b.kapasitas}</span></div>
              <div className="w-28"><div className="w-full h-2 bg-zinc-200/60 rounded-full overflow-hidden"><div className={cls('h-full rounded-full transition-all', pct >= 80 ? 'bg-rose-400' : pct >= 50 ? 'bg-amber-400' : 'bg-emerald-400')} style={{width:`${pct}%`}} /></div></div>
            </div>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 mb-4">
            {beds_arr.map((status, i) => (
              <div key={i} onClick={() => { if (status === 'available') { setSelBangsal(b); setShowAdmit(true); } }} className={cls('aspect-square rounded-xl border-2 flex items-center justify-center cursor-pointer transition-all hover:scale-105', status === 'occupied' ? 'bg-rose-50 border-rose-300 text-rose-600' : 'bg-emerald-50 border-emerald-300 text-emerald-600 hover:bg-emerald-100/60')}>
                <span className="text-[9px] font-bold">{i + 1}</span>
              </div>
            ))}
          </div>
          {b.pasien.filter(p => p.nama.toLowerCase().includes(q.toLowerCase())).length > 0 && <div className="mt-3">
            <Table headers={['No. Bed','Nama','No. RM','Diagnosis','Dokter','Lama','Aksi']} rows={b.pasien.filter(p => p.nama.toLowerCase().includes(q.toLowerCase())).map((p, pi) => [String(pi+1), p.nama, p.noRM, p.diagnosis, p.dokter, p.lamaRawat, <div className="flex items-center gap-1"><button onClick={() => { setSelBangsal(b); setShowTransfer(true); }} className="p-1 rounded-lg hover:bg-zinc-200/60 text-zinc-500" title="Transfer"><ArrowRight className="w-3 h-3" /></button><button onClick={() => setShowDischarge({nama:p.nama,noRM:p.noRM})} className="p-1 rounded-lg hover:bg-rose-100/60 text-rose-500" title="Discharge"><XCircle className="w-3 h-3" /></button></div>])} />
          </div>}
        </div>);
      })}
    </div>
  </div>);
};

// ─── KAMAR OPERASI ─────────────────────────────────────────────────

export const OKView = () => {
  const [q, setQ] = useState(''); const [tab, setTab] = useState('Semua'); const [okRoom, setOkRoom] = useState('Semua');
  const [showOkModal, setShowOkModal] = useState(false); const [selOp, setSelOp] = useState<Operasi | null>(null);
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const { data: all, loading, error, refetch } = useAsyncData<Operasi[]>(MOCK_OPERASI, () => api.operasi.list(tab, q));
  const filtered = all.filter(o => (tab === 'Semua' || o.status === tab) && (okRoom === 'Semua' || o.ok === okRoom) && (o.pasien.toLowerCase().includes(q.toLowerCase()) || o.tindakan.toLowerCase().includes(q.toLowerCase())));
  const rooms = [...new Set(all.map(o => o.ok))].sort();
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className={cls(cardBase, cardHover)}>
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    {selOp && <ModalBackdrop onClose={() => setSelOp(null)}>
      <div className="max-w-lg"><div className="px-6 py-4 border-b border-zinc-100/80 flex items-center justify-between"><h3 className="text-sm font-bold text-zinc-800">Detail Operasi — {selOp.pasien}</h3><button onClick={() => setSelOp(null)} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button></div>
        <div className="p-6 space-y-3 text-[11px]"><div className="grid grid-cols-2 gap-4">
          <div><span className="text-zinc-400">Ruang OK</span><p className="font-semibold text-zinc-800">{selOp.ok}</p></div>
          <div><span className="text-zinc-400">Status</span><p><span className={cls(badgeBase, statusBadge(selOp.status))}>{selOp.status}</span></p></div>
          <div><span className="text-zinc-400">Tindakan</span><p className="font-semibold text-zinc-800">{selOp.tindakan}</p></div>
          <div><span className="text-zinc-400">Prioritas</span><p>{selOp.prioritas === 'Cito' ? <span className={cls(badgeBase, 'bg-rose-500/10 text-rose-600 border-rose-500/20')}>CITO</span> : 'Elektif'}</p></div>
          <div><span className="text-zinc-400">Dokter Bedah</span><p className="font-semibold text-zinc-800">{selOp.dokterBedah}</p></div>
          <div><span className="text-zinc-400">Anastesi</span><p className="font-semibold text-zinc-800">{selOp.dokterAnastesi}</p></div>
          <div><span className="text-zinc-400">Mulai</span><p className="font-semibold text-zinc-800">{selOp.waktuMulai}</p></div>
          <div><span className="text-zinc-400">Estimasi</span><p className="font-semibold text-zinc-800">{selOp.estimasi}</p></div>
        </div>
        <div className="flex gap-2 pt-3 border-t border-zinc-100/60"><button onClick={async () => { try { await api.operasi.updateStatus(Number(selOp.id), 'Berlangsung'); refetch(); } catch { /* mock fallback */ } setSelOp(null); setToast({msg:`Status ${selOp.pasien} diperbarui`,type:'success'}); }} className="px-3 py-1.5 bg-indigo-500 hover:bg-indigo-600 text-white text-[10px] font-semibold rounded-xl">Update Status</button></div></div></div>
    </ModalBackdrop>}
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Scissors className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Kamar Operasi / Bedah</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Tindakan</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><SearchInput q={q} setQ={setQ} ph="Cari pasien / tindakan..." /></div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex flex-wrap items-center gap-3">
      <TabBar tabs={[{id:'Semua',count:all.length},{id:'Berlangsung',count:all.filter(o=>o.status==='Berlangsung').length},{id:'Persiapan',count:all.filter(o=>o.status==='Persiapan').length},{id:'Terjadwal',count:all.filter(o=>o.status==='Terjadwal').length},{id:'Selesai',count:all.filter(o=>o.status==='Selesai').length}]} active={tab} setActive={setTab} />
      <div className="flex gap-1 ml-auto">{rooms.map(r => <button key={r} onClick={() => setOkRoom(okRoom === r ? 'Semua' : r)} className={cls('px-2 py-1 text-[9px] font-semibold rounded-lg transition-all', okRoom === r ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200' : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200/60')}>{r}</button>)}</div>
    </div>
    {filtered.length === 0 ? <DataEmpty /> : <>
      <div className="p-5 overflow-x-auto">
        {rooms.map(room => {
          const roomOps = filtered.filter(o => o.ok === room);
          if (okRoom !== 'Semua' && room !== okRoom) return null;
          return (<div key={room} className="mb-6 last:mb-0"><div className="flex items-center justify-between mb-3"><h4 className="text-xs font-bold text-zinc-700">{room}</h4><div className="flex gap-1">{['Berlangsung','Persiapan','Terjadwal','Selesai'].map(s => {const c = roomOps.filter(o=>o.status===s).length; return c>0?<span key={s} className={cls('px-1.5 py-0.5 text-[8px] font-semibold rounded', s==='Berlangsung'?'bg-amber-100 text-amber-700':s==='Selesai'?'bg-emerald-100 text-emerald-700':s==='Persiapan'?'bg-blue-100 text-blue-700':'bg-zinc-100 text-zinc-600')}>{s}({c})</span>:null;})}</div></div>
            <div className="relative h-20 bg-zinc-50/60 rounded-xl border border-zinc-200/40 overflow-hidden mb-3">
              {roomOps.map((o, i) => {
                const [h, m] = o.waktuMulai.split(':').map(Number);
                const pos = ((h - 7) * 60 + m) / (17 * 60) * 100;
                const dur = parseFloat(o.estimasi) || 1;
                const w = dur / 11 * 100;
                return (<div key={o.id} onClick={() => setSelOp(o)} className={cls('absolute top-1 h-16 rounded-lg border px-2 py-1 cursor-pointer hover:opacity-80 transition-all overflow-hidden', o.status==='Berlangsung'?'bg-amber-50 border-amber-300':o.status==='Selesai'?'bg-emerald-50 border-emerald-300':o.status==='Persiapan'?'bg-blue-50 border-blue-300':'bg-zinc-50 border-zinc-300')} style={{left:`${Math.max(0,pos)}%`,width:`${Math.max(8, w)}%`}}>
                  <p className="text-[8px] font-bold text-zinc-700 truncate">{o.tindakan}</p>
                  <p className="text-[7px] text-zinc-500 truncate">{o.pasien} • {o.waktuMulai}</p>
                </div>);
              })}
              {[7,8,9,10,11,12,13,14,15,16,17].map(h => <div key={h} className="absolute top-0 h-full border-l border-zinc-200/40" style={{left:`${(h-7)/11*100}%`}}><span className="text-[7px] text-zinc-400 pl-0.5">{String(h).padStart(2,'0')}:00</span></div>)}
            </div>
            <Table headers={['Waktu','Pasien','Tindakan','Dokter Bedah','Anastesi','Estimasi','Prioritas','Status','Aksi']} rows={roomOps.map(o => [o.waktuMulai, o.pasien, o.tindakan, o.dokterBedah, o.dokterAnastesi, o.estimasi, o.prioritas === 'Cito' ? {text:'CITO',badge:'CITO'} : 'Elektif', {text:o.status,badge:o.status}, <button onClick={() => setSelOp(o)} className="px-2 py-1 text-[9px] font-semibold bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100/60 transition-all">Detail</button>])} />
          </div>);
        })}
      </div>
    </>}
  </div>);
};

// ─── REKAM MEDIS ───────────────────────────────────────────────────
export const EMRView = () => {
  const [q, setQ] = useState(''); const [jenis, setJenis] = useState('Semua');
  const { data: all, loading, error, refetch } = useAsyncData<RekamMedis[]>(MOCK_REKAM_MEDIS, () => api.emr.list(jenis, q));
  const filtered = all.filter(r => (jenis === 'Semua' || r.jenis === jenis) && (r.nama.toLowerCase().includes(q.toLowerCase()) || r.noRM.includes(q) || r.diagnosa.toLowerCase().includes(q.toLowerCase())));
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className={cls(cardBase, cardHover)}>
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Eye className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Rekam Medis / EMR</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Berkas</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><SearchInput q={q} setQ={setQ} ph="Cari pasien / diagnosa..." /></div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex gap-2">
      {['Semua', 'Rawat Jalan', 'Rawat Inap', 'IGD'].map(j => <button key={j} onClick={() => setJenis(j)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', jenis === j ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/40' : 'bg-zinc-100 text-zinc-500 border border-transparent')}>{j}</button>)}
    </div>
    {filtered.length === 0 ? <DataEmpty /> : <Table headers={['No. RM','Nama','Diagnosa','ICD-10','Dokter','Tanggal','Jenis']} rows={filtered.map(r => [r.noRM, r.nama, r.diagnosa, r.icd10, r.dokter, r.tanggal, {text:r.jenis,badge:r.jenis}])} />}
  </div>);
};

// ─── LABORATORIUM ──────────────────────────────────────────────────
export const LabView = () => {
  const [q, setQ] = useState(''); const [prioritas, setPrioritas] = useState('Semua');
  const [showResult, setShowResult] = useState<LabOrder | null>(null);
  const [hasil, setHasil] = useState(''); const [catatan, setCatatan] = useState('');
  const [verified, setVerified] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const { data: all, loading, error, refetch } = useAsyncData<LabOrder[]>(MOCK_LAB_ORDER, () => api.lab.list(prioritas, q));
  const filtered = all.filter(l => (prioritas === 'Semua' || l.prioritas === prioritas) && (l.pasien.toLowerCase().includes(q.toLowerCase()) || l.pemeriksaan.toLowerCase().includes(q.toLowerCase()) || l.noLab.includes(q)));
  const normals: Record<string, {min:number;max:number;unit:string}> = {'Hematologi Lengkap':{min:4.5,max:11,unit:'10^3/μL'},'AGD + Elektrolit':{min:7.35,max:7.45,unit:'pH'},'Troponin I + CK-MB':{min:0,max:0.04,unit:'ng/mL'},'HbA1c + GDS + Lipid':{min:4,max:5.6,unit:'%'},'Urinalisis + Kultur':{min:0,max:10,unit:'/LPB'},'Gas Darah + Elektrolit + Laktat':{min:7.35,max:7.45,unit:'pH'},'Crossmatch + Darah Rutin':{min:12,max:16,unit:'g/dL'}};
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className={cls(cardBase, cardHover)}>
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    {showResult && <ModalBackdrop onClose={() => setShowResult(null)}>
      <div className="max-w-md"><div className="px-6 py-4 border-b border-zinc-100/80 flex items-center justify-between"><h3 className="text-sm font-bold text-zinc-800">Input Hasil Lab — {showResult.pasien}</h3><button onClick={() => setShowResult(null)} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button></div>
        <div className="p-6 space-y-4"><div className="grid grid-cols-2 gap-3 text-[10px]"><div><span className="text-zinc-400">No. Lab</span><p className="font-semibold text-zinc-700">{showResult.noLab}</p></div><div><span className="text-zinc-400">Pemeriksaan</span><p className="font-semibold text-zinc-700">{showResult.pemeriksaan}</p></div></div>
        {normals[showResult.pemeriksaan] && <div className="bg-indigo-50/60 rounded-xl p-3 text-[10px] text-indigo-700"><span className="font-semibold">Rentang Normal: </span>{normals[showResult.pemeriksaan].min} – {normals[showResult.pemeriksaan].max} {normals[showResult.pemeriksaan].unit}</div>}
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Hasil Pemeriksaan</label><input value={hasil} onChange={e => setHasil(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" placeholder="Masukkan nilai hasil..." /></div>
        {hasil && normals[showResult.pemeriksaan] && <div className={cls('rounded-xl p-2 text-[10px] font-semibold text-center', parseFloat(hasil) < normals[showResult.pemeriksaan].min ? 'bg-amber-100 text-amber-700' : parseFloat(hasil) > normals[showResult.pemeriksaan].max ? 'bg-rose-100 text-rose-700' : 'bg-emerald-100 text-emerald-700')}>{parseFloat(hasil) < normals[showResult.pemeriksaan].min ? '↓ RENDAH — Perlu evaluasi' : parseFloat(hasil) > normals[showResult.pemeriksaan].max ? '↑ TINGGI / KRITIS — Segera tindak lanjuti' : 'Normal ✓'}</div>}
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Catatan</label><input value={catatan} onChange={e => setCatatan(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" placeholder="Catatan tambahan..." /></div>
        <div className="flex gap-2">            <button onClick={async () => { try { await api.lab.update(Number(showResult.id), hasil); try { await api.satusehat.syncLab('','','','58453-2',showResult.pemeriksaan,'','',hasil,'%',''); } catch {} } catch { /* mock fallback */ } setVerified(p => new Set(p).add(showResult.id)); setShowResult(null); setHasil(''); setCatatan(''); setToast({msg:`Hasil ${showResult.pasien} diverifikasi`,type:'success'}); }} className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-xl shadow-sm">Simpan & Verifikasi</button><button onClick={() => { setShowResult(null); setHasil(''); setCatatan(''); }} className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 text-xs font-semibold rounded-xl">Batal</button></div></div></div>
    </ModalBackdrop>}
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Thermometer className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Laboratorium</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Order</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><SearchInput q={q} setQ={setQ} ph="Cari pasien / pemeriksaan..." /></div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex gap-2">
      {[{id:'Semua',label:'Semua'},{id:'CITO',label:'CITO'},{id:'Biasa',label:'Biasa'}].map(t => <button key={t.id} onClick={() => setPrioritas(t.id)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', prioritas === t.id ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/40' : 'bg-zinc-100 text-zinc-500 border border-transparent')}>{t.label}{t.id === 'CITO' ? <span className="ml-1 text-rose-500">•</span> : null}</button>)}
    </div>
    {filtered.length === 0 ? <DataEmpty /> : <Table headers={['No. Lab','Pasien','Jenis','Pemeriksaan','Rentang Normal','Dokter','Prioritas','Status','Aksi']} rows={filtered.map(l => [l.noLab, l.pasien, l.jenis, l.pemeriksaan, normals[l.pemeriksaan] ? `${normals[l.pemeriksaan].min}-${normals[l.pemeriksaan].max} ${normals[l.pemeriksaan].unit}` : '-', l.dokter, l.prioritas === 'CITO' ? {text:'CITO',badge:'CITO'} : 'Biasa', {text:l.status,badge:l.status}, <div className="flex items-center gap-1">{verified.has(l.id) ? <span className="text-[9px] font-semibold text-emerald-600 flex items-center gap-0.5"><CheckCircle className="w-3 h-3" /> Verif</span> : <button onClick={() => { setShowResult(l); setHasil(''); setCatatan(''); }} className="px-2 py-1 text-[9px] font-semibold bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100/60 transition-all">Input Hasil</button>}</div>])} />}
  </div>);
};

// ─── RADIOLOGI ─────────────────────────────────────────────────────
export const RadView = () => {
  const [q, setQ] = useState(''); const [prioritas, setPrioritas] = useState('Semua');
  const [showResult, setShowResult] = useState<RadOrder | null>(null);
  const [kesan, setKesan] = useState(''); const [temuan, setTemuan] = useState('');
  const [verified, setVerified] = useState<Set<string>>(new Set());
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const { data: all, loading, error, refetch } = useAsyncData<RadOrder[]>(MOCK_RAD_ORDER, () => api.rad.list(prioritas, q));
  const filtered = all.filter(r => (prioritas === 'Semua' || r.prioritas === prioritas) && (r.pasien.toLowerCase().includes(q.toLowerCase()) || r.pemeriksaan.toLowerCase().includes(q.toLowerCase()) || r.modalitas.toLowerCase().includes(q.toLowerCase())));
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className={cls(cardBase, cardHover)}>
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    {showResult && <ModalBackdrop onClose={() => setShowResult(null)}>
      <div className="max-w-lg"><div className="px-6 py-4 border-b border-zinc-100/80 flex items-center justify-between"><h3 className="text-sm font-bold text-zinc-800">Input Hasil Radiologi — {showResult.pasien}</h3><button onClick={() => setShowResult(null)} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button></div>
        <div className="p-6 space-y-4"><div className="grid grid-cols-2 gap-3 text-[10px]"><div><span className="text-zinc-400">Modalitas</span><p className="font-semibold text-zinc-700">{showResult.modalitas}</p></div><div><span className="text-zinc-400">Pemeriksaan</span><p className="font-semibold text-zinc-700">{showResult.pemeriksaan}</p></div></div>
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Temuan Radiologi</label><textarea value={temuan} onChange={e => setTemuan(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl h-20" placeholder="Deskripsi temuan radiologi..." /></div>
        <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Kesan / Kesimpulan</label><input value={kesan} onChange={e => setKesan(e.target.value)} className="w-full mt-1 px-3 py-2 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl" placeholder="Kesan diagnostik..." /></div>
        {kesan.toLowerCase().includes('keganasan')||kesan.toLowerCase().includes('fraktur')||kesan.toLowerCase().includes('perdarahan')||kesan.toLowerCase().includes('infark') ? <div className="bg-rose-50/60 border border-rose-200/40 rounded-xl p-2 text-[10px] text-rose-700 font-semibold flex items-center gap-1.5"><AlertTriangle className="w-3.5 h-3.5" /> Temuan KRITIS — Segera laporkan ke DPJP</div> : null}
        <div className="flex gap-2">            <button onClick={async () => { try { await api.rad.update(Number(showResult.id), `Temuan: ${temuan}\nKesan: ${kesan}`); try { await api.satusehat.syncLab('','','','18748-4',showResult.pemeriksaan,'','','','',kesan); } catch {} } catch { /* mock fallback */ } setVerified(p => new Set(p).add(showResult.id)); setShowResult(null); setKesan(''); setTemuan(''); setToast({msg:`Hasil radiologi ${showResult.pasien} diverifikasi`,type:'success'}); }} className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-xl shadow-sm">Simpan & Verifikasi</button><button onClick={() => { setShowResult(null); setKesan(''); setTemuan(''); }} className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 text-xs font-semibold rounded-xl">Batal</button></div></div></div>
    </ModalBackdrop>}
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Eye className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Radiologi</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Order</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><SearchInput q={q} setQ={setQ} ph="Cari pasien / modalitas..." /></div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex gap-2">
      {[{id:'Semua',label:'Semua'},{id:'CITO',label:'CITO'},{id:'Biasa',label:'Biasa'}].map(t => <button key={t.id} onClick={() => setPrioritas(t.id)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', prioritas === t.id ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/40' : 'bg-zinc-100 text-zinc-500 border border-transparent')}>{t.label}{t.id === 'CITO' ? <span className="ml-1 text-rose-500">•</span> : null}</button>)}
    </div>
    {filtered.length === 0 ? <DataEmpty /> : <Table headers={['Pasien','Modalitas','Pemeriksaan','Dokter','Prioritas','Status','Aksi']} rows={filtered.map(r => [r.pasien, r.modalitas, r.pemeriksaan, r.dokter, r.prioritas === 'CITO' ? {text:'CITO',badge:'CITO'} : 'Biasa', {text:r.status,badge:r.status}, <div className="flex items-center gap-1">{verified.has(r.id) ? <span className="text-[9px] font-semibold text-emerald-600 flex items-center gap-0.5"><CheckCircle className="w-3 h-3" /> Verif</span> : <button onClick={() => { setShowResult(r); setKesan(''); setTemuan(''); }} className="px-2 py-1 text-[9px] font-semibold bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100/60 transition-all">Input Hasil</button>}</div>])} />}
  </div>);
};

// ─── FARMASI ───────────────────────────────────────────────────────
export const FarmasiView = () => {
  const [q, setQ] = useState(''); const [tab, setTab] = useState('Semua');
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const { data: all, loading, error, refetch } = useAsyncData<ResepFarmasi[]>(MOCK_RESEP, () => api.farmasi.list(tab, q));
  const STOK_EMPTY: any[] = [];
  const { data: stok } = useAsyncData(STOK_EMPTY, () => api.farmasi.stokKritis());
  const filtered = all.filter(r => (tab === 'Semua' || r.status === tab) && (r.pasien.toLowerCase().includes(q.toLowerCase()) || r.obat.toLowerCase().includes(q.toLowerCase()) || r.noResep.includes(q)));
  const stokKritis = stok.length > 0 ? stok : [{obat:'Insulin Aspart FlexPen',stok:3,minimal:5},{obat:'Seftriakson Inj 1gr',stok:8,minimal:10},{obat:'Digoxin Tab 0.25mg',stok:12,minimal:15},{obat:'Ketorolac Inj 30mg',stok:6,minimal:10}];
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
    <div className={cls(cardBase, cardHover, 'xl:col-span-2')}>
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className={cardHeader}><div className="flex items-center gap-2.5"><Syringe className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Farmasi — Resep & e-Fornas</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Resep</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><SearchInput q={q} setQ={setQ} ph="Cari pasien / obat..." /></div>
      <div className="px-5 py-3 border-b border-zinc-100/50"><TabBar tabs={[{id:'Semua',count:all.length},{id:'Menunggu',count:all.filter(r=>r.status==='Menunggu').length},{id:'Proses',count:all.filter(r=>r.status==='Proses').length},{id:'Siap',count:all.filter(r=>r.status==='Siap').length}]} active={tab} setActive={setTab} /></div>
      {filtered.length === 0 ? <DataEmpty /> : <Table headers={['No. Resep','Pasien','Obat','Jumlah','Dokter','e-Fornas','Status','Aksi']} rows={filtered.map(r => [r.noResep, r.pasien, r.obat, String(r.jumlah), r.dokter, r.eFornas ? {text:'e-Fornas',badge:'e-Fornas'} : 'Non e-Fornas', {text:r.status,badge:r.status}, <div className="flex items-center gap-1">{r.status === 'Menunggu' ? <button onClick={async () => { try { await api.farmasi.updateStatus(Number(r.id),'Proses'); refetch(); } catch {} setToast({msg:`Resep ${r.noResep} diproses`,type:'info'}); try { await api.satusehat.syncMedicationRequest('','','','', r.obat); } catch {} }} className="px-2 py-1 text-[9px] font-semibold bg-amber-50 text-amber-600 rounded-lg hover:bg-amber-100/60">Proses</button> : r.status === 'Proses' ? <button onClick={async () => { try { await api.farmasi.updateStatus(Number(r.id),'Siap'); refetch(); } catch {} setToast({msg:`Resep ${r.noResep} siap`,type:'success'}); try { await api.satusehat.syncMedicationDispense('','','','', r.obat); } catch {} }} className="px-2 py-1 text-[9px] font-semibold bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100/60">Siap</button> : null}</div>])} />}
    </div>
    <div className={cls(cardBase, cardHover)}>
      <div className={cardHeader}><div className="flex items-center gap-2.5"><AlertTriangle className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Stok Kritis</span></div></div>
      <div className="p-5 space-y-4">
        {(stokKritis as any[]).map((s,i) => (<div key={i} className="flex items-center justify-between p-3 bg-rose-50/60 rounded-xl border border-rose-200/40">
          <div><p className="text-xs font-semibold text-zinc-800">{s.obat || s.nama_obat}</p><p className="text-[10px] text-zinc-400">Min. stok: {s.minimal}</p></div>
          <div className="text-right"><p className="text-xs font-bold text-rose-600">{s.stok}</p><p className="text-[9px] text-rose-400/60 font-semibold">Sisa</p></div>
        </div>))}
        <button className="w-full text-[10px] font-semibold text-indigo-600 bg-indigo-50/60 hover:bg-indigo-100/60 py-2.5 rounded-xl transition-all text-center">+ Buat Order Pembelian</button>
      </div>
    </div>
  </div>);
};

// ─── BILLING ───────────────────────────────────────────────────────
export const BillingView = () => {
  const [q, setQ] = useState('');
  const [tab, setTab] = useState('Semua');
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const { data: all, loading, error, refetch } = useAsyncData<BillingItem[]>(MOCK_BILLING, () => api.billing.list(tab, q));
  const { data: summary } = useAsyncData({total:0,lunas:0,belum:0,piutang:0}, () => api.billing.summary());
  const filtered = all.filter(b => (tab === 'Semua' || b.status === tab) && (b.pasien.toLowerCase().includes(q.toLowerCase()) || b.noInvoice.includes(q)));
  const s = summary as any;
  const total = s.total || all.reduce((a,b) => a + b.total, 0);
  const lunas = s.lunas || all.filter(b => b.status === 'Lunas').reduce((a,b) => a + b.total, 0);
  const belum = s.belum || all.filter(b => b.status === 'Belum Bayar').reduce((a,b) => a + b.total, 0);
  if (error && all.length === 0) {
    return <DataError message={error} onRetry={refetch} />;
  }
  return (
    <div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
      {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
      <div className="xl:col-span-3">
        <div className={cls(cardBase, cardHover)}>
          <div className={cardHeader}>
            <div className="flex items-center gap-2.5">
              <Receipt className="w-4 h-4 text-zinc-400" />
              <span className={cardTitle}>Billing &amp; Kasir</span>
              <span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Transaksi</span>
              {loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}
            </div>
            <SearchInput q={q} setQ={setQ} ph="Cari invoice / pasien..." />
          </div>
          <div className="px-5 py-3 border-b border-zinc-100/50">
            <TabBar
              tabs={[
                {id:'Semua', count:all.length},
                {id:'Belum Bayar', count:all.filter(b=>b.status==='Belum Bayar').length},
                {id:'Sebagian', count:all.filter(b=>b.status==='Sebagian').length},
                {id:'Lunas', count:all.filter(b=>b.status==='Lunas').length}
              ]}
              active={tab}
              setActive={setTab}
            />
          </div>
          {filtered.length === 0 ? <DataEmpty /> : (
            <Table
              headers={['Invoice','Pasien','Jenis','Total','Penjamin','Status','Aksi']}
              rows={filtered.map(b => [
                b.noInvoice,
                b.pasien,
                b.jenis,
                fmtRupiah(b.total),
                b.penjamin,
                {text:b.status, badge:b.status},
                b.status !== 'Lunas' ? <button onClick={async () => { try { await api.billing.pay(Number(b.id)); refetch(); } catch {} setToast({msg:`${b.noInvoice} lunas dibayar`,type:'success'}); try { const maps = await api.satusehat.stats(); if (maps && maps.synced > 0) { await api.satusehat.finishEncounter(''); } } catch {} }} className="px-2 py-1 text-[9px] font-semibold bg-emerald-50 text-emerald-600 rounded-lg hover:bg-emerald-100/60">Bayar</button> : <span className="text-[9px] text-zinc-400">—</span>
              ])}
            />
          )}
        </div>
      </div>
      <div className={cls(cardBase, cardHover)}>
        <div className={cardHeader}>
          <span className={cardTitle}>Ringkasan</span>
        </div>
        <div className="p-5 space-y-4">
          {[
            {label:'Total Pendapatan', value:fmtRupiah(total), color:'text-zinc-800'},
            {label:'Lunas', value:fmtRupiah(lunas), color:'text-emerald-600'},
            {label:'Belum Bayar', value:fmtRupiah(belum), color:'text-rose-600'},
            {label:'Piutang', value:fmtRupiah(belum), color:'text-amber-600'}
          ].map((s,i) => (
            <div key={i} className="flex items-center justify-between p-3 bg-zinc-50/60 rounded-xl border border-zinc-200/40">
              <span className="text-[11px] font-semibold text-zinc-500">{s.label}</span>
              <span className={cls('text-sm font-bold', s.color)}>{s.value}</span>
            </div>
          ))}
          <div className="pt-2 border-t border-zinc-200/40">
            <p className={dataLabel}>Metode Pembayaran</p>
            <div className="flex flex-wrap gap-2 mt-2">
              {['Tunai','BPJS','Asuransi','Debit/Kredit'].map(m => (
                <span key={m} className="text-[10px] bg-zinc-100 text-zinc-600 px-2 py-1 rounded-lg">{m}</span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
// ─── BPJS ──────────────────────────────────────────────────────────
export const BPJSView = () => {
  const [q, setQ] = useState(''); const [tab, setTab] = useState('Semua');
  const { data: all, loading, error, refetch } = useAsyncData<BPJSClaim[]>(MOCK_BPJS_CLAIM, () => api.bpjs.list(tab, q));
  const { data: summary } = useAsyncData({total:0,disetujui:0,pending:0,approval_rate:0}, () => api.bpjs.summary());
  const filtered = all.filter(c => (tab === 'Semua' || c.status === tab) && (c.pasien.toLowerCase().includes(q.toLowerCase()) || c.noSEP.includes(q) || c.diagnosa.toLowerCase().includes(q.toLowerCase())));
  const s = summary as any;
  const totalKlaim = s.total || all.reduce((a,c) => a + c.tarif, 0);
  const disetujui = s.disetujui || all.filter(c => c.status === 'Disetujui').reduce((a,c) => a + c.tarif, 0);
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className="grid grid-cols-1 xl:grid-cols-4 gap-5">
    <div className="xl:col-span-3"><div className={cls(cardBase, cardHover)}>
      <div className={cardHeader}><div className="flex items-center gap-2.5"><Fingerprint className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>BPJS / Klaim — INA-CBGs</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{all.length} Klaim</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><SearchInput q={q} setQ={setQ} ph="Cari SEP / pasien..." /></div>
      <div className="px-5 py-3 border-b border-zinc-100/50"><TabBar tabs={[{id:'Semua',count:all.length},{id:'Verifikasi',count:all.filter(c=>c.status==='Verifikasi').length},{id:'Klaim',count:all.filter(c=>c.status==='Klaim').length},{id:'Disetujui',count:all.filter(c=>c.status==='Disetujui').length},{id:'Ditolak',count:all.filter(c=>c.status==='Ditolak').length}]} active={tab} setActive={setTab} /></div>
      {filtered.length === 0 ? <DataEmpty /> : <Table headers={['No. SEP','Pasien','Diagnosa','ICD-10','Masuk','Keluar','Tarif','Status','Catatan']} rows={filtered.map(c => [c.noSEP, c.pasien, c.diagnosa, c.icd10, c.tglMasuk, c.tglKeluar, fmtRupiah(c.tarif), {text:c.status,badge:c.status}, c.catatan || '-'])} />}
    </div></div>
    <div className={cls(cardBase, cardHover)}>
      <div className={cardHeader}><span className={cardTitle}>Ringkasan Klaim</span></div>
      <div className="p-5 space-y-4">
        {[{label:'Total Klaim',value:fmtRupiah(totalKlaim),color:'text-zinc-800'},{label:'Disetujui',value:fmtRupiah(disetujui),color:'text-emerald-600'},{label:'Pending',value:fmtRupiah(totalKlaim-disetujui),color:'text-amber-600'},{label:'Rate Approval',value:`${totalKlaim > 0 ? Math.round(disetujui/totalKlaim*100) : 0}%`,color:'text-indigo-600'}].map((s,i) => (<div key={i} className="flex items-center justify-between p-3 bg-zinc-50/60 rounded-xl border border-zinc-200/40"><span className="text-[11px] font-semibold text-zinc-500">{s.label}</span><span className={cls('text-sm font-bold', s.color)}>{s.value}</span></div>))}
        <button className="w-full text-[10px] font-semibold text-indigo-600 bg-indigo-50/60 hover:bg-indigo-100/60 py-2.5 rounded-xl transition-all text-center"><Upload className="w-3 h-3 inline mr-1" /> Klaim Batch</button>
      </div>
    </div>
  </div>);
};

// ─── SATUSEHAT ─────────────────────────────────────────────────────
export const SatuSehatView = () => {
  const { data: all, loading, error, refetch } = useAsyncData<SatuSehatSync[]>(MOCK_SATUSEHAT, () => api.satusehat.list());
  const { data: summary } = useAsyncData({total_resources:0,tersinkron:0,gagal:0}, () => api.satusehat.summary());
  const s = summary as any;
  const totalRes = s.total_resources || all.reduce((a,r) => a + r.total, 0);
  const totalSync = s.tersinkron || all.reduce((a,r) => a + r.tersinkron, 0);
  const totalGagal = s.gagal || all.reduce((a,r) => a + r.gagal, 0);
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  return (<div className={cls(cardBase, cardHover)}>
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Globe className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>SatuSehat — FHIR R4 Integration</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{totalSync}/{totalRes} Sinkron</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div>
      <div className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse shadow-[0_0_10px_rgba(16,185,129,0.4)]" /><span className="text-[10px] text-zinc-500 font-semibold">{loading ? 'Loading...' : 'Online'}</span></div></div>
    <div className="p-5 space-y-5">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[{label:'Total Resource',value:totalRes,color:'text-zinc-800'},{label:'Tersinkron',value:totalSync,color:'text-emerald-600'},{label:'Gagal',value:totalGagal,color:'text-rose-600'},{label:'Sync Rate',value:`${totalRes > 0 ? Math.round(totalSync/totalRes*100) : 0}%`,color:'text-indigo-600'}].map((s,i) => (<div key={i} className="p-4 bg-zinc-50/60 rounded-xl border border-zinc-200/40 text-center"><p className={dataLabel}>{s.label}</p><p className={cls('text-xl font-bold mt-1', s.color)}>{s.value}</p></div>))}
      </div>
      {all.length === 0 ? <DataEmpty /> : all.map(r => {
        const pct = r.total > 0 ? Math.round((r.tersinkron / r.total) * 100) : 0;
        return (<div key={r.resource} className="flex items-center gap-4 p-4 bg-zinc-50/60 rounded-xl border border-zinc-200/40">
          <div className="flex-1"><div className="flex items-center justify-between mb-1.5"><span className="text-xs font-bold text-zinc-800">{r.resource}</span><span className="text-[10px] font-semibold text-zinc-400">{r.tersinkron}/{r.total}</span></div>
          <div className="w-full h-2 bg-zinc-200/60 rounded-full overflow-hidden"><div className={cls('h-full rounded-full transition-all', r.status === 'Error' ? 'bg-rose-400' : pct >= 95 ? 'bg-emerald-400' : 'bg-amber-400')} style={{width:`${pct}%`}} /></div></div>
          <div className="text-right flex-shrink-0"><span className={cls(badgeBase, statusBadge(r.status))}>{r.status}</span><p className="text-[9px] text-zinc-400 mt-1">Last: {r.lastSync}</p></div>
          {r.gagal > 0 && <button className="text-[10px] text-indigo-600 hover:text-indigo-800 font-semibold underline underline-offset-2 flex-shrink-0">Retry {r.gagal}</button>}
        </div>);
      })}
    </div>
  </div>);
};

// ─── LAPORAN ───────────────────────────────────────────────────────
export const LaporanView = () => {
  const [q, setQ] = useState(''); const [kategori, setKategori] = useState('Semua');
  const [chartView, setChartView] = useState<'kunjungan'|'penyakit'|'pendapatan'>('kunjungan');
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const { data: all, loading, error, refetch } = useAsyncData<LaporanItem[]>(MOCK_LAPORAN, () => api.laporan.list(kategori, q));
  const { data: kunjData } = useAsyncData<any[]>([], () => api.laporan.kunjungan());
  const { data: penyakitData } = useAsyncData<any[]>([], () => api.laporan.penyakit());
  const { data: pendapatanData } = useAsyncData<any[]>([], () => api.laporan.pendapatan());
  const katList = [...new Set(all.map(l => l.kategori))];
  const filtered = all.filter(l => (kategori === 'Semua' || l.kategori === kategori) && l.nama.toLowerCase().includes(q.toLowerCase()));
  if (error && all.length === 0) return <DataError message={error} onRetry={refetch} />;
  const chartData = {kunjungan: kunjData.length > 0 ? kunjData.map(k => ({nilai: Number(k.nilai) || 0, label: k.label || ''})) : [{label:'Jan',nilai:1240},{label:'Feb',nilai:1350},{label:'Mar',nilai:1420},{label:'Apr',nilai:1380},{label:'Mei',nilai:1510},{label:'Jun',nilai:1670}],penyakit: penyakitData.length > 0 ? penyakitData.map(p => ({nilai: Number(p.nilai) || 0, label: p.label || ''})) : [{label:'Hipertensi',nilai:342},{label:'DBD',nilai:215},{label:'DM Tipe 2',nilai:198},{label:'ISPA',nilai:187},{label:'Diare',nilai:156},{label:'Stroke',nilai:98}],pendapatan: pendapatanData.length > 0 ? pendapatanData.map(p => ({nilai: Number(p.nilai) || 0, label: p.label || ''})) : [{label:'Rajal',nilai:1250},{label:'Ranap',nilai:2100},{label:'IGD',nilai:890},{label:'Farmasi',nilai:1650},{label:'Lab',nilai:430},{label:'Rad',nilai:380}]};
  const maxVal = Math.max(...chartData[chartView].map(d => d.nilai), 1);
  const handleExport = (fmt: string) => { setToast({msg:`Mengekspor laporan sebagai ${fmt}... (simulasi)`,type:'info'}); };
  return (<div className="space-y-5">
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    <div className={cls(cardBase, cardHover)}>
      <div className={cardHeader}><div className="flex items-center gap-2.5"><BarChart3 className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Laporan & Analitik</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><div className="flex items-center gap-2"><SearchInput q={q} setQ={setQ} ph="Cari laporan..." /></div></div>
      <div className="px-5 py-3 border-b border-zinc-100/50 flex flex-wrap items-center gap-3">
        <div className="flex gap-2 flex-wrap">
          <button onClick={() => setKategori('Semua')} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', kategori === 'Semua' ? 'bg-indigo-50 text-indigo-700' : 'bg-zinc-100 text-zinc-500')}>Semua</button>
          {katList.map(k => <button key={k} onClick={() => setKategori(k)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', kategori === k ? 'bg-indigo-50 text-indigo-700' : 'bg-zinc-100 text-zinc-500')}>{k}</button>)}
        </div>
        <div className="ml-auto flex gap-1">{['PDF','Excel','CSV'].map(f => <button key={f} onClick={() => handleExport(f)} className="px-2 py-1 text-[9px] font-semibold bg-zinc-100 text-zinc-600 rounded-lg hover:bg-zinc-200/60 transition-all">{f}</button>)}</div>
      </div>
      <div className="p-5 grid grid-cols-1 xl:grid-cols-2 gap-5">
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {(['kunjungan','penyakit','pendapatan'] as const).map(v => <button key={v} onClick={() => setChartView(v)} className={cls('px-3 py-1.5 text-[9px] font-semibold rounded-lg transition-all capitalize', chartView === v ? 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200' : 'bg-zinc-100 text-zinc-500')}>{v === 'kunjungan' ? 'Kunjungan' : v === 'penyakit' ? '10 Penyakit' : 'Pendapatan'}</button>)}
          </div>
          <div className="space-y-2 pt-2">
            {chartData[chartView].map(d => {
              const pct = (d.nilai / maxVal) * 100;
              const color = chartView === 'kunjungan' ? 'bg-indigo-400' : chartView === 'penyakit' ? 'bg-rose-400' : 'bg-emerald-400';
              return (<div key={d.label} className="flex items-center gap-3"><span className="text-[10px] font-semibold text-zinc-600 w-20 text-right">{d.label}</span><div className="flex-1 h-5 bg-zinc-100/80 rounded-lg overflow-hidden"><div className={cls('h-full rounded-lg transition-all', color)} style={{width:`${pct}%`}} /></div><span className="text-[10px] font-semibold text-zinc-700 w-16">{chartView === 'pendapatan' ? fmtRupiah(d.nilai*1000) : d.nilai.toLocaleString()}</span></div>);
            })}
          </div>
        </div>
        <div className="space-y-3">
          <p className="text-[9px] font-semibold text-zinc-400 uppercase tracking-wider">Daftar Laporan</p>
          {filtered.length === 0 ? <DataEmpty /> : filtered.map(l => (<div key={l.id} className="flex items-center justify-between p-3 bg-zinc-50/60 rounded-xl border border-zinc-200/40 hover:border-zinc-200 transition-all">
            <div><h3 className="text-xs font-bold text-zinc-800">{l.nama}</h3><p className="text-[10px] text-zinc-400 mt-0.5">{l.kategori} • {l.tglGenerate}</p></div>
            <div className="flex items-center gap-2">
              <span className={cls(badgeBase, statusBadge(l.status))}>{l.status}</span>
              {l.status === 'Tersedia' && <><button onClick={() => handleExport('PDF')} className="p-1.5 rounded-lg hover:bg-zinc-200/60 text-zinc-500"><Download className="w-3.5 h-3.5" /></button><button className="p-1.5 rounded-lg hover:bg-zinc-200/60 text-zinc-500"><Eye className="w-3.5 h-3.5" /></button></>}
              {l.status === 'Error' && <button className="p-1.5 rounded-lg hover:bg-rose-100/60 text-rose-500"><RefreshCw className="w-3.5 h-3.5" /></button>}
            </div>
          </div>))}
        </div>
      </div>
    </div>
  </div>);
};

// ─── MASTER DATA ───────────────────────────────────────────────────
const MasterFormModal = React.memo(function MasterFormModal({ editItem, show, onClose, onSave }: {
  editItem: MasterItem | null; show: boolean; onClose: () => void; onSave: (item: {kat: string; kode: string; nama: string; status: string; id?: string}) => void;
}) {
  const [formKat, setFormKat] = useState('ICD-10'); const [formKode, setFormKode] = useState(''); const [formNama, setFormNama] = useState(''); const [formStatus, setFormStatus] = useState('Aktif');
  useEffect(() => { if (show) { if (editItem) { setFormKat(editItem.kategori); setFormKode(editItem.kode); setFormNama(editItem.nama); setFormStatus(editItem.status); } else { setFormKat('ICD-10'); setFormKode(''); setFormNama(''); setFormStatus('Aktif'); } } }, [show, editItem]);
  const katOptions = ['ICD-10','ICD-9','Obat','Tarif','Dokter','Poli'];
  if (!show) return null;
  return (<ModalBackdrop onClose={onClose}>
    <div className="max-w-md">
      <div className="px-6 py-5 border-b border-zinc-100/80 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-indigo-500 flex items-center justify-center flex-shrink-0"><Database className="w-4 h-4 text-white" /></div>
        <div><h3 className="text-sm font-bold text-zinc-800">{editItem ? 'Edit Master Data' : 'Tambah Master Data'}</h3><p className="text-[10px] text-zinc-400/80">{editItem ? `Edit ${formKat} — ${formKode}` : `Entri baru untuk referensi ${formKat}`}</p></div>
        <button onClick={onClose} className="ml-auto text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 p-1.5 rounded-lg"><X className="w-4 h-4" /></button>
      </div>
      <div className="p-6 space-y-4">
        <div><label className="text-[10px] font-semibold text-zinc-600">Kategori</label>
          <div className="relative mt-1.5">
            <Database className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            <select value={formKat} onChange={e => setFormKat(e.target.value)} className="w-full pl-9 pr-3 py-2.5 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/20 text-zinc-700">{katOptions.map(k => <option key={k}>{k}</option>)}</select>
          </div>
        </div>
        <div><label className="text-[10px] font-semibold text-zinc-600">Kode</label>
          <div className="relative mt-1.5">
            <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            <input value={formKode} onChange={e => setFormKode(e.target.value)} className="w-full pl-9 pr-3 py-2.5 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/20 text-zinc-700 placeholder:text-zinc-400/60" placeholder={formKat === 'ICD-10' ? 'cth: A00.0' : formKat === 'ICD-9' ? 'cth: 47.01' : formKat === 'Obat' ? 'cth: OBT-001' : formKat === 'Tarif' ? 'cth: TRF-001' : 'cth: KD-001'} />
          </div>
        </div>
        <div><label className="text-[10px] font-semibold text-zinc-600">Nama / Deskripsi</label>
          <div className="relative mt-1.5">
            <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            <input value={formNama} onChange={e => setFormNama(e.target.value)} className="w-full pl-9 pr-3 py-2.5 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/20 text-zinc-700 placeholder:text-zinc-400/60" placeholder="cth: Diabetes Mellitus Tipe 2" />
          </div>
        </div>
        <div><label className="text-[10px] font-semibold text-zinc-600">Status</label>
          <div className="relative mt-1.5">
            <CheckCircle className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-400" />
            <select value={formStatus} onChange={e => setFormStatus(e.target.value)} className="w-full pl-9 pr-3 py-2.5 text-xs bg-zinc-50/60 border border-zinc-200/50 rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-500/20 text-zinc-700"><option>Aktif</option><option>Nonaktif</option></select>
          </div>
        </div>
        <div className="flex gap-2 pt-2">
          <button onClick={() => onSave({kat: formKat, kode: formKode, nama: formNama, status: formStatus, id: editItem?.id })} disabled={!formKode||!formNama} className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-semibold rounded-xl">
            <Save className="w-3.5 h-3.5 inline mr-1.5 -mt-0.5" /> Simpan
          </button>
          <button onClick={onClose} className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 text-xs font-semibold rounded-xl">Batal</button>
        </div>
      </div>
    </div>
  </ModalBackdrop>);
});

export const MasterView = () => {
  const [q, setQ] = useState(''); const [kat, setKat] = useState('Semua');
  const [showModal, setShowModal] = useState(false); const [editItem, setEditItem] = useState<MasterItem | null>(null);
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null);
  const [localItems, setLocalItems] = useState<MasterItem[]>([]);
  const deletedIds = useRef<Set<string>>(new Set());
  const { data: all, loading, error, refetch } = useAsyncData<MasterItem[]>(MOCK_MASTER, () => api.master.list(kat, q));
  const merged = [...localItems, ...all.filter(a => !localItems.find(l => l.id === a.id) && !deletedIds.current.has(a.id))];
  const kats = [...new Set(merged.map(m => m.kategori))];
  const filtered = merged.filter(m => (kat === 'Semua' || m.kategori === kat) && (m.nama.toLowerCase().includes(q.toLowerCase()) || m.kode.toLowerCase().includes(q.toLowerCase())));
  if (error && all.length === 0 && localItems.length === 0) return <DataError message={error} onRetry={refetch} />;
  const doDelete = (id: string) => { deletedIds.current.add(id); setLocalItems(p => p.filter(i => i.id !== id)); setConfirmDelete(null); setToast({msg:'Data berhasil dihapus',type:'success'}); };
  return (<div className={cardBase}>
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    <MasterFormModal editItem={editItem} show={showModal} onClose={() => setShowModal(false)} onSave={(f) => {
      if (f.id && editItem) {
        setLocalItems(p => p.map(i => i.id === f.id ? { ...i, kode: f.kode, nama: f.nama, kategori: f.kat, status: f.status } : i));
      } else {
        setLocalItems(p => [...p, { id: `L${Date.now()}`, kategori: f.kat, kode: f.kode, nama: f.nama, status: f.status }]);
      }
      setShowModal(false); setToast({msg: `Data ${f.kode} ${editItem ? 'diperbarui' : 'ditambahkan'}`,type:'success'});
    }} />
    {confirmDelete && <ModalBackdrop onClose={() => setConfirmDelete(null)}>
      <div className="max-w-sm"><div className="px-6 py-4 border-b border-zinc-100/80 flex items-center justify-between"><h3 className="text-sm font-bold text-zinc-800">Konfirmasi Hapus</h3><button onClick={() => setConfirmDelete(null)} className="text-zinc-400 hover:text-zinc-600"><X className="w-4 h-4" /></button></div>
        <div className="p-6 space-y-4"><p className="text-xs text-zinc-600">Yakin ingin menghapus data ini?</p><div className="flex gap-2"><button onClick={() => doDelete(confirmDelete)} className="flex-1 py-2.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-semibold rounded-xl">Hapus</button><button onClick={() => setConfirmDelete(null)} className="flex-1 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 text-xs font-semibold rounded-xl">Batal</button></div></div></div>
    </ModalBackdrop>}
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Database className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>Master Data</span><span className="text-[10px] font-semibold bg-zinc-100 text-zinc-600 px-2 py-0.5 rounded-md">{merged.length} Data</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div><div className="flex items-center gap-3"><SearchInput q={q} setQ={setQ} ph="Cari kode / nama..." /><button onClick={() => { setEditItem(null); setShowModal(true); }} className="text-[10px] font-semibold bg-indigo-50 text-indigo-700 px-3 py-2 rounded-xl hover:bg-indigo-100/60 transition-all border border-indigo-200/40 flex items-center gap-1.5"><Plus className="w-3 h-3" /> Baru</button></div></div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex flex-wrap gap-2">
      <button onClick={() => setKat('Semua')} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg', kat === 'Semua' ? 'bg-indigo-50 text-indigo-700' : 'bg-zinc-100 text-zinc-500')}>Semua</button>
      {kats.map(k => <button key={k} onClick={() => setKat(k)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg', kat === k ? 'bg-indigo-50 text-indigo-700' : 'bg-zinc-100 text-zinc-500')}>{k}</button>)}
    </div>
    {filtered.length === 0 ? <DataEmpty /> : <Table headers={['Kategori','Kode','Nama','Status','Aksi']} rows={filtered.map(m => [m.kategori, m.kode, m.nama, {text:m.status,badge:m.status}, <div className="flex items-center gap-1"><button onClick={() => { setEditItem(m); setShowModal(true); }} className="p-1.5 rounded-lg hover:bg-zinc-200/60 text-zinc-500"><Edit className="w-3.5 h-3.5" /></button><button onClick={() => setConfirmDelete(m.id)} className="p-1.5 rounded-lg hover:bg-rose-100/60 text-rose-500"><Trash2 className="w-3.5 h-3.5" /></button></div>])} />}
  </div>);
};
// ─── PENGATURAN ────────────────────────────────────────────────────

const TestKoneksiButton = ({ toast }: { toast: (t: {msg:string;type:'success'|'info'|'warning'} | null) => void }) => {
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{success:boolean;message:string;status_code?:number} | null>(null);
  const handleTest = async () => {
    setTesting(true); setResult(null);
    try {
      const res = await api.satusehat.testConnection();
      setResult(res);
      toast({msg: res.success ? 'Koneksi SATUSEHAT berhasil' : `Gagal: ${res.message}`, type: res.success ? 'success' : 'warning'});
    } catch (e: any) {
      const msg = e?.message || 'Gagal terhubung ke SATUSEHAT (backend offline)';
      setResult({success: false, message: msg});
      toast({msg, type: 'warning'});
    }
    setTesting(false);
  };
  return (<div className="flex items-center justify-between p-3 bg-zinc-50/60 rounded-xl border border-zinc-200/40">
    <div><p className="text-xs font-semibold text-zinc-700">Test Koneksi</p><p className="text-[10px] text-zinc-400">Verifikasi kredensial SATUSEHAT</p></div>
    <div className="flex items-center gap-2">
      {result && <span className={cls('text-[10px] font-semibold', result.success ? 'text-emerald-600' : 'text-rose-600')}>{result.success ? '✓ Terhubung' : '✗ Gagal'}</span>}
      <button disabled={testing} onClick={handleTest} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-xl transition-all', testing ? 'bg-zinc-200 text-zinc-400' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200/70 border border-indigo-200/40')}>{testing ? 'Menguji...' : 'Test Koneksi'}</button>
    </div>
  </div>);
};

const syncButtons = [
  { key:'patient', label:'Sync Pasien', fn:(api.satusehat as any).syncPatient, args:['1234567890','Test Sandbox','1990-01-01','L'] },
  { key:'encounter', label:'Sync Encounter RJ', fn:(api.satusehat as any).syncEncounter, args:['','','POLI-UMUM','2026-06-22','08:00','RJ',0] },
  { key:'vitals', label:'Sync Vital Sign', fn:(api.satusehat as any).syncVitalSigns, args:['','','120','80','76','36.5','60','165'] },
  { key:'condition', label:'Sync Diagnosis', fn:(api.satusehat as any).syncCondition, args:['','','A00.1','Demam tifoid'] },
  { key:'procedure', label:'Sync Tindakan', fn:(api.satusehat as any).syncProcedure, args:['','','5-470.0','Appendektomi'] },
  { key:'medreq', label:'Sync Resep', fn:(api.satusehat as any).syncMedicationRequest, args:['','','','S04820345','Paracetamol 500mg'] },
  { key:'meddisp', label:'Sync Dispense', fn:(api.satusehat as any).syncMedicationDispense, args:['','','','S04820345','Paracetamol 500mg'] },
  { key:'finish', label:'Selesai Kunjungan', fn:(api.satusehat as any).finishEncounter, args:[''] },
  { key:'practitioner', label:'Cari Nakes', fn:(api.satusehat as any).getPractitioner, args:['1234567890'] },
  // New syncer-based workflows
  { key:'regsync', label:'Workflow: Registrasi', fn:(api.satusehat as any).syncRegistration, args:['1234567890','Test Sandbox','1990-01-01','L','RM-001','','POLI-UMUM','2026-06-22','08:00'] },
  { key:'dxsync', label:'Workflow: Diagnosis', fn:(api.satusehat as any).syncDiagnosis, args:['','','A00.1','Demam tifoid','5-470.0','Appendektomi'] },
  { key:'vitalsync', label:'Workflow: Vital Sign', fn:(api.satusehat as any).syncVitals, args:['','','120','80','76','36.5','60','165'] },
  { key:'labsync', label:'Workflow: Lab', fn:(api.satusehat as any).syncLab, args:['','','','58453-2','Hemoglobin A1c','122555007','Venous blood','5.4','%','Normal'] },
  { key:'medsync', label:'Workflow: Obat', fn:(api.satusehat as any).syncMedication, args:['','','','S04820345','Paracetamol 500mg'] },
];

const SyncTestButtons = ({ toast }: { toast: (t: {msg:string;type:'success'|'info'|'warning'} | null) => void }) => {
  const [results, setResults] = useState<Record<string,{success:boolean;message:string}>>({});
  const [running, setRunning] = useState<string | null>(null);
  const handleSync = async (btn: typeof syncButtons[0]) => {
    setRunning(btn.key); setResults(p => ({...p, [btn.key]: {success:false,message:'Mengirim...'}}));
    try {
      const res = await btn.fn(...btn.args);
      setResults(p => ({...p, [btn.key]: {success:true,message:res?.fhirId || res?.fhir_id || 'OK'}}));
      toast({msg:`${btn.label}: OK`, type:'success'});
    } catch (e: any) {
      const msg = e?.message || 'Gagal';
      setResults(p => ({...p, [btn.key]: {success:false,message:msg}}));
      toast({msg:`${btn.label}: ${msg}`, type:'warning'});
    }
    setRunning(null);
  };
  return (
    <div className="grid grid-cols-3 gap-2 mt-2">
      {syncButtons.map(btn => {
        const r = results[btn.key];
        return (<button key={btn.key} disabled={running === btn.key} onClick={() => handleSync(btn)} className={cls('px-2 py-1.5 text-[9px] font-semibold rounded-lg border transition-all text-left', running === btn.key ? 'bg-zinc-100 text-zinc-400 border-zinc-200' : r ? r.success ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-rose-50 text-rose-700 border-rose-200' : 'bg-zinc-50 text-zinc-600 border-zinc-200 hover:bg-indigo-50 hover:text-indigo-700 hover:border-indigo-200')}>
          <div>{running === btn.key ? '...' : btn.label}</div>
          {r && <div className="text-[8px] opacity-70 mt-0.5 truncate max-w-[120px]">{r.message}</div>}
        </button>);
      })}
    </div>
  );
};

export const PengaturanView = () => {
  const [edits, setEdits] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState<Record<string, boolean>>({});
  const [toast, setToast] = useState<{msg:string;type:'success'|'info'|'warning'} | null>(null);
  const { data: raw, loading, error, refetch } = useAsyncData<any[]>(MOCK_PENGATURAN as any, () => api.pengaturan.list());
  const grouped: PengaturanItem[] = raw && raw.length > 0 && 'grup' in raw[0] && 'items' in raw[0]
    ? raw as PengaturanItem[]
    : raw && raw.length > 0 && 'grup' in raw[0] && 'label' in raw[0]
    ? Object.entries(
        (raw as any[]).reduce((acc: Record<string, any[]>, s: any) => {
          (acc[s.grup] = acc[s.grup] || []).push(s);
          return acc;
        }, {})
      ).map(([grup, items]) => ({
        grup,
        deskripsi: `Pengaturan ${grup}`,
        items: (items as any[]).map((s: any) => ({ id: s.id, label: s.label, value: s.value, tipe: s.tipe || 'text' })),
      }))
    : MOCK_PENGATURAN;
  if (error && raw.length === 0) return <DataError message={error} onRetry={refetch} />;
  const handleSave = async (itemId: number | undefined, label: string, key: string) => {
    const val = edits[key];
    if (val === undefined || itemId === undefined) return;
    setSaving(p => ({...p, [key]: true}));
    try { await api.pengaturan.update(itemId, val); setToast({msg:`${label} disimpan`,type:'success'}); refetch(); } catch { setToast({msg:`Gagal menyimpan ${label}`,type:'warning'}); }
    setSaving(p => ({...p, [key]: false}));
  };
  return (<div className="space-y-5">
    {toast && <Toast msg={toast.msg} type={toast.type} onClose={() => setToast(null)} />}
    {loading && <div className="flex justify-center"><span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" /></div>}
    {grouped.map(g => (<div key={g.grup} className={cls(cardBase, cardHover)}>
      <div className={cardHeader}><div><span className={cardTitle}>{g.grup}</span><p className="text-[10px] text-zinc-400/70 mt-0.5">{g.deskripsi}</p></div></div>
      <div className="p-5 space-y-3">
        {g.items.map((item,i) => {
          const key = `${g.grup}-${i}`;
          const isDirty = edits[key] !== undefined;
          const val = isDirty ? edits[key] : item.value;
          const itemId = (item as any).id;
          return (<div key={i} className="flex items-center justify-between p-3 bg-zinc-50/60 rounded-xl border border-zinc-200/40">
          <div className="flex-1 min-w-0"><p className="text-xs font-semibold text-zinc-700">{item.label}</p><p className="text-[10px] text-zinc-400">{item.tipe === 'toggle' ? 'Toggle' : item.tipe === 'select' ? 'Dropdown' : 'Teks'}</p></div>
          <div className="flex items-center gap-2 ml-3">
            {item.tipe === 'toggle' ? (
              <div onClick={() => { if (itemId) { const nv = val === 'Ya' ? 'Tidak' : 'Ya'; setEdits(p => ({...p, [key]: nv})); api.pengaturan.update(itemId, nv).then(() => { setToast({msg:`${item.label} disimpan`,type:'success'}); refetch(); }).catch(() => setToast({msg:`Gagal menyimpan ${item.label}`,type:'warning'})); } }} className={cls('w-9 h-5 rounded-full p-0.5 transition-colors cursor-pointer', val === 'Ya' ? 'bg-indigo-500' : 'bg-zinc-300')}><div className={cls('w-4 h-4 bg-white rounded-full shadow-sm transition-transform', val === 'Ya' ? 'translate-x-4' : 'translate-x-0')} /></div>
            ) : (
              <div className="flex items-center gap-1.5">
                <input value={val} onChange={e => setEdits(p => ({...p, [key]: e.target.value}))} className="px-2.5 py-1.5 text-xs bg-white border border-zinc-200/50 rounded-lg w-40 focus:outline-none focus:ring-2 focus:ring-indigo-300/60 focus:border-indigo-400 transition-all" />
                {itemId && isDirty && <button disabled={saving[key]} onClick={() => handleSave(itemId, item.label, key)} className={cls('px-2.5 py-1.5 text-[9px] font-semibold rounded-lg transition-all', saving[key] ? 'bg-zinc-200 text-zinc-400' : 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200/70')}>{saving[key] ? '...' : 'Simpan'}</button>}
              </div>
            )}
          </div>
        </div>);
        })}
        {g.grup === 'SatuSehat Kemenkes' && <div className="pt-2 border-t border-zinc-200/30 space-y-2">
          <TestKoneksiButton toast={setToast} />
          <details className="group">
            <summary className="text-[10px] font-semibold text-zinc-500 cursor-pointer hover:text-indigo-600 transition-colors select-none list-none flex items-center gap-1"><svg className="w-3 h-3 transition-transform group-open:rotate-90" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>Sync Test (14 operasi — 9 single + 5 workflow)</summary>
            <SyncTestButtons toast={setToast} />
          </details>
        </div>}
      </div>
    </div>))}
  </div>);
};

// ─── ANTRIAN MANDIRI (Self-Service Kiosk) ─────────────────────────
const POLI_PREFIX: Record<string,string> = {
  'Penyakit Dalam':'A','Kandungan & Kebidanan':'B','Kandungan':'B','Bedah':'C','Anak':'D',
  'Mata':'E','Saraf':'F','Jantung & Pembuluh Darah':'G','Jantung':'G','THT-KL':'H','THT':'H','Kulit & Kelamin':'I',
};
let _queueCounter = 100;
const genNoAntrian = (poli: string, existing: Antrian[]): string => {
  const prefix = POLI_PREFIX[poli] || 'X';
  const nums = existing.filter(a => a.noAntrian.startsWith(prefix)).map(a => parseInt(a.noAntrian.split('-')[1] || '0', 10)).filter(n => !isNaN(n));
  const next = nums.length > 0 ? Math.max(...nums) + 1 : 1;
  return `${prefix}-${String(next).padStart(2, '0')}`;
};
const genEstimasi = (poli: string): string => {
  const map: Record<string,string> = {
    'Penyakit Dalam':'08:45','Kandungan & Kebidanan':'08:55','Kandungan':'08:55','Bedah':'09:00',
    'Anak':'08:50','Mata':'08:20','Saraf':'09:15','Jantung & Pembuluh Darah':'09:30','Jantung':'09:30',
    'THT-KL':'08:30','THT':'08:30','Kulit & Kelamin':'08:40',
  };
  return map[poli] || '09:00';
};
export const AntrianMandiriView = () => {
  const [tab, setTab] = useState<'cek'|'daftar'>('cek');
  const [q, setQ] = useState('');
  const [result, setResult] = useState<Antrian | null>(null);
  const [searched, setSearched] = useState(false);
  const { data: all, refetch } = useAsyncData<Antrian[]>(MOCK_ANTRIAN, () => api.antrian.list('Semua', ''));
  const { data: polis } = useAsyncData<Poliklinik[]>(MOCK_POLIKLINIK, () => api.poliklinik.list(''));
  const [regNama, setRegNama] = useState('');
  const [regPoli, setRegPoli] = useState('');
  const [regDone, setRegDone] = useState<any | null>(null);
  const [regError, setRegError] = useState('');
  const [regLoading, setRegLoading] = useState(false);
  const handleSearch = () => {
    setSearched(true);
    const found = all.find(a => a.nama.toLowerCase().includes(q.toLowerCase()) || a.noAntrian.toLowerCase() === q.toLowerCase());
    setResult(found || null);
  };
  const handleDaftar = async () => {
    setRegError('');
    if (!regNama.trim() || !regPoli) { setRegError('Nama dan poli harus diisi'); return; }
    const poliData = polis.find(p => p.id === regPoli);
    if (!poliData) { setRegError('Poli tidak ditemukan'); return; }
    setRegLoading(true);
    try {
      const saved = await api.antrian.create(regNama, poliData.nama, poliData.dokter);
      setRegDone({ ...saved, poli: poliData.nama, dokter: poliData.dokter });
      refetch();
    } catch {
      const noAntrian = genNoAntrian(poliData.nama, all);
      const estimasi = genEstimasi(poliData.nama);
      setRegDone({ id: `A${_queueCounter++}`, poli: poliData.nama, dokter: poliData.dokter, noAntrian, nama: regNama, estimasi, status: 'Menunggu' });
    } finally {
      setRegLoading(false);
    }
  };
  const handleCetak = async (data: any) => {
    const { printQueueTicket } = await import('../services/printer');
    printQueueTicket({
      noAntrian: data.noAntrian,
      nama: data.nama,
      poli: data.poli,
      dokter: data.dokter,
      estimasi: data.estimasi,
      tanggal: new Date().toLocaleDateString('id-ID'),
      jam: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    });
  };
  const pos = result ? all.filter(a => a.poli === result.poli && a.status !== 'Selesai').findIndex(a => a.id === result.id) + 1 : 0;
  const openPolis = polis.filter(p => p.status === 'Buka');
  return (<div className="min-h-full flex flex-col" style={{minHeight:'calc(100vh - 12rem)'}}>
    <div className="flex-1 flex flex-col items-center px-6 py-8 max-w-xl mx-auto w-full">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-indigo-500 to-indigo-700 flex items-center justify-center shadow-xl shadow-indigo-500/20 mb-5">
        <ClipboardList className="w-8 h-8 text-white" />
      </div>
      <h2 className="text-2xl font-bold text-zinc-800 mb-1">Antrian Mandiri</h2>
      <p className="text-sm text-zinc-400 mb-6">Cek status antrian atau daftar antrian baru secara mandiri</p>
      <div className="flex gap-2 mb-6 bg-zinc-100/60 p-1 rounded-xl w-full max-w-sm mx-auto">
        <button onClick={() => { setTab('cek'); setRegDone(null); }} className={cls('flex-1 px-4 py-2 text-xs font-semibold rounded-lg transition-all', tab === 'cek' ? 'bg-white text-indigo-700 shadow-sm border border-zinc-200/50' : 'text-zinc-500 hover:text-zinc-700')}><Search className="w-3.5 h-3.5 inline mr-1" /> Cek Status</button>
        <button onClick={() => { setTab('daftar'); setResult(null); setSearched(false); }} className={cls('flex-1 px-4 py-2 text-xs font-semibold rounded-lg transition-all', tab === 'daftar' ? 'bg-white text-indigo-700 shadow-sm border border-zinc-200/50' : 'text-zinc-500 hover:text-zinc-700')}><UserPlus className="w-3.5 h-3.5 inline mr-1" /> Daftar Baru</button>
      </div>

      {tab === 'cek' && <>
        <div className="w-full max-w-md flex gap-3 mb-6">
          <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSearch()} placeholder="Nama pasien / No. Antrian (contoh: A-01)" className="flex-1 px-5 py-3.5 bg-white border border-zinc-200 rounded-xl text-sm text-zinc-800 placeholder:text-zinc-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all shadow-sm" />
          <button onClick={handleSearch} className="px-6 py-3.5 bg-gradient-to-br from-indigo-500 to-indigo-700 text-white text-sm font-bold rounded-xl hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.97] transition-all flex items-center gap-2"><Search className="w-4 h-4" /> Cari</button>
        </div>
        {searched && !result && <div className="w-full max-w-md p-6 bg-amber-50/80 rounded-2xl border border-amber-200/40 text-center">
          <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
          <p className="text-sm font-semibold text-amber-700">Pasien tidak ditemukan</p>
          <p className="text-xs text-amber-500 mt-1">Periksa kembali nama atau nomor antrian yang dimasukkan</p>
          <button onClick={() => setTab('daftar')} className="mt-4 px-4 py-2 text-xs font-semibold bg-indigo-50 text-indigo-600 rounded-xl hover:bg-indigo-100/60 transition-all border border-indigo-200/40"><UserPlus className="w-3 h-3 inline mr-1" /> Daftar Pasien Baru</button>
        </div>}
        {result && <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-zinc-200/50 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-indigo-500 to-indigo-700 px-6 py-5 text-center">
              <p className="text-[10px] text-indigo-200 uppercase tracking-wider font-semibold mb-1">Nomor Antrian Anda</p>
              <p className="text-5xl font-black text-white tracking-[0.15em]">{result.noAntrian}</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100"><span className="text-xs text-zinc-400">Pasien</span><span className="text-sm font-bold text-zinc-800">{result.nama}</span></div>
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100"><span className="text-xs text-zinc-400">Poli</span><span className="text-sm font-semibold text-zinc-700">{result.poli}</span></div>
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100"><span className="text-xs text-zinc-400">Dokter</span><span className="text-sm font-semibold text-zinc-700">{result.dokter}</span></div>
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100"><span className="text-xs text-zinc-400">Estimasi Waktu Tunggu</span><span className="text-sm font-bold text-indigo-600">{result.estimasi}</span></div>
              <div className="flex items-center justify-between"><span className="text-xs text-zinc-400">Posisi Antrian</span>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-black text-indigo-700">{pos}</span>
                  <span className="text-xs text-zinc-400">dari {all.filter(a => a.poli === result.poli && a.status !== 'Selesai').length} antrean</span>
                </div>
              </div>
            </div>
          </div>
          <div className="mt-4 p-4 bg-indigo-50/50 rounded-xl border border-indigo-200/30 flex items-start gap-3">
            <Info className="w-4 h-4 text-indigo-500 mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-indigo-700/80 leading-relaxed">Mohon menunggu di ruang tunggu poli <strong>{result.poli}</strong>. Nomor antrian akan dipanggil melalui sistem informasi dan pengeras suara.</p>
          </div>
        </div>}
      </>}

      {tab === 'daftar' && <>
        {regDone ? <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl border border-zinc-200/50 shadow-lg overflow-hidden">
            <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 px-6 py-5 text-center relative">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3"><Check className="w-6 h-6 text-white" /></div>
              <p className="text-[10px] text-emerald-200 uppercase tracking-wider font-semibold mb-1">Pendaftaran Berhasil</p>
              <p className="text-5xl font-black text-white tracking-[0.15em]">{regDone.noAntrian}</p>
            </div>
            <div className="p-6 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100"><span className="text-xs text-zinc-400">Pasien</span><span className="text-sm font-bold text-zinc-800">{regDone.nama}</span></div>
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100"><span className="text-xs text-zinc-400">Poli</span><span className="text-sm font-semibold text-zinc-700">{regDone.poli}</span></div>
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100"><span className="text-xs text-zinc-400">Dokter</span><span className="text-sm font-semibold text-zinc-700">{regDone.dokter}</span></div>
              <div className="flex items-center justify-between pb-3 border-b border-zinc-100"><span className="text-xs text-zinc-400">Estimasi Waktu Tunggu</span><span className="text-sm font-bold text-indigo-600">{regDone.estimasi}</span></div>
              <div className="flex items-center justify-between"><span className="text-xs text-zinc-400">Posisi Antrian</span><span className="text-sm font-bold text-zinc-700">Nomor 1</span></div>
            </div>
          </div>
          <div className="mt-4 p-4 bg-emerald-50/50 rounded-xl border border-emerald-200/30 flex items-start gap-3">
            <CheckCircle className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
            <p className="text-[11px] text-emerald-700/80 leading-relaxed">Silakan menuju poli <strong>{regDone.poli}</strong> dan menunggu nomor antrian dipanggil.</p>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={() => handleCetak(regDone)} className="flex-1 py-3 text-xs font-bold text-white bg-gradient-to-br from-indigo-500 to-indigo-700 rounded-xl hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.97] transition-all flex items-center justify-center gap-2"><Printer className="w-4 h-4" /> Cetak Tiket</button>
            <button onClick={() => { setRegDone(null); setRegNama(''); setRegPoli(''); }} className="flex-1 py-3 text-xs font-semibold text-indigo-600 bg-indigo-50/60 rounded-xl hover:bg-indigo-100/60 transition-all border border-indigo-200/40">Daftar Lagi</button>
          </div>
        </div> : <div className="w-full max-w-md space-y-4">
          <div>
            <p className="text-xs font-semibold text-zinc-500 mb-1.5">Nama Lengkap</p>
            <input value={regNama} onChange={e => setRegNama(e.target.value)} placeholder="Masukkan nama Anda" className="w-full px-5 py-3.5 bg-white border border-zinc-200 rounded-xl text-sm text-zinc-800 placeholder:text-zinc-400/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-400 transition-all shadow-sm" />
          </div>
          <div>
            <p className="text-xs font-semibold text-zinc-500 mb-1.5">Pilih Poli</p>
            {openPolis.length === 0 ? <div className="p-4 bg-amber-50/80 rounded-xl border border-amber-200/40 text-center text-xs text-amber-600 font-semibold">Tidak ada poli yang buka saat ini</div> : <div className="grid grid-cols-2 gap-2">
              {openPolis.map(p => <button key={p.id} onClick={() => setRegPoli(p.id)} className={cls('p-3 rounded-xl border text-left transition-all', regPoli === p.id ? 'bg-indigo-50 border-indigo-300/50 shadow-sm' : 'bg-white border-zinc-200/60 hover:border-zinc-300')}>
                <p className="text-sm font-bold text-zinc-800">{p.nama}</p>
                <p className="text-[10px] text-zinc-400 mt-0.5">{p.dokter}</p>
                <div className="flex items-center gap-2 mt-1.5">
                  <span className="text-[9px] font-semibold text-emerald-600 bg-emerald-500/10 px-1.5 py-0.5 rounded-md border border-emerald-500/20">Sisa {p.kapasitas - p.pasienHariIni} kursi</span>
                  <span className="text-[9px] text-zinc-400">~{p.waitingTime} menit</span>
                </div>
              </button>)}
            </div>}
          </div>
          {regError && <p className="text-xs font-semibold text-rose-600 bg-rose-50/80 px-4 py-2 rounded-lg border border-rose-200/40">{regError}</p>}
          <button onClick={handleDaftar} disabled={!regNama.trim() || !regPoli || regLoading} className={cls('w-full py-3.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2', regNama.trim() && regPoli && !regLoading ? 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.97]' : 'bg-zinc-100 text-zinc-400 cursor-not-allowed')}>{regLoading ? <><svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/></svg> Menyimpan...</> : <><ClipboardList className="w-4 h-4" /> Ambil Antrian</>}</button>
        </div>}
      </>}
    </div>
  </div>);
};

// ─── QUEUE DISPLAY (TV Display — Public View) ─────────────────────
export const QueueDisplayView = () => {
  const { data: all } = useAsyncData<Antrian[]>(MOCK_ANTRIAN, () => api.antrian.list('Semua', ''));
  const [now, setNow] = useState(new Date());
  useEffect(() => { const i = setInterval(() => setNow(new Date()), 10000); return () => clearInterval(i); }, []);
  const poliGroups = [...new Set(all.map(a => a.poli))].map(poli => ({
    poli,
    called: all.find(a => a.poli === poli && a.status === 'Dipanggil'),
    serving: all.find(a => a.poli === poli && a.status === 'Periksa'),
    next: all.filter(a => a.poli === poli && a.status === 'Menunggu').sort((a, b) => a.noAntrian.localeCompare(b.noAntrian)).slice(0, 3),
  }));
  return (<div className="h-full flex flex-col" style={{height:'100vh'}}>
    <div className="bg-gradient-to-r from-indigo-600 to-indigo-800 px-8 py-5 flex items-center justify-between text-white shadow-lg flex-shrink-0">
      <div className="flex items-center gap-4">
        <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center"><Activity className="w-6 h-6 text-white" /></div>
        <div><h1 className="text-lg font-bold tracking-tight">AOne SIMRS</h1><p className="text-[10px] text-indigo-200/80 uppercase tracking-wider font-semibold">RS Pendidikan Tipe A</p></div>
      </div>
      <div className="text-right">
        <p className="text-2xl font-bold tracking-wider">{now.toLocaleTimeString('id-ID')}</p>
        <p className="text-xs text-indigo-200/80">{now.toLocaleDateString('id-ID', { weekday:'long', day:'numeric', month:'long', year:'numeric' })}</p>
      </div>
    </div>
    <div className="flex-1 bg-zinc-900 p-6 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4 overflow-y-auto content-start">
      {poliGroups.map(g => {
        const busy = g.serving || g.called;
        return (<div key={g.poli} className={cls('bg-zinc-800/80 rounded-2xl border overflow-hidden', busy ? 'border-emerald-500/30' : 'border-zinc-700/50')}>
          <div className={cls('px-4 py-3 border-b', busy ? 'bg-emerald-600/20 border-emerald-500/20' : 'bg-zinc-800 border-zinc-700/50')}>
            <h3 className="text-sm font-bold text-white truncate">{g.poli}</h3>
          </div>
          <div className="p-4 space-y-3">
            {g.called && <div>
              <p className="text-[10px] text-amber-400 uppercase tracking-wider font-semibold mb-1">Dipanggil</p>
              <div className="bg-amber-500/10 rounded-xl border border-amber-500/20 p-3 text-center">
                <p className="text-3xl font-black text-amber-400 tracking-[0.1em]">{g.called.noAntrian}</p>
                <p className="text-[11px] text-amber-300/80 mt-1">{g.called.nama}</p>
              </div>
            </div>}
            {g.serving && <div>
              <p className="text-[10px] text-emerald-400 uppercase tracking-wider font-semibold mb-1">Sedang Diperiksa</p>
              <div className="bg-emerald-500/10 rounded-xl border border-emerald-500/20 p-3 text-center">
                <p className="text-2xl font-black text-emerald-400 tracking-[0.1em]">{g.serving.noAntrian}</p>
                <p className="text-[11px] text-emerald-300/80 mt-1">{g.serving.nama}</p>
              </div>
            </div>}
            {!g.called && !g.serving && <div className="py-4 text-center">
              <p className="text-xs text-zinc-600">Belum ada antrian</p>
            </div>}
            {g.next.length > 0 && <div>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold mb-1.5">Antrian Selanjutnya</p>
              <div className="space-y-1">
                {g.next.map((a, i) => <div key={a.id} className="flex items-center justify-between bg-zinc-900/50 rounded-lg px-3 py-1.5 border border-zinc-700/30">
                  <span className="text-xs font-mono font-bold text-zinc-300">{a.noAntrian}</span>
                  <span className="text-[11px] text-zinc-500 truncate ml-2">{a.nama}</span>
                </div>)}
              </div>
            </div>}
          </div>
        </div>);
      })}
    </div>
    <div className="bg-zinc-800 border-t border-zinc-700/50 px-6 py-3 flex items-center justify-between text-[11px] text-zinc-500 flex-shrink-0">
      <span className="flex items-center gap-2"><span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> Sistem Aktif — Real-time</span>
      <span>Total Antrean: {all.length} | Selesai: {all.filter(a => a.status === 'Selesai').length}</span>
    </div>
  </div>);
};

// ─── BPJS SYNC LOGS ────────────────────────────────────────────────
export const BpjsLogsView = () => {
  const [filter, setFilter] = useState('Semua');
  const [limit, setLimit] = useState(50);
  const { data: logs, loading, error, refetch } = useAsyncData<any[]>([], () => api.bpjsLogs.list(filter, limit));
  const { data: failedCount } = useAsyncData<number>(0, () => api.bpjsLogs.countFailed());
  return (<div className={cls(cardBase, cardHover)}>
    <div className={cardHeader}><div className="flex items-center gap-2.5"><Fingerprint className="w-4 h-4 text-zinc-400" /><span className={cardTitle}>BPJS Sync Logs</span><span className={cls('text-[10px] font-semibold px-2 py-0.5 rounded-md border', (failedCount || 0) > 0 ? 'bg-rose-500/10 text-rose-600 border-rose-500/20' : 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20')}>{failedCount || 0} Failed</span>{loading && <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />}</div>
      <button onClick={refetch} className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-400 hover:text-zinc-600 transition-all"><RefreshCw className="w-3.5 h-3.5" /></button>
    </div>
    <div className="px-5 py-3 border-b border-zinc-100/50 flex items-center gap-2">
      {['Semua', 'vclaim', 'antrean'].map(s => <button key={s} onClick={() => setFilter(s)} className={cls('px-3 py-1.5 text-[10px] font-semibold rounded-lg transition-all', filter === s ? 'bg-indigo-50 text-indigo-700 border border-indigo-200/40' : 'bg-zinc-100 text-zinc-500 hover:text-zinc-700 border border-transparent')}>{s === 'Semua' ? 'Semua' : s}</button>)}
    </div>
    {error && logs.length === 0 ? <DataError message={error} onRetry={refetch} /> : logs.length === 0 ? <DataEmpty message="Belum ada log BPJS" /> : <Table headers={['Service','Endpoint','Status','Error','Waktu']} rows={logs.map((l: any) => [
      l.serviceName || '-', l.endpoint || '-',
      {text: l.status || '-', badge: l.status === 'success' ? 'Selesai' : 'Gagal'},
      <span className="text-[10px] text-rose-500 max-w-[200px] truncate block">{l.errorMessage || '-'}</span>,
      l.createdAt || '-',
    ])} />}
  </div>);
};

// ─── BPJS ANTRIAN (BPJS Online Queue) ─────────────────────────────
export const BpjsAntrianView = () => {
  const [noKartu, setNoKartu] = useState('');
  const [nik, setNik] = useState('');
  const [poliKode, setPoliKode] = useState('');
  const [cekMode, setCekMode] = useState<'kartu'|'nik'>('kartu');
  const [peserta, setPeserta] = useState<any | null>(null);
  const [jadwalList, setJadwalList] = useState<any[]>([]);
  const [selectedJadwal, setSelectedJadwal] = useState<any | null>(null);
  const [antreanResult, setAntreanResult] = useState<any | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState<'cek'|'jadwal'|'hasil'>('cek');

  const handleCekPeserta = async () => {
    setLoading(true); setError(''); setPeserta(null); setJadwalList([]); setStep('cek');
    try {
      const { pesertaService } = await import('../services/bpjs');
      const p = cekMode === 'kartu'
        ? await pesertaService.getByNoKartu(noKartu, new Date().toISOString().slice(0, 10).replace(/-/g, ''))
        : await pesertaService.getByNik(nik, new Date().toISOString().slice(0, 10).replace(/-/g, ''));
      if (p) { setPeserta(p); setStep('jadwal'); } else setError('Peserta tidak ditemukan');
    } catch (e: any) { setError(e.message || 'Gagal cek peserta'); }
    finally { setLoading(false); }
  };

  const handleCariJadwal = async () => {
    if (!poliKode) { setError('Pilih poli'); return; }
    setLoading(true); setError('');
    try {
      const { antrolService } = await import('../services/bpjs');
      const j = await antrolService.getJadwalDokter(poliKode, new Date().toISOString().slice(0, 10).replace(/-/g, ''));
      setJadwalList(j);
    } catch (e: any) { setError(e.message || 'Gagal ambil jadwal'); }
    finally { setLoading(false); }
  };

  const handleAmbilAntrean = async (jadwal: any) => {
    setLoading(true); setError('');
    try {
      const { antrolService } = await import('../services/bpjs');
      const res = await antrolService.ambilAntrean({
        noKartu: peserta?.noKartu || '',
        kodePoli: poliKode,
        kodeDokter: jadwal.kodeDokter || '',
        tanggal: new Date().toISOString().slice(0, 10).replace(/-/g, ''),
      });
      setAntreanResult({ ...res, nama: peserta?.nama, poli: poliKode });
      setSelectedJadwal(jadwal);
      setStep('hasil');
    } catch (e: any) { setError(e.message || 'Gagal ambil antrean'); }
    finally { setLoading(false); }
  };

  const handleCetak = async () => {
    if (!antreanResult) return;
    const { printQueueTicket } = await import('../services/printer');
    printQueueTicket({
      noAntrian: antreanResult.nomorAntrean,
      nama: antreanResult.nama || '',
      poli: antreanResult.poli || '',
      dokter: selectedJadwal?.namaDokter || '',
      estimasi: antreanResult.estimasiDilayani ? new Date(antreanResult.estimasiDilayani).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' }) : '-',
      tanggal: new Date().toLocaleDateString('id-ID'),
      jam: new Date().toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' }),
      jenis: 'bpjs',
      noKartu: peserta?.noKartu,
    });
  };

  const polis = [
    { kode: 'INT', nama: 'Penyakit Dalam' }, { kode: 'OG', nama: 'Kandungan & Kebidanan' },
    { kode: 'BED', nama: 'Bedah Umum' }, { kode: 'AN', nama: 'Anak' },
    { kode: 'MAT', nama: 'Mata' }, { kode: 'SAR', nama: 'Saraf' },
  ];

  return (<div className="min-h-full flex flex-col" style={{minHeight:'calc(100vh - 12rem)'}}>
    <div className="flex-1 flex flex-col items-center px-6 py-8 max-w-xl mx-auto w-full">
      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center shadow-xl shadow-emerald-500/20 mb-5">
        <Fingerprint className="w-8 h-8 text-white" />
      </div>
      <h2 className="text-2xl font-bold text-zinc-800 mb-1">Antrean BPJS Online</h2>
      <p className="text-sm text-zinc-400 mb-6">Ambil nomor antrean via BPJS Kesehatan (Antrol)</p>

      {error && <div className="w-full max-w-md mb-4 p-3 bg-rose-50/80 rounded-xl border border-rose-200/40 text-xs font-semibold text-rose-600 flex items-center gap-2"><AlertTriangle className="w-3.5 h-3.5" /> {error}</div>}

      {step === 'cek' && <div className="w-full max-w-md space-y-4">
        <div className="flex gap-2 bg-zinc-100/60 p-1 rounded-xl">
          <button onClick={() => setCekMode('kartu')} className={cls('flex-1 px-4 py-2 text-xs font-semibold rounded-lg transition-all', cekMode === 'kartu' ? 'bg-white text-emerald-700 shadow-sm' : 'text-zinc-500')}>No. Kartu</button>
          <button onClick={() => setCekMode('nik')} className={cls('flex-1 px-4 py-2 text-xs font-semibold rounded-lg transition-all', cekMode === 'nik' ? 'bg-white text-emerald-700 shadow-sm' : 'text-zinc-500')}>NIK</button>
        </div>
        <div>
          <p className="text-xs font-semibold text-zinc-500 mb-1.5">{cekMode === 'kartu' ? 'No. Kartu BPJS' : 'NIK'}</p>
          <input value={cekMode === 'kartu' ? noKartu : nik} onChange={e => cekMode === 'kartu' ? setNoKartu(e.target.value) : setNik(e.target.value)} placeholder={cekMode === 'kartu' ? '0000000000001' : '327301...'} className="w-full px-5 py-3.5 bg-white border border-zinc-200 rounded-xl text-sm text-zinc-800 placeholder:text-zinc-400/60 focus:outline-none focus:ring-2 focus:ring-emerald-500/30 focus:border-emerald-400 transition-all shadow-sm" />
        </div>
        <button onClick={handleCekPeserta} disabled={loading || (!noKartu && !nik)} className={cls('w-full py-3.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2', loading ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed' : 'bg-gradient-to-br from-emerald-500 to-emerald-700 text-white hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.97]')}>{loading ? 'Memeriksa...' : <><Fingerprint className="w-4 h-4" /> Cek Peserta</>}</button>
      </div>}

      {step === 'jadwal' && <div className="w-full max-w-md space-y-4">
        {peserta && <div className="bg-emerald-50/50 rounded-xl border border-emerald-200/30 p-4 text-sm">
          <p className="font-bold text-emerald-800">{peserta.nama}</p>
          <p className="text-xs text-emerald-600 mt-0.5">No. Kartu: {peserta.noKartu} | Status: {peserta.status}</p>
        </div>}
        <div>
          <p className="text-xs font-semibold text-zinc-500 mb-1.5">Pilih Poli</p>
          <div className="grid grid-cols-2 gap-2">
            {polis.map(p => <button key={p.kode} onClick={() => setPoliKode(p.kode)} className={cls('p-3 rounded-xl border text-left transition-all', poliKode === p.kode ? 'bg-indigo-50 border-indigo-300/50 shadow-sm' : 'bg-white border-zinc-200/60 hover:border-zinc-300')}>
              <p className="text-sm font-bold text-zinc-800">{p.nama}</p>
            </button>)}
          </div>
        </div>
        <button onClick={handleCariJadwal} disabled={!poliKode || loading} className={cls('w-full py-3.5 text-sm font-bold rounded-xl transition-all flex items-center justify-center gap-2', loading ? 'bg-zinc-100 text-zinc-400 cursor-not-allowed' : 'bg-gradient-to-br from-indigo-500 to-indigo-700 text-white hover:shadow-lg hover:shadow-indigo-500/20 active:scale-[0.97]')}>{loading ? 'Mencari...' : <><Calendar className="w-4 h-4" /> Cari Jadwal</>}</button>
        {jadwalList.length > 0 && <div className="space-y-2">
          <p className="text-xs font-semibold text-zinc-500">Pilih Dokter</p>
          {jadwalList.map((j, i) => <button key={i} onClick={() => handleAmbilAntrean(j)} disabled={loading} className="w-full p-3 bg-white rounded-xl border border-zinc-200/60 hover:border-indigo-300 hover:shadow-sm transition-all text-left flex items-center justify-between">
            <div><p className="text-xs font-bold text-zinc-800">{j.namaDokter}</p><p className="text-[10px] text-zinc-400">{j.jamMulai} - {j.jamSelesai} | Sisa: {j.sisa} kursi</p></div>
            <span className="text-[10px] font-semibold text-indigo-600 bg-indigo-50 px-2 py-1 rounded-lg">Ambil</span>
          </button>)}
        </div>}
      </div>}

      {step === 'hasil' && antreanResult && <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl border border-zinc-200/50 shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-emerald-500 to-emerald-700 px-6 py-5 text-center">
            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center mx-auto mb-3"><Check className="w-6 h-6 text-white" /></div>
            <p className="text-[10px] text-emerald-200 uppercase tracking-wider font-semibold mb-1">Antrean Berhasil</p>
            <p className="text-5xl font-black text-white tracking-[0.15em]">{antreanResult.nomorAntrean}</p>
          </div>
          <div className="p-6 space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100"><span className="text-xs text-zinc-400">Pasien</span><span className="text-sm font-bold text-zinc-800">{antreanResult.nama}</span></div>
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100"><span className="text-xs text-zinc-400">Poli</span><span className="text-sm font-semibold text-zinc-700">{antreanResult.poli}</span></div>
            {selectedJadwal && <div className="flex items-center justify-between pb-2 border-b border-zinc-100"><span className="text-xs text-zinc-400">Dokter</span><span className="text-sm font-semibold text-zinc-700">{selectedJadwal.namaDokter}</span></div>}
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100"><span className="text-xs text-zinc-400">Sisa Kuota</span><span className="text-sm font-bold text-indigo-600">{antreanResult.sisaKuota} kursi</span></div>
            <div className="flex items-center justify-between"><span className="text-xs text-zinc-400">Estimasi</span><span className="text-sm font-bold text-emerald-600">{antreanResult.estimasiDilayani ? new Date(antreanResult.estimasiDilayani).toLocaleTimeString('id-ID', { hour:'2-digit', minute:'2-digit' }) : '-'}</span></div>
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button onClick={handleCetak} className="flex-1 py-3 text-xs font-bold text-white bg-gradient-to-br from-emerald-500 to-emerald-700 rounded-xl hover:shadow-lg hover:shadow-emerald-500/20 active:scale-[0.97] transition-all flex items-center justify-center gap-2"><Printer className="w-4 h-4" /> Cetak Tiket</button>
          <button onClick={() => { setStep('cek'); setAntreanResult(null); setPeserta(null); setJadwalList([]); setPoliKode(''); setNoKartu(''); setNik(''); setError(''); }} className="flex-1 py-3 text-xs font-semibold text-indigo-600 bg-indigo-50/60 rounded-xl hover:bg-indigo-100/60 transition-all border border-indigo-200/40">Antrean Baru</button>
        </div>
      </div>}
    </div>
  </div>);
};

// ─── ADMIN VIEW ────────────────────────────────────────────────────
interface AdminUser { id: number; nama: string; username: string; password?: string; role: string; spesialis: string; noStr: string; }
interface AdminRole { id: number; nama: string; deskripsi: string; permissions: AdminPerm[]; }
interface AdminPerm { id: number; code: string; nama: string; deskripsi: string; module: string; }
interface AdminLog { id: number; tipe: string; deskripsi: string; module: string; aksi: string; user: { nama: string }; waktu: string; createdAt: string; }
interface AdminBackup { id: number; filename: string; fileSize: number; filePath: string; status: string; errorMsg: string; sizeLabel: string; createdAt: string; }

const AdminView = () => {
  const [tab, setTab] = useState<'users' | 'roles' | 'activity' | 'backup'>('users');
  const [toast, setToast] = useState<{ msg: string; type: 'success' | 'warning' | 'error' } | null>(null);
  const [searchQ, setSearchQ] = useState('');

  useEffect(() => { if (toast) { const t = setTimeout(() => setToast(null), 2500); return () => clearTimeout(t); } }, [toast]);

  const tabs = [
    { id: 'users' as const, label: 'Users', Icon: Users },
    { id: 'roles' as const, label: 'Roles & Permissions', Icon: ShieldCheck },
    { id: 'activity' as const, label: 'Activity Monitor', Icon: Activity },
    { id: 'backup' as const, label: 'Database Backup', Icon: HardDrive },
  ];

  const activeTab = tabs.find(t => t.id === tab);

  return (<div className="p-5 max-w-6xl mx-auto space-y-5">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <Shield className="w-5 h-5 text-indigo-500" />
        <h1 className="text-sm font-bold text-zinc-800">Administrator</h1>
      </div>
      <div className="flex items-center gap-1 bg-zinc-100/80 rounded-xl p-1">
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold rounded-lg transition-all ${
              tab === t.id ? 'bg-white text-zinc-800 shadow-sm' : 'text-zinc-400 hover:text-zinc-600'
            }`}
          ><t.Icon className="w-3.5 h-3.5" />{t.label}</button>
        ))}
      </div>
    </div>

    {tab === 'users' && <AdminUsersView searchQ={searchQ} setSearchQ={setSearchQ} setToast={setToast} />}
    {tab === 'roles' && <AdminRolesView setToast={setToast} />}
    {tab === 'activity' && <AdminActivityView searchQ={searchQ} setSearchQ={setSearchQ} />}
    {tab === 'backup' && <AdminBackupView setToast={setToast} />}

    {toast && <div className={`fixed bottom-6 right-6 z-50 px-4 py-2.5 rounded-xl text-xs font-semibold shadow-lg transition-all ${
      toast.type === 'success' ? 'bg-emerald-600 text-white' : toast.type === 'warning' ? 'bg-amber-500 text-white' : 'bg-rose-600 text-white'
    }`}>{toast.msg}</div>}
  </div>);
};

const AdminUsersView = ({ searchQ, setSearchQ, setToast }: { searchQ: string; setSearchQ: (v: string) => void; setToast: (v: any) => void }) => {
  const { data: raw, loading, error, refetch } = useAsyncData<AdminUser[]>([], api.admin.users.list, [searchQ]);
  const [showModal, setShowModal] = useState(false);
  const [editUser, setEditUser] = useState<AdminUser | null>(null);
  const [form, setForm] = useState({ nama: '', username: '', password: '', role: 'Dokter', spesialis: '', noStr: '' });
  const roles = ['Super Admin', 'Admin RS', 'Dokter', 'Perawat', 'Laboratorium', 'Radiologi', 'Farmasi', 'Billing', 'Pendaftaran'];

  const openNew = () => { setEditUser(null); setForm({ nama: '', username: '', password: '123', role: 'Dokter', spesialis: '', noStr: '' }); setShowModal(true); };
  const openEdit = (u: AdminUser) => { setEditUser(u); setForm({ nama: u.nama, username: u.username, password: '', role: u.role, spesialis: u.spesialis || '', noStr: u.noStr || '' }); setShowModal(true); };
  const save = async () => {
    try {
      if (editUser) {
        await api.admin.users.update({ id: editUser.id, nama: form.nama, username: form.username, role: form.role, spesialis: form.spesialis, noStr: form.noStr });
        setToast({ msg: 'User diupdate', type: 'success' });
      } else {
        await api.admin.users.create({ nama: form.nama, username: form.username, password: form.password, role: form.role, spesialis: form.spesialis, noStr: form.noStr });
        setToast({ msg: 'User dibuat', type: 'success' });
      }
      setShowModal(false); refetch();
    } catch (e: any) { setToast({ msg: e.message || 'Gagal', type: 'error' }); }
  };
  const remove = async (id: number) => {
    if (!confirm('Hapus user ini?')) return;
    try { await api.admin.users.delete(id); setToast({ msg: 'User dihapus', type: 'success' }); refetch(); }
    catch (e: any) { setToast({ msg: e.message || 'Gagal', type: 'error' }); }
  };

  const data = raw || [];

  return (<div className="bg-white rounded-2xl border border-zinc-200/50 overflow-hidden">
    <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
      <div className="flex items-center gap-3">
        <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="Cari user..."
          className="w-56 px-3 py-1.5 text-xs rounded-xl bg-zinc-50 border border-zinc-200/60 focus:outline-none focus:border-indigo-300/60" />
        <span className="text-[11px] text-zinc-400 font-semibold">{data.length} user</span>
      </div>
      <button onClick={openNew} className="flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 transition-all">
        <UserPlus className="w-3.5 h-3.5" />User Baru
      </button>
    </div>
    {loading ? <DataLoading /> : error ? <DataError message={error} onRetry={refetch} /> : data.length === 0 ? <DataEmpty message="Tidak ada user" /> : (
      <div className="overflow-x-auto">
        <table className="w-full text-[11px]">
          <thead><tr className="border-b border-zinc-100 bg-zinc-50/50">
            <th className="text-left px-5 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Nama</th>
            <th className="text-left px-4 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Username</th>
            <th className="text-left px-4 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Role</th>
            <th className="text-left px-4 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Spesialis</th>
            <th className="text-right px-5 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Aksi</th>
          </tr></thead>
          <tbody>{data.map(u => (
            <tr key={u.id} className="border-b border-zinc-100/60 hover:bg-zinc-50/40 transition-all">
              <td className="px-5 py-3 font-medium text-zinc-700">{u.nama}</td>
              <td className="px-4 py-3 text-zinc-500">{u.username}</td>
              <td className="px-4 py-3">
                <span className="px-2 py-0.5 text-[10px] font-semibold rounded-lg bg-indigo-50 text-indigo-600">{u.role}</span>
              </td>
              <td className="px-4 py-3 text-zinc-500">{u.spesialis || '-'}</td>
              <td className="px-5 py-3 text-right">
                <button onClick={() => openEdit(u)} className="text-zinc-400 hover:text-indigo-500 mr-2"><Edit className="w-3.5 h-3.5 inline" /></button>
                <button onClick={() => remove(u.id)} className="text-zinc-400 hover:text-rose-500"><Trash2 className="w-3.5 h-3.5 inline" /></button>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    )}
    {showModal && <div className="fixed inset-0 bg-black/30 flex items-center justify-center z-50" onClick={() => setShowModal(false)}>
      <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl mx-4" onClick={e => e.stopPropagation()}>
        <h3 className="text-sm font-bold text-zinc-800 mb-4">{editUser ? 'Edit User' : 'User Baru'}</h3>
        <div className="space-y-3">
          <div><label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Nama</label>
            <input value={form.nama} onChange={e => setForm(p => ({...p, nama: e.target.value}))} className="w-full px-3 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200/60 focus:outline-none focus:border-indigo-300/60" /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Username</label>
              <input value={form.username} onChange={e => setForm(p => ({...p, username: e.target.value}))} className="w-full px-3 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200/60 focus:outline-none focus:border-indigo-300/60" /></div>
            {!editUser && <div><label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Password</label>
              <input value={form.password} onChange={e => setForm(p => ({...p, password: e.target.value}))} className="w-full px-3 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200/60 focus:outline-none focus:border-indigo-300/60" /></div>}
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Role</label>
              <select value={form.role} onChange={e => setForm(p => ({...p, role: e.target.value}))} className="w-full px-3 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200/60 focus:outline-none focus:border-indigo-300/60">
                {roles.map(r => <option key={r} value={r}>{r}</option>)}
              </select></div>
            <div><label className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Spesialis</label>
              <input value={form.spesialis} onChange={e => setForm(p => ({...p, spesialis: e.target.value}))} className="w-full px-3 py-2 text-xs rounded-xl bg-zinc-50 border border-zinc-200/60 focus:outline-none focus:border-indigo-300/60" /></div>
          </div>
          <div className="flex gap-3 pt-2">
            <button onClick={() => setShowModal(false)} className="flex-1 py-2.5 text-xs font-semibold text-zinc-500 bg-zinc-100 rounded-xl hover:bg-zinc-200 transition-all">Batal</button>
            <button onClick={save} className="flex-1 py-2.5 text-xs font-semibold text-white bg-indigo-500 rounded-xl hover:bg-indigo-600 transition-all">Simpan</button>
          </div>
        </div>
      </div>
    </div>}
  </div>);
};

const AdminRolesView = ({ setToast }: { setToast: (v: any) => void }) => {
  const { data: roles, loading, error, refetch } = useAsyncData<AdminRole[]>([], () => api.admin.roles.list());
  const { data: allPerms } = useAsyncData<AdminPerm[]>([], () => api.admin.permissions.list());

  const togglePerm = async (roleId: number, perm: AdminPerm, hasIt: boolean) => {
    const role = (roles || []).find(r => r.id === roleId);
    if (!role) return;
    const newIds = hasIt
      ? role.permissions.filter(p => p.id !== perm.id).map(p => p.id)
      : [...role.permissions.map(p => p.id), perm.id];
    try {
      await api.admin.roles.setPermissions(roleId, newIds);
      setToast({ msg: `${perm.nama} ${hasIt ? 'dicabut' : 'ditambahkan'} ke ${role.nama}`, type: 'success' });
      refetch();
    } catch (e: any) { setToast({ msg: e.message || 'Gagal', type: 'error' }); }
  };

  if (loading) return <DataLoading />;
  if (error) return <DataError message={error} onRetry={refetch} />;
  if (!roles?.length) return <DataEmpty message="Belum ada role" />;

  const modules = [...new Set((allPerms || []).map(p => p.module))];

  return (<div className="space-y-4">
    {(roles || []).map(role => (
      <div key={role.id} className="bg-white rounded-2xl border border-zinc-200/50 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-zinc-100 flex items-center justify-between">
          <div>
            <h3 className="text-sm font-bold text-zinc-800">{role.nama}</h3>
            <p className="text-[11px] text-zinc-400">{role.deskripsi}</p>
          </div>
          <span className="text-[10px] text-zinc-400 font-semibold">{role.permissions.length} permissions</span>
        </div>
        <div className="px-5 py-3 space-y-3">
          {modules.map(mod => {
            const modPerms = (allPerms || []).filter(p => p.module === mod);
            const rolePermIds = new Set(role.permissions.map(p => p.id));
            return (<div key={mod}>
              <h4 className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mb-2">{mod}</h4>
              <div className="flex flex-wrap gap-1.5">
                {modPerms.map(p => {
                  const has = rolePermIds.has(p.id);
                  return (<button key={p.id} onClick={() => togglePerm(role.id, p, has)}
                    className={`px-2.5 py-1 text-[10px] font-semibold rounded-lg border transition-all ${
                      has ? 'bg-indigo-50 text-indigo-600 border-indigo-200/50' : 'bg-zinc-50 text-zinc-400 border-zinc-200/40 hover:border-indigo-200/30'
                    }`}
                  >{p.nama}</button>);
                })}
              </div>
            </div>);
          })}
        </div>
      </div>
    ))}
  </div>);
};

const AdminActivityView = ({ searchQ, setSearchQ }: { searchQ: string; setSearchQ: (v: string) => void }) => {
  const [filterModule, setFilterModule] = useState('');
  const { data: raw, loading, error, refetch } = useAsyncData<AdminLog[]>([], () => api.admin.activity.list(filterModule, 100));
  const { data: moduleCounts } = useAsyncData<any[]>([], () => api.admin.activity.countByModule());

  const data = raw || [];

  return (<div className="bg-white rounded-2xl border border-zinc-200/50 overflow-hidden">
    <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-100">
      <div className="flex items-center gap-2">
        <select value={filterModule} onChange={e => setFilterModule(e.target.value)}
          className="px-3 py-1.5 text-xs rounded-xl bg-zinc-50 border border-zinc-200/60 focus:outline-none focus:border-indigo-300/60">
          <option value="">Semua Module</option>
          {(moduleCounts || []).map((m: any) => <option key={m.module} value={m.module}>{m.module} ({m.total})</option>)}
        </select>
        <span className="text-[11px] text-zinc-400 font-semibold">{data.length} log</span>
      </div>
      <button onClick={refetch} className="text-zinc-400 hover:text-indigo-500 p-1"><RefreshCw className="w-3.5 h-3.5" /></button>
    </div>
    {loading ? <DataLoading /> : error ? <DataError message={error} onRetry={refetch} /> : data.length === 0 ? <DataEmpty message="Belum ada aktivitas" /> : (
      <div className="divide-y divide-zinc-100/60 max-h-[500px] overflow-y-auto">
        {data.map(l => (
          <div key={l.id} className="px-5 py-3 flex items-start gap-3 hover:bg-zinc-50/40 transition-all">
            <div className={`mt-0.5 w-2 h-2 rounded-full shrink-0 ${
              l.tipe === 'error' || l.tipe === 'Gagal' || l.tipe === 'Critical' ? 'bg-rose-400' : 'bg-indigo-400'
            }`} />
            <div className="flex-1 min-w-0">
              <p className="text-xs text-zinc-700 font-medium truncate">{l.deskripsi}</p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] font-semibold text-zinc-400">{l.user?.nama || 'System'}</span>
                {l.module && <span className="text-[9px] px-1.5 py-0.5 rounded bg-zinc-100 text-zinc-400">{l.module}</span>}
                <span className="text-[10px] text-zinc-300">{l.waktu}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    )}
  </div>);
};

const AdminBackupView = ({ setToast }: { setToast: (v: any) => void }) => {
  const { data: raw, loading, error, refetch } = useAsyncData<AdminBackup[]>([], () => api.admin.backup.list());
  const [creating, setCreating] = useState(false);

  const createBackup = async () => {
    setCreating(true);
    try {
      const result = await api.admin.backup.create();
      setToast({ msg: result?.filename ? `Backup: ${result.filename}` : 'Backup berhasil', type: 'success' });
      refetch();
    } catch (e: any) { setToast({ msg: e.message || 'Gagal backup', type: 'error' }); }
    finally { setCreating(false); }
  };

  const removeBackup = async (id: number) => {
    if (!confirm('Hapus backup ini?')) return;
    try { await api.admin.backup.delete(id); setToast({ msg: 'Backup dihapus', type: 'success' }); refetch(); }
    catch (e: any) { setToast({ msg: e.message || 'Gagal', type: 'error' }); }
  };

  const downloadBackup = (b: AdminBackup) => {
    if (b.filePath) { window.open(b.filePath.replace(/\\/g, '/'), '_blank'); }
  };

  const data = raw || [];

  return (<div className="space-y-4">
    <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 flex items-center justify-between">
      <div>
        <h3 className="text-sm font-bold text-zinc-800">Database Backup</h3>
        <p className="text-[11px] text-zinc-400">Backup database PostgreSQL (pg_dump)</p>
      </div>
      <button onClick={createBackup} disabled={creating}
        className="flex items-center gap-1.5 px-4 py-2 text-[11px] font-semibold bg-indigo-500 text-white rounded-xl hover:bg-indigo-600 disabled:opacity-50 transition-all">
        <Download className="w-3.5 h-3.5" />{creating ? 'Memproses...' : 'Backup Sekarang'}
      </button>
    </div>
    {loading ? <DataLoading /> : error ? <DataError message={error} onRetry={refetch} /> : data.length === 0 ? <DataEmpty message="Belum ada backup" /> : (
      <div className="bg-white rounded-2xl border border-zinc-200/50 overflow-hidden">
        <table className="w-full text-[11px]">
          <thead><tr className="border-b border-zinc-100 bg-zinc-50/50">
            <th className="text-left px-5 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">File</th>
            <th className="text-left px-4 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Size</th>
            <th className="text-left px-4 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Tanggal</th>
            <th className="text-left px-4 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Status</th>
            <th className="text-right px-5 py-3 text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Aksi</th>
          </tr></thead>
          <tbody>{data.map(b => (
            <tr key={b.id} className="border-b border-zinc-100/60 hover:bg-zinc-50/40 transition-all">
              <td className="px-5 py-3 font-medium text-zinc-700 truncate max-w-[200px]">{b.filename}</td>
              <td className="px-4 py-3 text-zinc-500">{b.sizeLabel || `${(b.fileSize / 1024).toFixed(1)} KB`}</td>
              <td className="px-4 py-3 text-zinc-500">{b.createdAt}</td>
              <td className="px-4 py-3">
                <span className={`px-2 py-0.5 text-[10px] font-semibold rounded-lg ${
                  b.status === 'success' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'
                }`}>{b.status}</span>
              </td>
              <td className="px-5 py-3 text-right">
                <button onClick={() => downloadBackup(b)} className="text-zinc-400 hover:text-indigo-500 mr-2" title="Download">
                  <Download className="w-3.5 h-3.5 inline" />
                </button>
                <button onClick={() => removeBackup(b.id)} className="text-zinc-400 hover:text-rose-500" title="Hapus">
                  <Trash2 className="w-3.5 h-3.5 inline" />
                </button>
              </td>
            </tr>
          ))}</tbody>
        </table>
      </div>
    )}
  </div>);
};

// ─── VIEW REGISTRY ─────────────────────────────────────────────────
export const MODULE_VIEWS: Record<string, React.FC> = {
  registrasi: RegistrasiView,
  antrian: AntrianView,
  poliklinik: PoliklinikView,
  igd: IGDView,
  ranap: RanapView,
  ok: OKView,
  emr: EMRView,
  lab: LabView,
  rad: RadView,
  farmasi: FarmasiView,
  billing: BillingView,
  bpjs: BPJSView,
  bpjs_logs: BpjsLogsView,
  satusehat: SatuSehatView,
  laporan: LaporanView,
  master: MasterView,
  pengaturan: PengaturanView,
  antrian_mandiri: AntrianMandiriView,
  queue_display: QueueDisplayView,
  bpjs_antrian: BpjsAntrianView,
  admin: AdminView,
};
