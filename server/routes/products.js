import { Router } from 'express';
import { prisma, productToClient, getSettings, finalPrice } from '../lib/db.js';
import { requireAdmin } from '../middleware/auth.js';
import { buildUniqueSlug } from '../lib/slug.js';

const router = Router();

router.get('/', async (_req, res) => {
  const products = await prisma.product.findMany({ orderBy: { updatedAt: 'desc' } });
  res.json(products.map(productToClient));
});

router.get('/:idOrSlug', async (req, res) => {
  const key = req.params.idOrSlug;
  const product = await prisma.product.findFirst({
    where: { OR: [{ id: key }, { slug: key }] },
  });
  if (!product) return res.status(404).json({ error: 'Not found' });
  res.json(productToClient(product));
});

router.post('/', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const all = await prisma.product.findMany({ select: { id: true, slug: true, name: true } });
  const slug = body.slug || buildUniqueSlug(body.name, all.map((p) => ({ ...p, slug: p.slug })), body.id);

  const desc = body.desc || body.description || ['', ''];
  const product = await prisma.product.create({
    data: {
      id: body.id || `p${Date.now() % 100000}`,
      slug,
      brand: body.brand,
      name: body.name,
      size: body.size || '100 ml',
      conc: body.conc || 'EDP',
      gender: body.gender || 'unisex',
      usd: body.usd,
      mType: body.mType || 'percent',
      mVal: body.mVal ?? 20,
      joma: body.joma || '',
      image: body.image || '',
      stock: body.stock || 'in',
      listed: body.listed !== false,
      featured: !!body.featured,
      descEn: desc[0] || '',
      descAz: desc[1] || desc[0] || '',
      notes: JSON.stringify(body.notes || { top: [], heart: [], base: [] }),
      status: body.status === 'archived' || body.listed === false ? 'ARCHIVED' : 'ACTIVE',
    },
  });

  res.status(201).json(productToClient(product));
});

router.put('/:id', requireAdmin, async (req, res) => {
  const body = req.body || {};
  const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const desc = body.desc || body.description;
  const listed = body.listed !== undefined ? body.listed : existing.listed;
  const status =
    body.status === 'archived' || listed === false
      ? 'ARCHIVED'
      : body.status === 'active' || listed
        ? 'ACTIVE'
        : existing.status;

  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: {
      slug: body.slug || existing.slug,
      brand: body.brand ?? existing.brand,
      name: body.name ?? existing.name,
      size: body.size ?? existing.size,
      conc: body.conc ?? existing.conc,
      gender: body.gender ?? existing.gender,
      usd: body.usd ?? existing.usd,
      mType: body.mType ?? existing.mType,
      mVal: body.mVal ?? existing.mVal,
      joma: body.joma ?? existing.joma,
      image: body.image ?? existing.image,
      stock: body.stock ?? existing.stock,
      listed,
      featured: body.featured ?? existing.featured,
      descEn: desc ? desc[0] : existing.descEn,
      descAz: desc ? desc[1] || desc[0] : existing.descAz,
      notes: body.notes ? JSON.stringify(body.notes) : existing.notes,
      status,
    },
  });

  res.json(productToClient(product));
});

router.delete('/:id', requireAdmin, async (req, res) => {
  const existing = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!existing) return res.status(404).json({ error: 'Not found' });

  const product = await prisma.product.update({
    where: { id: req.params.id },
    data: { listed: false, status: 'ARCHIVED' },
  });

  res.json(productToClient(product));
});

router.get('/:id/preview-price', requireAdmin, async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product) return res.status(404).json({ error: 'Not found' });
  const settings = await getSettings();
  res.json({ azn: finalPrice(product, settings.exchangeRate) });
});

export default router;
