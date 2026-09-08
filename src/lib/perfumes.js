export const PERFUME_STATUS = {
  ACTIVE: 'active',
  ARCHIVED: 'archived',
};

const STOCK_QUANTITY = {
  in: 10,
  low: 3,
  out: 0,
};

export function slugify(value) {
  const slug = String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'perfume';
}

export function buildUniqueSlug(name, perfumes = [], currentId = null) {
  const base = slugify(name);
  const taken = new Set(
    perfumes
      .filter((p) => p.id !== currentId)
      .map((p) => p.slug)
      .filter(Boolean)
      .map((slug) => slug.toLowerCase()),
  );

  if (!taken.has(base)) return base;

  let suffix = 2;
  let candidate = `${base}-${suffix}`;
  while (taken.has(candidate)) {
    suffix += 1;
    candidate = `${base}-${suffix}`;
  }
  return candidate;
}

function statusOf(product) {
  if (product.status === PERFUME_STATUS.ARCHIVED) return PERFUME_STATUS.ARCHIVED;
  if (product.status === PERFUME_STATUS.ACTIVE) return PERFUME_STATUS.ACTIVE;
  return product.listed === false ? PERFUME_STATUS.ARCHIVED : PERFUME_STATUS.ACTIVE;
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

export function normalizePerfumeRecord(product, slugSource = []) {
  const now = new Date().toISOString();
  const images = Array.isArray(product.images)
    ? product.images.filter(Boolean)
    : product.image
      ? [product.image]
      : [];
  const sizeOptions = Array.isArray(product.sizeOptions) && product.sizeOptions.length ? product.sizeOptions : [product.size || '100 ml'];
  const status = statusOf(product);

  return {
    ...product,
    brand: formatBrand(product.brand),
    slug: product.slug ? slugify(product.slug) : buildUniqueSlug(product.name, slugSource, product.id),
    description: product.description || product.desc || '',
    notes: product.notes || { top: [], heart: [], base: [] },
    price: Number(product.price ?? product.usd ?? 0),
    sizeOptions,
    stockQuantity: Number.isFinite(Number(product.stockQuantity))
      ? Number(product.stockQuantity)
      : STOCK_QUANTITY[product.stock] ?? STOCK_QUANTITY.in,
    images,
    image: product.image || images[0] || '',
    status,
    listed: status === PERFUME_STATUS.ACTIVE && product.listed !== false,
    createdAt: product.createdAt || now,
    updatedAt: product.updatedAt || now,
  };
}

export function normalizePerfumes(products) {
  return products.reduce((acc, product) => {
    const normalized = normalizePerfumeRecord(product, acc);
    acc.push(normalized);
    return acc;
  }, []);
}

export function isActivePerfume(product) {
  return product?.status === PERFUME_STATUS.ACTIVE && product.listed !== false;
}

export function findPerfumeBySlug(products, slug) {
  return products.find((p) => p.slug === slug);
}

export function triggerPerfumeRevalidation(paths = []) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('alamanca:perfumes-revalidated', { detail: { paths } }));
}
