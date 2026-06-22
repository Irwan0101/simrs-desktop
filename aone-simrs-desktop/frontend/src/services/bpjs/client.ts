import { toCamelCase } from '../dataMapper';
import { bpjsLog } from './logger';

declare global {
  interface Window {
    go?: { main?: { App?: Record<string, (...args: any[]) => Promise<any>> } };
  }
}

const goCall = async (method: string, ...args: any[]): Promise<any> => {
  try {
    if (window.go?.main?.App?.[method]) {
      return await window.go.main.App[method](...args);
    }
    throw new Error('Go backend not available');
  } catch (e) {
    throw e;
  }
};

export interface BpjsConfig {
  mode: string;
  consId: string;
  consPwd: string;
  secretKey: string;
  vclaimBaseUrl: string;
  vclaimUserKey: string;
  antreanBaseUrl: string;
  antreanUserKey: string;
  bridgeBaseUrl: string;
  tenantId: string;
}

export class BpjsClient {
  private config: BpjsConfig | null = null;
  private initPromise: Promise<void> | null = null;

  private async ensureConfig(): Promise<BpjsConfig> {
    if (!this.initPromise) {
      this.initPromise = (async () => {
        try {
          this.config = (await goCall('GetBpjsConfig')) as BpjsConfig;
        } catch {
          this.config = {
            mode: 'mock',
            consId: '', consPwd: '', secretKey: '',
            vclaimBaseUrl: '', vclaimUserKey: '',
            antreanBaseUrl: '', antreanUserKey: '',
            bridgeBaseUrl: '', tenantId: 'aone-dev',
          };
        }
      })();
    }
    await this.initPromise;
    return this.config!;
  }

  isMock(): boolean {
    return this.config?.mode === 'mock';
  }

  private isUsingBridge(): boolean {
    return !!this.config?.bridgeBaseUrl;
  }

  private async request(
    service: 'vclaim' | 'antrean',
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    body?: any,
  ): Promise<any> {
    const config = await this.ensureConfig();
    const requestMethod = method;
    const requestPath = path;
    const requestBody = body ? (typeof body === 'string' ? body : JSON.stringify(body)) : '';

    try {
      let responseText: string;

      if (this.isUsingBridge()) {
        // Route through Go backend → BPJS Bridge Service
        const callFn = service === 'vclaim'
          ? goCall('BpjsBridgeCallVClaim', requestMethod, requestPath, requestBody)
          : goCall('BpjsBridgeCallAntrean', requestMethod, requestPath, requestBody);
        responseText = await callFn;
      } else if (config.mode === 'mock') {
        responseText = await this.handleMock(service, requestMethod, path, body);
      } else {
        // Legacy direct fetch (fallback)
        responseText = await this.legacyFetch(service, method, path, body, config);
      }

      const parsed = responseText ? JSON.parse(responseText) : {};
      const response = toCamelCase(parsed);

      await bpjsLog.log({
        serviceName: `${service}.${method}`,
        endpoint: path,
        requestPayload: requestBody,
        responsePayload: responseText,
        status: 'success',
      });

      return response;
    } catch (err: any) {
      await bpjsLog.log({
        serviceName: `${service}.${method}`,
        endpoint: path,
        requestPayload: requestBody,
        responsePayload: '',
        status: 'failed',
        errorMessage: err.message,
      });
      throw err;
    }
  }

  private async legacyFetch(
    service: 'vclaim' | 'antrean',
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    body?: any,
    config?: BpjsConfig,
  ): Promise<string> {
    const { bpjsCrypto } = await import('./crypto');
    const c = config || await this.ensureConfig();
    const timestamp = bpjsCrypto.generateTimestamp();
    const signature = await bpjsCrypto.generateSignature(c.consId, c.secretKey, timestamp);

    const baseUrl = service === 'vclaim' ? c.vclaimBaseUrl : c.antreanBaseUrl;
    const userKey = service === 'vclaim' ? c.vclaimUserKey : c.antreanUserKey;

    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: {
        'X-cons-id': c.consId,
        'X-timestamp': String(timestamp),
        'X-signature': signature,
        'user_key': userKey,
        'Content-Type': 'application/json',
      },
      body: method !== 'GET' ? (typeof body === 'string' ? body : JSON.stringify(body)) : undefined,
    });

    let responseText = await res.text();
    if (!res.ok) {
      const meta = this.parseMeta(responseText);
      throw new Error(`BPJS ${res.status}: ${meta?.message || responseText}`);
    }
    if (responseText) {
      try {
        responseText = await bpjsCrypto.decryptResponse(responseText, c.consId, c.consPwd, timestamp);
      } catch { /* not encrypted */ }
    }
    return responseText;
  }

  private parseMeta(text: string): { message?: string } | null {
    try {
      const parsed = JSON.parse(text);
      return parsed.meta || parsed.response?.meta || null;
    } catch { return null; }
  }

  private async handleMock(
    service: 'vclaim' | 'antrean',
    method: 'GET' | 'POST' | 'PUT' | 'DELETE',
    path: string,
    body?: any,
  ): Promise<string> {
    await new Promise(r => setTimeout(r, 300 + Math.random() * 400));

    const mockResponses: Record<string, any> = {
      'GET /vclaim/Peserta/nokartu': {
        meta: { code: '200', message: 'OK' },
        response: { peserta: { noKartu: '0000000000001', nama: 'Budi Santoso', tglLahir: '15-05-1980', jnsKelamin: 'L', nik: '3273011505800001', noMr: '01-23-45-01', provUmum: { nmAsuransi: 'BPJS Kesehatan' }, statusPeserta: { keterangan: 'Aktif' }, hakKelas: { kelas: '3' }, jenisPeserta: { keterangan: 'PBI' } } },
      },
      'GET /vclaim/Peserta/nik': {
        meta: { code: '200', message: 'OK' },
        response: { peserta: { noKartu: '0000000000001', nama: 'Siti Maesaroh', tglLahir: '18-09-1988', jnsKelamin: 'P', nik: '3273011809880002', noMr: '01-23-45-04', provUmum: { nmAsuransi: 'BPJS Kesehatan' }, statusPeserta: { keterangan: 'Aktif' }, hakKelas: { kelas: '2' }, jenisPeserta: { keterangan: 'PBI' } } },
      },
      'POST /vclaim/SEP/2.0/insert': {
        meta: { code: '200', message: 'OK' },
        response: { sep: { noSep: '0123R001062600001', tglSep: new Date().toISOString().slice(0, 10), tglPulang: '', peserta: { noKartu: '0000000000001' }, poli: { kode: 'INT', nama: '-' }, diagnosa: '' } },
      },
      'GET /vclaim/SEP': {
        meta: { code: '200', message: 'OK' },
        response: { sep: { noSep: '0123R001062600001', tglSep: '22-06-2026', tglPulang: '', peserta: { noKartu: '0000000000001', nama: 'Budi Santoso' }, poli: { kode: 'INT', nama: 'Penyakit Dalam' }, diagnosa: 'I10' } },
      },
      'DELETE /vclaim/SEP': {
        meta: { code: '200', message: 'OK' },
        response: { sep: { noSep: '' } },
      },
      'GET /vclaim/referensi/diagnosa': {
        meta: { code: '200', message: 'OK' },
        response: { diagnosa: [{ kode: 'I10', nama: 'Essential (primary) hypertension' }, { kode: 'E11', nama: 'Type 2 diabetes mellitus' }, { kode: 'J15.9', nama: 'Unspecified bacterial pneumonia' }, { kode: 'N18.5', nama: 'Chronic kidney disease stage 5' }, { kode: 'I50.9', nama: 'Heart failure, unspecified' }] },
      },
      'GET /vclaim/referensi/poli': {
        meta: { code: '200', message: 'OK' },
        response: { poli: [{ kode: 'INT', nama: 'Penyakit Dalam' }, { kode: 'OG', nama: 'Kandungan & Kebidanan' }, { kode: 'BED', nama: 'Bedah Umum' }, { kode: 'AN', nama: 'Anak' }, { kode: 'MAT', nama: 'Mata' }, { kode: 'SAR', nama: 'Saraf' }] },
      },
      'GET /vclaim/referensi/faskes': {
        meta: { code: '200', message: 'OK' },
        response: { faskes: [{ kode: '0123R001', nama: 'RS AOne Medical Center' }, { kode: '0123R002', nama: 'Puskesmas Pancoran' }, { kode: '0123R003', nama: 'Klinik Sehat Sentosa' }] },
      },
      'POST /antrean/ambil': {
        meta: { code: '200', message: 'OK' },
        response: { nomorAntrean: 'A-01', sisaKuota: 29, estimasiDilayani: new Date(Date.now() + 30 * 60000).toISOString() },
      },
      'GET /antrean/jadwal': {
        meta: { code: '200', message: 'OK' },
        response: { jadwal: [{ kodePoli: 'INT', namaPoli: 'Penyakit Dalam', kodeDokter: 'D001', namaDokter: 'dr. Andi, Sp.PD', jamMulai: '08:00', jamSelesai: '14:00', kuota: 30, terisi: 12 }] },
      },
      'PUT /antrean/status/panggil': { meta: { code: '200', message: 'OK' }, response: { status: 'Dipanggil' } },
      'PUT /antrean/status/waktu': { meta: { code: '200', message: 'OK' }, response: { status: 'Updated' } },
    };

    const mockKey = `${method} /${service}${path}`;
    for (const [key, mock] of Object.entries(mockResponses)) {
      if (mockKey.startsWith(key.split('?')[0])) return JSON.stringify(mock);
    }
    return JSON.stringify({ meta: { code: '200', message: 'OK' }, response: { message: 'Mock response' } });
  }

  get(service: 'vclaim' | 'antrean', path: string): Promise<any> {
    return this.request(service, 'GET', path);
  }

  post(service: 'vclaim' | 'antrean', path: string, body?: any): Promise<any> {
    return this.request(service, 'POST', path, body);
  }

  put(service: 'vclaim' | 'antrean', path: string, body?: any): Promise<any> {
    return this.request(service, 'PUT', path, body);
  }

  delete(service: 'vclaim' | 'antrean', path: string, body?: any): Promise<any> {
    return this.request(service, 'DELETE', path, body);
  }
}

export const bpjsClient = new BpjsClient();
