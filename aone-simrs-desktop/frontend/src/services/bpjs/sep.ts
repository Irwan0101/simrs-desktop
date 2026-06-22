import { bpjsClient } from './client';
import { mapSepRequest, mapSepResponse } from './mapping';

export class SepService {
  async create(data: {
    noKartu: string;
    tglSep: string;
    noRujukan?: string;
    poliKode: string;
    diagnosaKode: string;
    kelasRawat?: string;
    dpjp?: string;
  }): Promise<any> {
    const payload = mapSepRequest(data);
    const res = await bpjsClient.post('vclaim', '/SEP/2.0/insert', payload);
    return mapSepResponse(res?.sep || res?.response?.sep);
  }

  async getDetail(noSep: string): Promise<any> {
    const res = await bpjsClient.get('vclaim', `/SEP/${noSep}`);
    return mapSepResponse(res?.sep || res?.response?.sep);
  }

  async delete(noSep: string): Promise<any> {
    const res = await bpjsClient.delete('vclaim', '/SEP/2.0/delete', { noSep });
    return res;
  }
}

export const sepService = new SepService();
