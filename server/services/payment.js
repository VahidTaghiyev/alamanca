import crypto from 'crypto';

const PAYMENT_MOCK = process.env.PAYMENT_MOCK !== 'false';
const EPOINT_PUBLIC_KEY = process.env.EPOINT_PUBLIC_KEY || '';
const EPOINT_PRIVATE_KEY = process.env.EPOINT_PRIVATE_KEY || '';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const API_URL = process.env.API_URL || 'http://localhost:3001';

// [1.3] Hard-fail in production if mock payment would be active
if (process.env.NODE_ENV === 'production') {
  const wouldBeMock = PAYMENT_MOCK || !EPOINT_PUBLIC_KEY || !EPOINT_PRIVATE_KEY;
  if (wouldBeMock) {
    throw new Error(
      'FATAL: Mock payment mode is active in production. Set PAYMENT_MOCK=false and provide both EPOINT_PUBLIC_KEY and EPOINT_PRIVATE_KEY.',
    );
  }
}

function epointSignature(payload) {
  const sorted = Object.keys(payload)
    .sort()
    .map((k) => `${k}=${payload[k]}`)
    .join('&');
  return crypto.createHash('sha1').update(sorted + EPOINT_PRIVATE_KEY).digest('hex');
}

export function isMockPayment() {
  return PAYMENT_MOCK || !EPOINT_PUBLIC_KEY || !EPOINT_PRIVATE_KEY;
}

export async function createPaymentSession({ orderId, amountAzn, description, customerEmail }) {
  const amount = Math.round(Number(amountAzn) * 100) / 100;
  const orderRef = orderId;

  if (isMockPayment()) {
    const token = crypto.randomBytes(16).toString('hex');
    return {
      mode: 'mock',
      paymentRef: token,
      redirectUrl: `${API_URL}/api/payments/mock/${token}?order=${encodeURIComponent(orderId)}`,
    };
  }

  const payload = {
    public_key: EPOINT_PUBLIC_KEY,
    amount: amount.toFixed(2),
    currency: 'AZN',
    language: 'az',
    order_id: orderRef,
    description: description || `alamanca order ${orderRef}`,
    success_redirect_url: `${FRONTEND_URL}/payment/return?status=success&order=${encodeURIComponent(orderId)}`,
    error_redirect_url: `${FRONTEND_URL}/payment/return?status=failed&order=${encodeURIComponent(orderId)}`,
    email: customerEmail,
  };
  payload.signature = epointSignature(payload);

  const res = await fetch(`${process.env.EPOINT_API_URL || 'https://epoint.az/api/1'}/request`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    throw new Error(`ePoint request failed: ${res.status}`);
  }

  const data = await res.json();
  if (!data?.redirect_url) {
    throw new Error('ePoint did not return a redirect URL');
  }

  return {
    mode: 'epoint',
    paymentRef: data.transaction || orderRef,
    redirectUrl: data.redirect_url,
  };
}

// [2.2] Timing-safe signature comparison for webhook verification
export function verifyEpointWebhook(body) {
  if (isMockPayment()) return true;
  const { signature, ...rest } = body;
  if (!signature) return false;
  const expected = epointSignature(rest);
  const sigBuf = Buffer.from(String(signature), 'utf8');
  const expectedBuf = Buffer.from(expected, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expectedBuf);
}
