import { Router } from 'express';
import { markOrderPaid } from './orders.js';
import { verifyEpointWebhook, isMockPayment } from '../services/payment.js';
import { prisma } from '../lib/db.js';

const router = Router();

const mockTokens = new Map();

router.post('/webhook/epoint', async (req, res) => {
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

router.post('/mock/:token/complete', async (req, res) => {
  const orderId = req.body?.order || req.query.order;
  if (!orderId) return res.status(400).send('Missing order');

  await markOrderPaid(orderId, `mock-${req.params.token}`);
  const front = process.env.FRONTEND_URL || 'http://localhost:5173';
  res.redirect(`${front}/payment/return?status=success&order=${encodeURIComponent(orderId)}`);
});

router.post('/mock/:token/fail', async (req, res) => {
  const orderId = req.body?.order || req.query.order;
  if (orderId) {
    await prisma.order.updateMany({
      where: { id: orderId, paymentStatus: 'pending' },
      data: { paymentStatus: 'failed', status: 'cancelled' },
    });
  }
  const front = process.env.FRONTEND_URL || 'http://localhost:5173';
  res.redirect(`${front}/payment/return?status=failed&order=${encodeURIComponent(orderId || '')}`);
});

export default router;
