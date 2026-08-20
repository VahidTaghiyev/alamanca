import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';
import { SEED } from '../src/data/seed.js';
import { buildUniqueSlug } from '../server/lib/slug.js';

const prisma = new PrismaClient();

async function main() {
  await prisma.settings.upsert({
    where: { id: 1 },
    create: { id: 1, exchangeRate: 1.7, customsShippingFee: 18 },
    update: {},
  });

  const email = (process.env.ADMIN_EMAIL || 'alamanca@admin.az').toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'adminaz';
  const name = process.env.ADMIN_NAME || 'alamanca admin';
  const passwordHash = await bcrypt.hash(password, 12);

  await prisma.adminUser.upsert({
    where: { email },
    create: { email, passwordHash, name, role: 'admin' },
    update: { passwordHash, name },
  });

  const slugs = [];
  for (const p of SEED.products) {
    const slug = buildUniqueSlug(p.name, slugs.map((s) => ({ id: p.id, slug: s })), p.id);
    slugs.push(slug);
    const desc = p.desc || ['', ''];

    await prisma.product.upsert({
      where: { id: p.id },
      create: {
        id: p.id,
        slug,
        brand: p.brand,
        name: p.name,
        size: p.size,
        conc: p.conc,
        gender: p.gender,
        usd: p.usd,
        mType: p.mType,
        mVal: p.mVal,
        joma: p.joma || '',
        image: p.image || '',
        stock: p.stock,
        listed: p.listed !== false,
        featured: !!p.featured,
        descEn: desc[0] || '',
        descAz: desc[1] || desc[0] || '',
        notes: JSON.stringify({ top: [], heart: [], base: [] }),
        status: p.listed === false ? 'ARCHIVED' : 'ACTIVE',
      },
      update: {
        slug,
        brand: p.brand,
        name: p.name,
        usd: p.usd,
        mType: p.mType,
        mVal: p.mVal,
        stock: p.stock,
        listed: p.listed !== false,
        featured: !!p.featured,
        descEn: desc[0] || '',
        descAz: desc[1] || desc[0] || '',
      },
    });
  }

  for (const o of SEED.orders) {
    const subtotal = o.items.reduce((sum, [id, qty]) => {
      const p = SEED.products.find((x) => x.id === id);
      if (!p) return sum;
      const base = p.usd * 1.7;
      const unit = p.mType === 'flat' ? base + p.mVal : base * (1 + p.mVal / 100);
      return sum + unit * qty;
    }, 0);

    await prisma.order.upsert({
      where: { id: o.id },
      create: {
        id: o.id,
        customer: o.customer,
        phone: o.phone,
        email: `${o.id.toLowerCase()}@demo.az`,
        city: o.city,
        address: o.address,
        items: JSON.stringify(o.items),
        status: o.status,
        paymentStatus: 'paid',
        paymentRef: `seed-${o.id}`,
        subtotalAzn: subtotal,
        feeAzn: 18,
        totalAzn: subtotal + 18,
        carrier: o.carrier || '',
        eta: o.eta || '',
        noteEn: o.note[0] || '',
        noteAz: o.note[1] || o.note[0] || '',
        dateLabel: o.date,
        paidAt: new Date(),
      },
      update: {
        status: o.status,
        carrier: o.carrier || '',
        eta: o.eta || '',
        noteEn: o.note[0] || '',
        noteAz: o.note[1] || o.note[0] || '',
      },
    });
  }

  console.log('Seed complete:', SEED.products.length, 'products,', SEED.orders.length, 'orders');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
