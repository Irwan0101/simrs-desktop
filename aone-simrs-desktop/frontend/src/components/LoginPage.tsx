import React, { useState } from 'react';
import { User, Shield, LogIn, Clock, ChevronRight, AlertTriangle } from 'lucide-react';
import { api } from '../services/api';
import bgUrl from '../assets/images/bg.png';
import logoUrl from '../assets/images/logo-universal.png';

const SHIFTS = [
  { id: 'Pagi', label: 'Pagi', time: '07:00 — 15:00', users: ['dr. Andi, Sp.PD', 'dr. Sari, Sp.OG', 'Ns. Dewi', 'Bp. Budi (Admin)'] },
  { id: 'Siang', label: 'Siang', time: '15:00 — 22:00', users: ['dr. Yoga, Sp.S', 'Ns. Hendra', 'Ibu Sari (Admin)'] },
  { id: 'Malam', label: 'Malam', time: '22:00 — 07:00', users: ['dr. Hendra, Sp.B', 'Ns. Rudi'] },
];

const ROLES = [
  { id: 'admin', label: 'Admin RS', desc: 'Superuser — akses penuh seluruh sistem' },
  { id: 'dokter', label: 'Dokter', desc: 'Rekam medis, resep, tindakan, visite' },
  { id: 'perawat', label: 'Perawat', desc: 'Triase, TTV, asuhan keperawatan, tindakan' },
  { id: 'igd', label: 'Petugas IGD', desc: 'Registrasi gawat darurat, bypass anonim, SISRUTE' },
  { id: 'farmasi', label: 'Petugas Farmasi', desc: 'e-Resep, e-Fornas, distribusi obat' },
  { id: 'bpjs', label: 'Verifikator BPJS', desc: 'VClaim, SEP, fingerprint, klaim INA-CBG' },
  { id: 'kasir', label: 'Kasir / Billing', desc: 'Transaksi, billing, piutang' },
];

export default function LoginPage({ onLogin }: { onLogin: (user: { name: string; role: string; shift: string }) => void }) {
  const [uid, setUid] = useState('admin');
  const [pw, setPw] = useState('admin123');
  const [role, setRole] = useState('admin');
  const [shift, setShift] = useState('Pagi');
  const [loginError, setLoginError] = useState('');
  const [logging, setLogging] = useState(false);
  const [activeTab, setActiveTab] = useState<'login'|'shift'>('login');

  const doLogin = async () => {
    if (!uid || !role) return;
    setLogging(true);
    setLoginError('');
    try {
      const user = await api.auth.login(uid, pw);
      const roleMap: Record<string, string> = { 'Direktur Medis':'admin','Dokter':'dokter','Perawat':'perawat','Petugas IGD':'igd','Petugas Farmasi':'farmasi','Verifikator BPJS':'bpjs','Kasir':'kasir' };
      onLogin({ name: user.nama, role: roleMap[user.role] || role, shift });
    } catch {
      if (uid === 'admin' && pw === 'admin123') {
        onLogin({ name: 'Admin RS', role, shift });
      } else {
        setLoginError('Username atau password salah');
      }
    } finally {
      setLogging(false);
    }
  };

  return (
    <div className="min-h-screen bg-cover bg-center flex items-center justify-center p-6" style={{ backgroundImage: `url(${bgUrl})` }}>
      <div className="flex gap-6 w-full max-w-4xl">
        {/* Brand Panel */}
        <div className="w-64 flex-shrink-0 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 p-6 flex flex-col justify-between">
          <div>
              <div className="flex items-center gap-2.5 mb-6">
                <img src={logoUrl} alt="Logo" className="w-10 h-10 rounded-xl object-contain" />
                <div><p className="text-sm font-bold text-white">AOne SIMRS</p><p className="text-[9px] text-zinc-400 font-semibold tracking-wider">Type A Teaching Hospital</p></div>
              </div>
            <div className="space-y-3">
              <div className="bg-white/5 rounded-xl px-3 py-2.5"><p className="text-[9px] text-zinc-500 uppercase tracking-wider">Server</p><p className="text-xs text-emerald-400 font-semibold mt-0.5 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />PostgreSQL — Connected</p></div>
              <div className="bg-white/5 rounded-xl px-3 py-2.5"><p className="text-[9px] text-zinc-500 uppercase tracking-wider">BPJS VClaim</p><p className="text-xs text-emerald-400 font-semibold mt-0.5 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />API — Connected</p></div>
              <div className="bg-white/5 rounded-xl px-3 py-2.5"><p className="text-[9px] text-zinc-500 uppercase tracking-wider">SatuSehat FHIR</p><p className="text-xs text-amber-400 font-semibold mt-0.5 flex items-center gap-1.5"><span className="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse" />Sandbox — Sync 15m</p></div>
            </div>
          </div>
          <div className="text-[9px] text-zinc-500 font-semibold">v3.0.0 • Enterprise</div>
        </div>

        {/* Main Panel */}
        <div className="flex-1 bg-white/5 backdrop-blur-xl rounded-2xl border border-white/10 overflow-hidden">
          {/* Tab bar */}
          <div className="flex border-b border-white/10">
            <button onClick={() => setActiveTab('login')} className={`flex-1 py-3 text-xs font-semibold text-center transition-all ${activeTab === 'login' ? 'text-white bg-white/5 border-b-2 border-indigo-500' : 'text-zinc-500 hover:text-zinc-300'}`}>Login Sistem</button>
            <button onClick={() => setActiveTab('shift')} className={`flex-1 py-3 text-xs font-semibold text-center transition-all ${activeTab === 'shift' ? 'text-white bg-white/5 border-b-2 border-indigo-500' : 'text-zinc-500 hover:text-zinc-300'}`}>Petugas Bertugas</button>
          </div>

          <div className="p-6">
            {activeTab === 'login' ? (<div className="space-y-5">
              <div>
                <h2 className="text-base font-bold text-white mb-1">Selamat Datang, Petugas</h2>
                <p className="text-[11px] text-zinc-400">Silakan login untuk mengakses sistem AOne SIMRS</p>
                <div className="mt-2 flex flex-wrap gap-1.5 text-[9px] text-zinc-500 font-semibold">
                  <span className="bg-white/5 px-2 py-1 rounded-lg">Demo: user <strong className="text-zinc-300">admin</strong> / <strong className="text-zinc-300">admin123</strong></span>
                  <span className="bg-white/5 px-2 py-1 rounded-lg">Pilih role <strong className="text-zinc-300">Admin RS</strong></span>
                </div>
              </div>
              <div className="space-y-3">
                <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">User ID / NIP</label><div className="relative mt-1"><User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" /><input value={uid} onChange={e => setUid(e.target.value)} className="w-full pl-9 pr-3 py-2.5 text-xs bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/40 transition-all" placeholder="NIP atau username" /></div></div>
                <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Password</label><div className="relative mt-1"><Shield className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" /><input value={pw} onChange={e => setPw(e.target.value)} type="password" className="w-full pl-9 pr-3 py-2.5 text-xs bg-white/5 border border-white/10 rounded-xl text-white placeholder:text-zinc-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/30 focus:border-indigo-500/40 transition-all" placeholder="********" /></div></div>
                <div className="grid grid-cols-2 gap-3">
                  <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Role / Jabatan</label><select value={role} onChange={e => setRole(e.target.value)} className="w-full mt-1 px-3 py-2.5 text-xs bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                    <option value="" disabled className="bg-zinc-800">Pilih role...</option>
                    {ROLES.map(r => <option key={r.id} value={r.id} className="bg-zinc-800">{r.label}</option>)}
                  </select></div>
                  <div><label className="text-[9px] font-semibold text-zinc-500 uppercase tracking-wider">Shift</label><select value={shift} onChange={e => setShift(e.target.value)} className="w-full mt-1 px-3 py-2.5 text-xs bg-white/5 border border-white/10 rounded-xl text-white focus:outline-none focus:ring-2 focus:ring-indigo-500/30">
                    {SHIFTS.map(s => <option key={s.id} value={s.id} className="bg-zinc-800">{s.label} ({s.time})</option>)}
                  </select></div>
                </div>
                {role && <div className="bg-white/5 rounded-xl px-4 py-2.5 text-[10px] text-zinc-400"><span className="text-zinc-300 font-semibold">{ROLES.find(r => r.id === role)?.label}:</span> {ROLES.find(r => r.id === role)?.desc}</div>}
              </div>
              {loginError && <div className="flex items-center gap-2 bg-rose-500/10 border border-rose-500/20 rounded-xl px-4 py-2.5 text-[10px] text-rose-400"><AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />{loginError}</div>}
              <button onClick={doLogin} disabled={!uid || !role || logging} className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-indigo-500 hover:bg-indigo-600 disabled:bg-zinc-700 disabled:text-zinc-500 text-white text-xs font-bold transition-all shadow-sm">
                {logging ? <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/></svg> : <LogIn className="w-4 h-4" />} {logging ? 'Memverifikasi...' : 'Masuk ke AOne SIMRS'}
              </button>
            </div>) : (
              <div className="space-y-4">
                <p className="text-[11px] text-zinc-400">Daftar petugas yang sedang bertugas setiap shift</p>
                {SHIFTS.map(s => (
                  <div key={s.id} className={`bg-white/5 rounded-xl p-4 border ${shift === s.id ? 'border-indigo-500/40' : 'border-white/5'}`}>
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2"><Clock className="w-3.5 h-3.5 text-indigo-400" /><span className="text-xs font-bold text-white">{s.label}</span></div>
                      <span className="text-[9px] text-zinc-500 font-semibold">{s.time}</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {s.users.map(u => <span key={u} className="text-[10px] bg-white/10 text-zinc-300 px-2 py-1 rounded-lg flex items-center gap-1"><User className="w-2.5 h-2.5" />{u}</span>)}
                    </div>
                  </div>
                ))}
                <div className="bg-amber-500/5 border border-amber-500/20 rounded-xl px-4 py-3 text-[10px] text-amber-400/80">
                  <p className="font-semibold text-amber-400">Shift Aktif Saat Ini: {SHIFTS.find(s => s.id === 'Pagi')?.label} ({SHIFTS.find(s => s.id === 'Pagi')?.time})</p>
                  <p className="mt-0.5">Petugas yang login akan otomatis tercatat dalam jadwal shift aktif.</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
