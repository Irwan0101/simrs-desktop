import { bpjsClient } from './client';
import { mapAntreanRequest, mapAntreanResponse } from './mapping';

export class AntrolService {
  async ambilAntrean(data: {
    noKartu: string;
    kodePoli: string;
    kodeDokter: string;
    tanggal: string;
    jadwalId?: string;
  }): Promise<any> {
    const payload = mapAntreanRequest(data);
    const res = await bpjsClient.post('antrean', '/antrean/ambil', payload);
    return mapAntreanResponse(res);
  }

  async getJadwalDokter(kodePoli: string, tanggal: string): Promise<any[]> {
    const res = await bpjsClient.get('antrean', `/jadwal/${kodePoli}/${tanggal}`);
    return res?.jadwal || res?.response?.jadwal || [];
  }

  async updateStatusPanggil(
    noAntrean: string,
    kodePoli: string,
    waktuPanggil: string,
  ): Promise<any> {
    return bpjsClient.put('antrean', '/antrean/status/panggil', {
      noAntrean,
      kodePoli,
      waktuPanggil,
    });
  }

  async updateWaktuTunggu(
    noAntrean: string,
    kodePoli: string,
    waktuTunggu: number,
  ): Promise<any> {
    return bpjsClient.put('antrean', '/antrean/status/waktu', {
      noAntrean,
      kodePoli,
      waktuTunggu,
    });
  }
}

export const antrolService = new AntrolService();
