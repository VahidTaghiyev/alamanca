import { Router } from 'express';
import { markOrderPaid } from './orders.js';
import { verifyEpointWebhook, isMockPayment } from '../services/payment.js';
import { prisma } from '../lib/db.js';
import { webhookLimiter } from '../middleware/rateLimiter.js';

const router = Router();

const mockTokens = new Map();

// [2.1] Rate limit the webhook endpoint
router.post('/webhook/epoint', webhookLimiter, async (req, res) => {
  if (!verifyEpointWebhook(req.body || {})) {
    return res.status(403).json({ error: 'Invalid signature' });
  }

  const { order_id: orderId, status, transaction } = req.body || {};
  if (status === 'success' && orderId) {
    await markOrderPaid(orderId, transaction);
  } else if (orderId) {
    await prisma.order.updateMany({
      where: { id: orderId, paymentStatus: 'pending' },
      data: { paymentStatus: 'failed' },
    });
  }

  res.json({ ok: true });
});

router.get('/mock/:token', async (req, res) => {
  if (!isMockPayment()) {
    return res.status(404).send('Mock payments disabled');
  }

  const orderId = req.query.order;
  const token = req.params.token;

  if (!orderId) {
    return res.status(400).send('Missing order');
  }

  mockTokens.set(token, orderId);

  res.send(`<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"/><title>Mock payment — alamanca</title>
<style>body{font-family:system-ui,sans-serif;max-width:420px;margin:48px auto;padding:0 20px;color:#111}
button{background:#111;color:#fff;border:0;padding:14px 24px;border-radius:999px;font-size:16px;cursor:pointer;width:100%;margin-top:12px}
.fail{background:#fff;color:#111;border:1px solid #ccc}</style></head>
<body>
<h1>Mock payment</h1>
<p>Development mode — no real charge. Order <strong>${orderId}</strong>.</p>
<form method="POST" action="/api/payments/mock/${token}/complete">
<input type="hidden" name="order" value="${orderId}"/>
<button type="submit">Pay successfully</button>
</form>
<form method="POST" action="/api/payments/mock/${token}/fail">
<input type="hidden" name="order" value="${orderId}"/>
<button type="submit" class="fail">Simulate failure</button>
</form>
</body></html>`);
});

// [1.3] FIX: Validate the mock token against the stored mapping before marking paid
router.post('/mock/:token/complete', async (req, res) => {
  if (!isMockPayment()) {
    return res.status(404).send('Mock payments disabled');
  }

  const token = req.params.token;
  const submittedOrderId = req.body?.order || req.query.order;
  if (!submittedOrderId) return res.status(400).send('Missing order');

  // Verify the token was actually issued and maps to the claimed order
  const expectedOrderId = mockTokens.get(token);
  if (!expectedOrderId || expectedOrderId !== submittedOrderId) {
    return res.status(403).send('Invalid or expired payment token');
  }

  // Consume the token so it can't be replayed
  mockTokens.delete(token);

  await markOrderPaid(submittedOrderId, `mock-${token}`);
  const front = process.env.FRONTEND_URL || 'http://localhost:5173';
  res.redirect(`${front}/payment/return?status=success&order=${encodeURIComponent(submittedOrderId)}`);
});

router.post('/mock/:token/fail', async (req, res) => {
  if (!isMockPayment()) {
    return res.status(404).send('Mock payments disabled');
  }

  const token = req.params.token;
  const submittedOrderId = req.body?.order || req.query.order;

  // [1.3] Also validate on the fail path
  const expectedOrderId = mockTokens.get(token);
  if (!expectedOrderId || (submittedOrderId && expectedOrderId !== submittedOrderId)) {
    return res.status(403).send('Invalid or expired payment token');
  }

  const orderId = expectedOrderId;
  mockTokens.delete(token);

  await prisma.order.updateMany({
    where: { id: orderId, paymentStatus: 'pending' },
    data: { paymentStatus: 'failed', status: 'cancelled' },
  });

  const front = process.env.FRONTEND_URL || 'http://localhost:5173';
  res.redirect(`${front}/payment/return?status=failed&order=${encodeURIComponent(orderId)}`);
});

export default router;
