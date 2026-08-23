import { Router } from 'express';
import {
  prisma,
  orderToClient,
  getSettings,
  finalPrice,
  nextOrderId,
  formatDateLabel,
  etaWindow,
} from '../lib/db.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { createPaymentSession } from '../services/payment.js';
import { notifyCustomer, notifyAdmin } from '../services/notifications.js';

const router = Router();

async function computeTotals(items) {
  const settings = await getSettings();
  const ids = items.map(([id]) => id);
  const products = await prisma.product.findMany({ where: { id: { in: ids } } });
  const map = Object.fromEntries(products.map((p) => [p.id, p]));

  let subtotal = 0;
  for (const [id, qty] of items) {
    const p = map[id];
    if (!p || p.status !== 'ACTIVE' || !p.listed) {
      throw new Error(`Product unavailable: ${id}`);
    }
    subtotal += finalPrice(p, settings.exchangeRate) * qty;
  }

  const fee = Number(settings.customsShippingFee);
  return { subtotal, fee, total: subtotal + fee, settings };
}

router.get('/track', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.status(400).json({ error: 'Query required' });

  const order = await prisma.order.findFirst({
    where: {
      OR: [{ id: q.toUpperCase() }, { phone: { contains: q.replace(/\s/g, '') } }],
      paymentStatus: 'paid',
    },
    orderBy: { createdAt: 'desc' },
  });

  if (!order) return res.status(404).json({ error: 'Not found' });
  res.json(orderToClient(order));
});

router.get('/mine', requireAuth, async (req, res) => {
  const email = req.user.email.toLowerCase();
  const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(orders.filter((order) => order.email.toLowerCase() === email).map(orderToClient));
});

router.get('/:id', async (req, res) => {
  const order = await prisma.order.findUnique({ where: { id: req.params.id } });
  if (!order) return res.status(404).json({ error: 'Not found' });
  res.json(orderToClient(order));
});

router.get('/', requireAdmin, async (_req, res) => {
  const orders = await prisma.order.findMany({ orderBy: { createdAt: 'desc' } });
  res.json(orders.map(orderToClient));
});

router.post('/', async (req, res) => {
  const { customer, phone, email, city, address, items } = req.body || {};
  if (!customer?.trim() || !phone?.trim() || !email?.trim() || !city || !address?.trim() || !items?.length) {
    return res.status(400).json({ error: 'Missing required fields' });
  }

  try {
    const { subtotal, fee, total } = await computeTotals(items);
    const id = await nextOrderId();
    const now = new Date();

    const order = await prisma.order.create({
      data: {
        id,
        customer: customer.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city,
        address: `${address.trim()}, ${city}`,
        items: JSON.stringify(items),
        status: 'pending_payment',
        paymentStatus: 'pending',
        subtotalAzn: subtotal,
        feeAzn: fee,
        totalAzn: total,
        dateLabel: formatDateLabel(now),
        eta: etaWindow(now),
        noteEn: 'Awaiting payment. Complete checkout to confirm your order.',
        noteAz: 'Ödəniş gözlənilir. Sifarişi təsdiqləmək üçün ödənişi tamamlayın.',
      },
    });

    const payment = await createPaymentSession({
      orderId: id,
      amountAzn: total,
      description: `alamanca ${id}`,
      customerEmail: email.trim(),
    });

    await prisma.order.update({
      where: { id },
      data: { paymentRef: payment.paymentRef },
    });

    res.status(201).json({
      order: orderToClient(order),
      paymentUrl: payment.redirectUrl,
      paymentMode: payment.mode,
    });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id', requireAdmin, async (req, res) => {
  const existing = await prisma.order.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const body = req.body || {};
  const note = body.note;
  const prevStatus = existing.status;

  const order = await prisma.order.update({
    where: { id: req.params.id },
    data: {
      status: body.status ?? existing.status,
      carrier: body.carrier ?? existing.carrier,
      eta: body.eta ?? existing.eta,
      noteEn: note ? note[0] : existing.noteEn,
      noteAz: note ? note[1] || note[0] : existing.noteAz,
    },
  });

  const client = orderToClient(order);

  if (body.status && body.status !== prevStatus && order.paymentStatus === 'paid') {
    await notifyCustomer(client, body.status, body.lang || 'az');
  }

  res.json(client);
});

export async function markOrderPaid(orderId, paymentRef) {
  const existing = await prisma.order.findUnique({ where: { id: orderId } });
  if (!existing) return null;
  if (existing.paymentStatus === 'paid') return orderToClient(existing);

  const order = await prisma.order.update({
    where: { id: orderId },
    data: {
      paymentStatus: 'paid',
      status: 'ordered',
      paymentRef: paymentRef || existing.paymentRef,
      paidAt: new Date(),
      noteEn: 'Payment received. We will purchase your perfume from Jomashop within 24 hours.',
      noteAz: 'Ödəniş alındı. Ətirinizi 24 saat ərzində Jomashop-dan alacağıq.',
    },
  });

  const client = orderToClient(order);
  await notifyCustomer(client, 'paid', 'az');
  await notifyAdmin(`New paid order ${order.id} — ${order.customer} — ${Number(order.totalAzn)} ₼`);
  return client;
}

export default router;
