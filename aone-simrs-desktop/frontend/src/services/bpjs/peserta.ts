import { bpjsClient } from './client';
import { mapPesertaResponse } from './mapping';

export class PesertaService {
  async getByNoKartu(noKartu: string, tglSep: string): Promise<any> {
    const res = await bpjsClient.get('vclaim', `/Peserta/nokartu/${noKartu}/tglSEP/${tglSep}`);
    return mapPesertaResponse(res?.peserta || res?.response?.peserta);
  }

  async getByNik(nik: string, tglSep: string): Promise<any> {
    const res = await bpjsClient.get('vclaim', `/Peserta/nik/${nik}/tglSEP/${tglSep}`);
    return mapPesertaResponse(res?.peserta || res?.response?.peserta);
  }
}

export const pesertaService = new PesertaService();
