import { useMemo, useRef, useState } from 'react';
import { Icon, PillButton, SizeChip } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { isActivePerfume, formatBrand } from '../lib/perfumes.js';
import { useOverlayEnter } from '../anim/motion.js';

export function FiltersSheet() {
  const { t, products } = useStore();
  const { gender, setGender, brand, setBrand, sort, setSort, filtersOpen, setFiltersOpen, resetFilters } = useUi();
  const overlayRef = useRef(null);
  useOverlayEnter(overlayRef, filtersOpen);

  const [brandSearch, setBrandSearch] = useState('');

  const brands = useMemo(
    () => Array.from(new Set(products.filter(isActivePerfume).map((p) => formatBrand(p.brand)))).sort((a, b) => a.localeCompare(b)),
    [products],
  );

  const filteredBrands = useMemo(() => {
    const term = brandSearch.trim().toLowerCase();
    if (!term) return brands;
    return brands.filter((b) => b.toLowerCase().includes(term));
  }, [brands, brandSearch]);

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

        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ font: 'var(--type-label)' }}>{t.brand}</span>
            {brand !== 'all' ? (
              <button
                type="button"
                onClick={() => setBrand('all')}
                style={{
                  background: 'none',
                  border: 0,
                  padding: 0,
                  cursor: 'pointer',
                  font: 'var(--type-caption-tight)',
                  color: 'var(--ink-500)',
                  textDecoration: 'underline',
                }}
              >
                {t.clearFilter || 'Clear'}
              </button>
            ) : null}
          </div>

          {/* Search bar inside brands box */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
            }}
          >
            <span
              style={{
                position: 'absolute',
                left: 12,
                pointerEvents: 'none',
                display: 'flex',
                alignItems: 'center',
                color: 'var(--ink-500)',
              }}
            >
              <Icon name="search" size={16} />
            </span>
            <input
              type="text"
              value={brandSearch}
              onChange={(e) => setBrandSearch(e.target.value)}
              placeholder={t.searchBrands || 'Search brands...'}
              style={{
                width: '100%',
                height: 40,
                padding: '0 32px 0 36px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--surface-subtle)',
                border: '1px solid transparent',
                font: 'var(--type-caption-tight)',
                color: 'var(--ink)',
                boxSizing: 'border-box',
                outline: 'none',
              }}
            />
            {brandSearch ? (
              <button
                type="button"
                onClick={() => setBrandSearch('')}
                aria-label="Clear brand search"
                style={{
                  position: 'absolute',
                  right: 10,
                  background: 'none',
                  border: 0,
                  padding: 4,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  color: 'var(--ink-500)',
                }}
              >
                <Icon name="close" size={12} />
              </button>
            ) : null}
          </div>

          {/* Framed scrollable chips container */}
          <div
            style={{
              border: '1px solid var(--line)',
              borderRadius: 14,
              padding: 10,
              maxHeight: 180,
              overflowY: 'auto',
              display: 'flex',
              flexWrap: 'wrap',
              gap: 8,
              alignContent: 'flex-start',
              scrollbarWidth: 'thin',
              scrollbarColor: 'var(--ink-200) transparent',
            }}
          >
            {!brandSearch ? (
              <SizeChip size="sm" selected={brand === 'all'} onClick={() => setBrand('all')}>
                {t.all}
              </SizeChip>
            ) : null}
            {filteredBrands.map((b) => (
              <SizeChip
                key={b}
                size="sm"
                selected={brand.trim().toLowerCase() === b.toLowerCase()}
                onClick={() => setBrand(brand.trim().toLowerCase() === b.toLowerCase() ? 'all' : b)}
              >
                {b}
              </SizeChip>
            ))}
            {filteredBrands.length === 0 ? (
              <span style={{ font: 'var(--type-caption-tight)', color: 'var(--ink-500)', padding: 4 }}>
                {t.noBrandsFound || 'No brands match'}
              </span>
            ) : null}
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
