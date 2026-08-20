import { useMemo, useRef } from 'react';
import { Icon, PillButton, SizeChip } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { isActivePerfume } from '../lib/perfumes.js';
import { useOverlayEnter } from '../anim/motion.js';

export function FiltersSheet() {
  const { t, products } = useStore();
  const { gender, setGender, brand, setBrand, sort, setSort, filtersOpen, setFiltersOpen, resetFilters } = useUi();
  const overlayRef = useRef(null);
  useOverlayEnter(overlayRef, filtersOpen);

  const brands = useMemo(
    () => Array.from(new Set(products.filter(isActivePerfume).map((p) => p.brand))).sort(),
    [products],
  );

  if (!filtersOpen) return null;

  const genders = [
    ['all', t.all],
    ['men', t.men],
    ['women', t.women],
    ['unisex', t.unisex],
  ];
  const sortOpts = [
    { v: 'featured', label: t.sortFeat },
    { v: 'low', label: t.sortLow },
    { v: 'high', label: t.sortHigh },
    { v: 'name', label: t.sortName },
  ];

  return (
    <div
      ref={overlayRef}
      onClick={() => setFiltersOpen(false)}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 70,
        background: 'rgba(0,0,0,0.45)',
        display: 'flex',
        alignItems: 'flex-end',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--white)',
          width: '100%',
          borderRadius: '20px 20px 0 0',
          padding: '20px 20px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          maxHeight: '86vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ font: 'var(--type-heading-20)' }}>{t.filters}</span>
          <button
            type="button"
            onClick={() => setFiltersOpen(false)}
            aria-label="Close"
            style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', display: 'inline-flex', color: 'var(--ink-500)' }}
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <div style={{ height: 1, background: 'var(--line)' }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ font: 'var(--type-label)' }}>{t.gender}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {genders.map(([v, label]) => (
              <SizeChip key={v} size="sm" selected={gender === v} onClick={() => setGender(v)}>
                {label}
              </SizeChip>
            ))}
          </div>
        </div>

        <div style={{ height: 1, background: 'var(--line)' }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ font: 'var(--type-label)' }}>{t.brand}</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {[{ label: t.all, v: 'all' }, ...brands.map((b) => ({ label: b, v: b }))].map((o) => (
              <SizeChip key={o.v} size="sm" selected={brand === o.v} onClick={() => setBrand(o.v)}>
                {o.label}
              </SizeChip>
            ))}
          </div>
        </div>

        <div style={{ height: 1, background: 'var(--line)' }} />

        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
          <span style={{ font: 'var(--type-label)' }}>{t.sort}</span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            style={{
              appearance: 'none',
              width: '100%',
              height: 48,
              padding: '0 16px',
              boxSizing: 'border-box',
              border: 0,
              borderRadius: 'var(--radius-pill)',
              background: 'var(--surface-subtle)',
              font: 'var(--type-link)',
              cursor: 'pointer',
            }}
          >
            {sortOpts.map((s) => (
              <option key={s.v} value={s.v}>
                {s.label}
              </option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <PillButton tone="secondary" size="md" block onClick={resetFilters}>
            {t.reset}
          </PillButton>
          <PillButton size="md" block onClick={() => setFiltersOpen(false)}>
            {t.apply}
          </PillButton>
        </div>
      </div>
    </div>
  );
}
