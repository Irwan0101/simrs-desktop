import LZString from 'lz-string';

export class BpjsCryptoService {
  generateTimestamp(): number {
    return Math.floor(Date.now() / 1000);
  }

  async generateSignature(
    consId: string,
    secretKey: string,
    timestamp: number
  ): Promise<string> {
    const data = `${consId}&${timestamp}`;
    const encoder = new TextEncoder();
    const key = await crypto.subtle.importKey(
      'raw',
      encoder.encode(secretKey),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    );
    const sig = await crypto.subtle.sign('HMAC', key, encoder.encode(data));
    return btoa(String.fromCharCode(...new Uint8Array(sig)));
  }

  private async sha256(data: string): Promise<ArrayBuffer> {
    return crypto.subtle.digest('SHA-256', new TextEncoder().encode(data));
  }

  async decryptResponse(
    encryptedBase64: string,
    consId: string,
    consPwd: string,
    timestamp: number
  ): Promise<string> {
    const hash = await this.sha256(`${consId}${consPwd}${timestamp}`);
    const hashBytes = new Uint8Array(hash);
    const keyBytes = hashBytes.slice(0, 32);
    const iv = hashBytes.slice(0, 16);

    const key = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'AES-CBC' },
      false,
      ['decrypt']
    );

    const encryptedData = Uint8Array.from(atob(encryptedBase64), c =>
      c.charCodeAt(0)
    );
    const decrypted = await crypto.subtle.decrypt(
      { name: 'AES-CBC', iv },
      key,
      encryptedData
    );

    const decryptedStr = new TextDecoder().decode(decrypted);
    return LZString.decompress(decryptedStr) || decryptedStr;
  }

  async encryptRequest(
    plainPayload: string,
    consId: string,
    consPwd: string,
    timestamp: number
  ): Promise<string> {
    const compressed = LZString.compress(plainPayload);
    const hash = await this.sha256(`${consId}${consPwd}${timestamp}`);
    const hashBytes = new Uint8Array(hash);
    const keyBytes = hashBytes.slice(0, 32);
    const iv = hashBytes.slice(0, 16);

    const aesKey = await crypto.subtle.importKey(
      'raw',
      keyBytes,
      { name: 'AES-CBC' },
      false,
      ['encrypt']
    );

    const encrypted = await crypto.subtle.encrypt(
      { name: 'AES-CBC', iv },
      aesKey,
      new TextEncoder().encode(compressed)
    );

    return btoa(String.fromCharCode(...new Uint8Array(encrypted)));
  }
}

export const bpjsCrypto = new BpjsCryptoService();
