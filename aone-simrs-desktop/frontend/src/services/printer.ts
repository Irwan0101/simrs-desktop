interface TicketData {
  noAntrian: string;
  nama: string;
  poli: string;
  dokter: string;
  estimasi: string;
  tanggal: string;
  jam: string;
  jenis?: 'umum' | 'bpjs';
  noKartu?: string;
}

export function printQueueTicket(ticket: TicketData): void {
  const w = window.open('', '_blank', 'width=400,height=600');
  if (!w) return;

  const isBpjs = ticket.jenis === 'bpjs';
  const bpjsLine = ticket.noKartu
    ? `<tr><td style="padding:4px 0;font-size:11px;color:#555">No. BPJS</td><td style="padding:4px 0;font-size:11px;text-align:right;font-weight:600">${ticket.noKartu}</td></tr>`
    : '';

  w.document.write(`<!DOCTYPE html>
<html>
<head><meta charset="utf-8"><title>Cetak Antrian</title>
<style>
  @page { margin: 0; size: 80mm auto; }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body { font-family: 'Courier New', monospace; font-size: 11px; color: #222; width: 80mm; padding: 8px; }
  .header { text-align: center; border-bottom: 2px dashed #333; padding-bottom: 8px; margin-bottom: 8px; }
  .header h1 { font-size: 14px; font-weight: 800; letter-spacing: 1px; }
  .header p { font-size: 9px; color: #555; margin-top: 2px; }
  .no-antrian { text-align: center; padding: 12px 0; border-bottom: 2px dashed #333; margin-bottom: 8px; }
  .no-antrian .label { font-size: 9px; color: #666; text-transform: uppercase; letter-spacing: 2px; }
  .no-antrian .number { font-size: 40px; font-weight: 900; letter-spacing: 5px; margin: 4px 0; }
  .no-antrian .poli-name { font-size: 13px; font-weight: 600; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 3px 0; font-size: 10px; }
  td:last-child { text-align: right; font-weight: 600; }
  .footer { text-align: center; margin-top: 12px; padding-top: 8px; border-top: 1px dashed #ccc; font-size: 8px; color: #888; }
  .bpjs-badge { display: inline-block; background: #059669; color: #fff; font-size: 8px; padding: 2px 8px; border-radius: 2px; font-weight: 700; letter-spacing: 1px; margin-top: 4px; }
</style></head>
<body>
  <div class="header">
    <h1>RS AOne Pendidikan</h1>
    <p>Jl. Kesehatan No. 1, Jakarta</p>
  </div>
  <div class="no-antrian">
    <div class="label">Nomor Antrian</div>
    <div class="number">${ticket.noAntrian}</div>
    <div class="poli-name">${ticket.poli}</div>
    ${isBpjs ? '<div class="bpjs-badge">BPJS</div>' : ''}
  </div>
  <table>
    <tr><td>Nama</td><td>${ticket.nama}</td></tr>
    <tr><td>Dokter</td><td>${ticket.dokter}</td></tr>
    ${bpjsLine}
    <tr><td>Estimasi</td><td>${ticket.estimasi}</td></tr>
    <tr><td>Tanggal</td><td>${ticket.tanggal}</td></tr>
    <tr><td>Jam Daftar</td><td>${ticket.jam}</td></tr>
  </table>
  <div class="footer">
    <p>Harap menunggu di ruang tunggu poli</p>
    <p>Nomor antrian dipanggil melalui sistem informasi</p>
    <p style="margin-top:4px;">Terima kasih</p>
  </div>
</body>
</html>`);
  w.document.close();
  setTimeout(() => { w.focus(); w.print(); w.close(); }, 500);
}
