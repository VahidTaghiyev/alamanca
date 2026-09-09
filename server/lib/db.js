import { PrismaClient } from '@prisma/client';
import crypto from 'crypto';

export const prisma = new PrismaClient();

export function finalPrice(product, rate) {
  const base = Number(product.usd) * Number(rate);
  return product.mType === 'flat' ? base + Number(product.mVal) : base * (1 + Number(product.mVal) / 100);
}

export function formatDateLabel(d = new Date()) {
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

export function etaWindow(from = new Date()) {
  const etaFrom = new Date(from.getTime() + 14 * 86400000);
  const etaTo = new Date(from.getTime() + 18 * 86400000);
  return `${formatDateLabel(etaFrom)} – ${formatDateLabel(etaTo)}`;
}

export function formatBrand(str) {
  if (!str) return '';
  const minorWords = new Set(['de', 'di', 'la', 'du', 'et', 'and', 'of', 'in', 'von', 'van']);
  return String(str)
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .map((word, index) => {
      if (!word) return '';
      if (index > 0 && minorWords.has(word)) return word;
      return word
        .split('-')
        .map((sub) => {
          return sub
            .split(/['’]/)
            .map((part) => (part ? part.charAt(0).toUpperCase() + part.slice(1) : ''))
            .join("'");
        })
        .join('-');
    })
    .join(' ');
}

export function productToClient(p) {
  let notes = { top: [], heart: [], base: [] };
  try {
    notes = typeof p.notes === 'string' ? JSON.parse(p.notes) : p.notes;
  } catch {
    /* keep default */
  }
  return {
    id: p.id,
    slug: p.slug,
    brand: formatBrand(p.brand),
    name: p.name,
    size: p.size,
    conc: p.conc,
    gender: p.gender,
    usd: Number(p.usd),
    mType: p.mType,
    mVal: Number(p.mVal),
    joma: p.joma,
    image: p.image,
    stock: p.stock,
    listed: p.listed,
    featured: p.featured,
    desc: [p.descEn, p.descAz],
    description: [p.descEn, p.descAz],
    notes,
    status: p.status === 'ACTIVE' ? 'active' : 'archived',
    createdAt: p.createdAt.toISOString(),
    updatedAt: p.updatedAt.toISOString(),
  };
}

export function orderToClient(o) {
  let items = [];
  try {
    items = typeof o.items === 'string' ? JSON.parse(o.items) : o.items;
  } catch {
    items = [];
  }
  return {
    id: o.id,
    customer: o.customer,
    phone: o.phone,
    email: o.email,
    city: o.city,
    address: o.address,
    items,
    status: o.status,
    paymentStatus: o.paymentStatus,
    paymentRef: o.paymentRef,
    totalAzn: Number(o.totalAzn),
    subtotalAzn: Number(o.subtotalAzn),
    feeAzn: Number(o.feeAzn),
    date: o.dateLabel,
    carrier: o.carrier,
    eta: o.eta,
    note: [o.noteEn, o.noteAz],
    createdAt: o.createdAt.toISOString(),
    paidAt: o.paidAt?.toISOString() || null,
  };
}

export async function getSettings() {
  let settings = await prisma.settings.findUnique({ where: { id: 1 } });
  if (!settings) {
    settings = await prisma.settings.create({
      data: { id: 1, exchangeRate: 1.7, customsShippingFee: 18 },
    });
  }
  return settings;
}

// [1.2] Non-sequential, non-guessable order IDs (defense in depth against IDOR)
export async function nextOrderId() {
  const random = crypto.randomBytes(4).toString('hex').toUpperCase(); // 8 hex chars
  const id = `ALM-${random}`;
  // Extremely unlikely collision, but check just in case
  const existing = await prisma.order.findUnique({ where: { id } });
  if (existing) return nextOrderId(); // retry on collision
  return id;
}
