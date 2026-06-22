import crypto from 'crypto';

/**
 * Middleware validasi header BPJS:
 * - X-cons-id: harus ada dan cocok dengan MOCK_CONS_ID
 * - X-timestamp: Unix UTC seconds, maks selisih 5 menit dari server
 * - X-signature: HMAC-SHA256(consId + "&" + timestamp, secretKey) → Base64
 *
 * Kalau salah satu gagal, return response dengan format error BPJS asli.
 */
export function validateHeader(req, res, next) {
  const consId = req.headers['x-cons-id'];
  const timestamp = req.headers['x-timestamp'];
  const signature = req.headers['x-signature'];
  const userKey = req.headers['user_key'];

  // --- Cek keberadaan header ---
  const missing = [];
  if (!consId) missing.push('X-cons-id');
  if (!timestamp) missing.push('X-timestamp');
  if (!signature) missing.push('X-signature');

  if (missing.length > 0) {
    return res.status(401).json({
      meta: {
        code: '401',
        message: `Missing required headers: ${missing.join(', ')}`,
      },
      response: null,
    });
  }

  // --- Validasi X-cons-id ---
  const expectedConsId = process.env.MOCK_CONS_ID;
  if (consId !== expectedConsId) {
    return res.status(401).json({
      meta: {
        code: '401',
        message: `Invalid Cons ID: ${consId}`,
      },
      response: null,
    });
  }

  // --- Validasi X-timestamp (harus Unix seconds, max 5 menit selisih) ---
  const ts = parseInt(timestamp, 10);
  if (isNaN(ts)) {
    return res.status(401).json({
      meta: {
        code: '401',
        message: 'Invalid X-timestamp format — must be Unix time in seconds',
      },
      response: null,
    });
  }

  const now = Math.floor(Date.now() / 1000);
  const diff = Math.abs(now - ts);
  const maxDiff = 5 * 60; // 5 menit

  if (diff > maxDiff) {
    return res.status(401).json({
      meta: {
        code: '401',
        message: `Timestamp expired — server: ${now}, client: ${ts}, diff: ${diff}s > ${maxDiff}s`,
      },
      response: null,
    });
  }

  // --- Validasi X-signature ---
  const secretKey = process.env.MOCK_SECRET_KEY || '';
  const expectedSig = crypto
    .createHmac('sha256', secretKey)
    .update(`${consId}&${timestamp}`)
    .digest()
    .toString('base64');

  if (signature !== expectedSig) {
    return res.status(401).json({
      meta: {
        code: '401',
        message: 'Invalid signature — HMAC-SHA256 mismatch',
      },
      response: null,
    });
  }

  // Simpan timestamp untuk digunakan oleh route handler (enkripsi dll)
  req.validatedTimestamp = ts;
  req.consId = consId;

  next();
}
