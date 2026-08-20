import crypto from 'crypto';

const PAYMENT_MOCK = process.env.PAYMENT_MOCK !== 'false';
const EPOINT_PUBLIC_KEY = process.env.EPOINT_PUBLIC_KEY || '';
const EPOINT_PRIVATE_KEY = process.env.EPOINT_PRIVATE_KEY || '';
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';
const API_URL = process.env.API_URL || 'http://localhost:3001';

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

export function verifyEpointWebhook(body) {
  if (isMockPayment()) return true;
  const { signature, ...rest } = body;
  return signature === epointSignature(rest);
}
