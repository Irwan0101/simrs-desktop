import crypto from 'crypto';
import LZString from 'lz-string';

const ALGO = 'aes-256-cbc';

function deriveKeyIV(consId, consPwd, timestamp) {
  const hash = crypto.createHash('sha256').update(`${consId}${consPwd}${timestamp}`).digest();
  return { key: hash.subarray(0, 32), iv: hash.subarray(0, 16) };
}

export function encryptResponse(payload, consId, consPwd, timestamp) {
  const str = typeof payload === 'string' ? payload : JSON.stringify(payload);
  const compressed = LZString.compress(str);
  const { key, iv } = deriveKeyIV(consId, consPwd, timestamp);
  const cipher = crypto.createCipheriv(ALGO, key, iv);
  const enc = Buffer.concat([cipher.update(Buffer.from(compressed, 'utf-8')), cipher.final()]);
  return enc.toString('base64');
}

export function decryptRequest(encryptedBase64, consId, consPwd, timestamp) {
  const { key, iv } = deriveKeyIV(consId, consPwd, timestamp);
  const decipher = crypto.createDecipheriv(ALGO, key, iv);
  const dec = Buffer.concat([decipher.update(Buffer.from(encryptedBase64, 'base64')), decipher.final()]);
  const decompressed = LZString.decompress(dec.toString('utf-8'));
  return decompressed ? JSON.parse(decompressed) : null;
}
