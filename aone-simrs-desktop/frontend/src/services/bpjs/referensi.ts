import { bpjsClient } from './client';

export class ReferensiService {
  async getDiagnosa(kode: string = ''): Promise<any[]> {
    const res = await bpjsClient.get('vclaim', `/referensi/diagnosa/${kode}`);
    return res?.diagnosa || res?.response?.diagnosa || [];
  }

  async getPoli(kode: string = ''): Promise<any[]> {
    const res = await bpjsClient.get('vclaim', `/referensi/poli/${kode}`);
    return res?.poli || res?.response?.poli || [];
  }

  async getFaskes(keyword: string, jenis: string = '1'): Promise<any[]> {
    const res = await bpjsClient.get('vclaim', `/referensi/faskes/${keyword}/${jenis}`);
    return res?.faskes || res?.response?.faskes || [];
  }

  async getKelasRawat(): Promise<any[]> {
    return [
      { kode: '1', nama: 'Kelas 1' },
      { kode: '2', nama: 'Kelas 2' },
      { kode: '3', nama: 'Kelas 3' },
      { kode: 'VP', nama: 'VIP' },
      { kode: 'VV', nama: 'VVIP' },
      { kode: 'ICU', nama: 'ICU' },
      { kode: 'PICU', nama: 'PICU' },
      { kode: 'NICU', nama: 'NICU' },
    ];
  }

  async getCaraPulang(): Promise<any[]> {
    return [
      { kode: '0', nama: 'Atas Persetujuan Dokter' },
      { kode: '1', nama: 'Pindah RS' },
      { kode: '2', nama: 'APS (Atas Permintaan Sendiri)' },
      { kode: '3', nama: 'Meninggal' },
      { kode: '4', nama: 'Lain-lain' },
    ];
  }
}

export const referensiService = new ReferensiService();
