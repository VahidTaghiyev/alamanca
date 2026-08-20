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
    perfumes.filter((p) => p.id !== currentId).map((p) => p.slug?.toLowerCase()).filter(Boolean),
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
