import crypto from 'crypto';
import LZString from 'lz-string';

export function generateTimestamp() {
  return Math.floor(Date.now() / 1000);
}

export function generateSignature(consId, secretKey, timestamp) {
  return crypto
    .createHmac('sha256', secretKey)
    .update(`${consId}&${timestamp}`)
    .digest()
    .toString('base64');
}

function deriveKeyIV(consId, consPwd, timestamp) {
  const hash = crypto.createHash('sha256').update(`${consId}${consPwd}${timestamp}`).digest();
  return { key: hash.subarray(0, 32), iv: hash.subarray(0, 16) };
}

export function decryptResponse(encryptedBase64, consId, consPwd, timestamp) {
  const { key, iv } = deriveKeyIV(consId, consPwd, timestamp);
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  const dec = Buffer.concat([
    decipher.update(Buffer.from(encryptedBase64, 'base64')),
    decipher.final(),
  ]);
  const decompressed = LZString.decompress(dec.toString('utf-8'));
  if (!decompressed) {
    // Maybe not compressed — return raw
    return dec.toString('utf-8');
  }
  return decompressed;
}

export function encryptRequest(plainPayload, consId, consPwd, timestamp) {
  const compressed = LZString.compress(
    typeof plainPayload === 'string' ? plainPayload : JSON.stringify(plainPayload)
  );
  const { key, iv } = deriveKeyIV(consId, consPwd, timestamp);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  const enc = Buffer.concat([
    cipher.update(Buffer.from(compressed, 'utf-8')),
    cipher.final(),
  ]);
  return enc.toString('base64');
}
