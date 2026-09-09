import { Router } from 'express';
import fs from 'fs';
import path from 'path';
import { prisma, productToClient, getSettings, finalPrice, formatBrand } from '../lib/db.js';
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

// [3.x] Require explicit confirmation to prevent accidental catalog wipe
router.delete('/erase', requireAdmin, async (req, res) => {
  if (req.query.confirm !== 'yes') {
    return res.status(400).json({ error: 'Add ?confirm=yes to confirm deletion of ALL products' });
  }
  try {
    const result = await prisma.product.deleteMany({});
    res.json({ success: true, count: result.count });
  } catch (err) {
    console.error('Failed to erase products:', err);
    res.status(500).json({ error: 'Failed to erase products' });
  }
});

router.post('/erase', requireAdmin, async (req, res) => {
  if (req.query.confirm !== 'yes' && req.body?.confirm !== 'yes') {
    return res.status(400).json({ error: 'Add confirm=yes to confirm deletion of ALL products' });
  }
  try {
    const result = await prisma.product.deleteMany({});
    res.json({ success: true, count: result.count });
  } catch (err) {
    console.error('Failed to erase products:', err);
    res.status(500).json({ error: 'Failed to erase products' });
  }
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

router.post('/sync', requireAdmin, async (req, res) => {
  try {
    const catalogPath = path.join(process.cwd(), 'data', 'catalog.json');
    if (!fs.existsSync(catalogPath)) {
      return res.status(404).json({ error: 'catalog.json not found' });
    }
    const data = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));
    const items = data.products || [];

    const allProducts = await prisma.product.findMany();
    const existingById = new Map(allProducts.map(p => [p.id, p]));
    const existingByName = new Map(allProducts.map(p => [`${p.brand.toLowerCase()} - ${p.name.toLowerCase()}`, p]));

    let added = 0;
    let updated = 0;

    for (const item of items) {
      if (!item.sku || !item.name) continue;
      
      const price = item.pricing?.final_price || item.pricing?.sale_price || item.pricing?.retail_price || 0;
      const brand = formatBrand(item.brand || 'Unknown');
      const name = item.name;
      const sku = item.sku;
      const type = item.type || 'EDP';
      
      let existing = existingById.get(sku);
      if (!existing) {
        existing = existingByName.get(`${brand.toLowerCase()} - ${name.toLowerCase()}`);
      }

      if (existing) {
        await prisma.product.update({
          where: { id: existing.id },
          data: {
            usd: price,
            brand,
            name,
            conc: type
          }
        });
        updated++;
      } else {
        const slug = buildUniqueSlug(name, Array.from(existingById.values()), sku);
        const newProduct = await prisma.product.create({
          data: {
            id: sku,
            slug,
            brand,
            name,
            size: '100 ml',
            conc: type,
            gender: 'unisex',
            usd: price,
            mType: 'percent',
            mVal: 20,
            joma: '',
            image: '',
            stock: 'in',
            listed: true,
            featured: false,
            descEn: '',
            descAz: '',
            notes: JSON.stringify({ top: [], heart: [], base: [] }),
            status: 'ACTIVE'
          }
        });
        existingById.set(sku, newProduct);
        added++;
      }
    }
    
    res.json({ success: true, added, updated });
  } catch (err) {
    console.error('Sync error:', err);
    res.status(500).json({ error: 'Sync failed' });
  }
});

export default router;
