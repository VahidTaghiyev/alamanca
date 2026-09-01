const fs = require('fs');

let content = fs.readFileSync('server/routes/products.js', 'utf8');

if (!content.includes('import fs')) {
  content = content.replace("import { Router } from 'express';", "import { Router } from 'express';\nimport fs from 'fs';\nimport path from 'path';");
}

const syncCode = `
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
    const existingByName = new Map(allProducts.map(p => [\`\${p.brand.toLowerCase()} - \${p.name.toLowerCase()}\`, p]));

    let added = 0;
    let updated = 0;

    for (const item of items) {
      if (!item.sku || !item.name) continue;
      
      const price = item.pricing?.final_price || item.pricing?.sale_price || item.pricing?.retail_price || 0;
      const brand = item.brand || 'Unknown';
      const name = item.name;
      const sku = item.sku;
      const type = item.type || 'EDP';
      
      let existing = existingById.get(sku);
      if (!existing) {
        existing = existingByName.get(\`\${brand.toLowerCase()} - \${name.toLowerCase()}\`);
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
`;

content = content.replace('export default router;', syncCode);

fs.writeFileSync('server/routes/products.js', content);
console.log('patched');
