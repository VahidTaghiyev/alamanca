import { Router } from 'express';
import { getSettings, prisma } from '../lib/db.js';
import { requireAdmin } from '../middleware/auth.js';

const router = Router();

router.get('/', async (_req, res) => {
  const settings = await getSettings();
  res.json({
    rate: Number(settings.exchangeRate),
    fee: Number(settings.customsShippingFee),
    lastRateUpdate: settings.lastRateUpdate.toISOString(),
  });
});

router.patch('/', requireAdmin, async (req, res) => {
  const { rate, fee } = req.body || {};
  const settings = await prisma.settings.update({
    where: { id: 1 },
    data: {
      exchangeRate: rate !== undefined ? rate : undefined,
      customsShippingFee: fee !== undefined ? fee : undefined,
      lastRateUpdate: new Date(),
    },
  });

  res.json({
    rate: Number(settings.exchangeRate),
    fee: Number(settings.customsShippingFee),
    lastRateUpdate: settings.lastRateUpdate.toISOString(),
  });
});

export default router;
