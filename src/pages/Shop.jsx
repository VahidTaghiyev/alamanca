import { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Breadcrumb, Icon, PillButton, SizeChip } from '../ds/components.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { isActivePerfume, formatBrand } from '../lib/perfumes.js';
import { usePageEnter, useScrollStagger } from '../anim/motion.js';

export function Shop() {
  const { t, lang, products, cardOf, finalPrice, isDesktop, isMobile, addToCart } = useStore();
  const {
    q, gender, setGender, brand, setBrand, sort, setSort,
    loading, filtersOpen, setFiltersOpen, resetFilters,
  } = useUi();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const gridRef = useRef(null);

  usePageEnter(pageRef, []);

  // Archived products stay in admin history but never reach the storefront.
  const listed = useMemo(() => products.filter(isActivePerfume), [products]);

  const [brandSearch, setBrandSearch] = useState('');

  const brandCounts = useMemo(() => {
    const counts = {};
    for (const p of listed) {
      const b = formatBrand(p.brand);
      counts[b] = (counts[b] || 0) + 1;
    }
    return counts;
  }, [listed]);

  const brands = useMemo(() => Object.keys(brandCounts).sort((a, b) => a.localeCompare(b)), [brandCounts]);

  const filteredBrands = useMemo(() => {
    const term = brandSearch.trim().toLowerCase();
    if (!term) return brands;
    return brands.filter((b) => b.toLowerCase().includes(term));
  }, [brands, brandSearch]);

  const list = useMemo(() => {
    const term = q.trim().toLowerCase();
    const selectedBrand = brand.trim().toLowerCase();
    let out = listed.filter((p) => {
      if (gender !== 'all' && p.gender !== gender) return false;
      if (selectedBrand !== 'all' && formatBrand(p.brand).toLowerCase() !== selectedBrand) return false;
      if (term && `${p.brand} ${p.name}`.toLowerCase().indexOf(term) < 0) return false;
      return true;
    });
    if (sort === 'low') out = out.slice().sort((a, b) => finalPrice(a) - finalPrice(b));
    else if (sort === 'high') out = out.slice().sort((a, b) => finalPrice(b) - finalPrice(a));
    else if (sort === 'name') out = out.slice().sort((a, b) => (a.brand + a.name).localeCompare(b.brand + b.name));
    else out = out.slice().sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    return out;
  }, [listed, q, gender, brand, sort, finalPrice]);

  // A stable key that changes only when the user changes filters/search/sort.
  // Resetting visibleCount on this key (rather than on `list` object identity)
  // avoids cascading renders.
  const filterKey = `${q}|${gender}|${brand}|${sort}`;
  const [visibleCount, setVisibleCount] = useState(24);
  const prevFilterKey = useRef(filterKey);
  // eslint-disable-next-line react-compiler/react-compiler
  if (prevFilterKey.current !== filterKey) {
    prevFilterKey.current = filterKey;
    if (visibleCount !== 24) setVisibleCount(24);
  }

  const visibleList = useMemo(() => list.slice(0, visibleCount), [list, visibleCount]);

  useScrollStagger(gridRef, '[data-shop-card]', [visibleList.length, loading]);

  const showGrid = !loading && visibleList.length > 0;
  const noResults = !loading && visibleList.length === 0;
  const showingLabel =
    lang === 'az'
      ? `${visibleList.length} ətir göstərilir (${list.length} məhsuldan)`
      : `Showing ${visibleList.length} of ${list.length} perfumes`;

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
      ref={pageRef}
      style={{
        maxWidth: 1240,
        margin: '0 auto',
        padding: '24px clamp(16px, 6.9vw, 100px) clamp(48px, 6vw, 80px)',
        boxSizing: 'content-box',
      }}
    >
      <Breadcrumb
        items={[
          { label: t.navShop, onClick: () => navigate('/perfumes') },
          t.shopTitle,
        ]}
      />

      <div style={{ display: 'flex', alignItems: 'flex-start', gap: 20, marginTop: 20 }}>
        {isDesktop ? (
          <aside
            style={{
              width: 295,
              flexShrink: 0,
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--ring-card)',
              padding: '20px 24px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 24,
              boxSizing: 'border-box',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span style={{ font: 'var(--type-heading-20)' }}>{t.filters}</span>
              <Icon name="filter-sliders" size={24} color="var(--ink-500)" />
            </div>
            <div style={{ height: 1, background: 'var(--line)' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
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

              {/* Brand Search Bar */}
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
                    height: 38,
                    padding: '0 32px 0 36px',
                    borderRadius: 'var(--radius-pill)',
                    background: 'var(--surface-subtle)',
                    border: '1px solid transparent',
                    font: 'var(--type-caption-tight)',
                    color: 'var(--ink)',
                    boxSizing: 'border-box',
                    outline: 'none',
                    transition: 'border-color 150ms ease',
                  }}
                  onFocus={(e) => {
                    e.currentTarget.style.borderColor = 'var(--ink-300)';
                  }}
                  onBlur={(e) => {
                    e.currentTarget.style.borderColor = 'transparent';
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

              {/* Framed Scrollable Brands List */}
              <div
                style={{
                  border: '1px solid var(--line)',
                  borderRadius: 14,
                  padding: '6px 4px 6px 6px',
                  maxHeight: 220,
                  overflowY: 'auto',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 2,
                  scrollbarWidth: 'thin',
                  scrollbarColor: 'var(--ink-200) transparent',
                }}
              >
                {!brandSearch ? (
                  <button
                    type="button"
                    onClick={() => setBrand('all')}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 8,
                      background: brand === 'all' ? 'var(--surface-subtle)' : 'transparent',
                      border: 0,
                      borderRadius: 8,
                      padding: '7px 10px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      font: brand === 'all' ? 'var(--type-label-sm)' : 'var(--type-link)',
                      color: brand === 'all' ? 'var(--ink)' : 'var(--ink-700)',
                      transition: 'background 120ms ease, color 120ms ease',
                    }}
                  >
                    <span>{t.all}</span>
                    <span style={{ font: 'var(--type-caption-tight)', color: 'var(--ink-500)' }}>
                      {listed.length}
                    </span>
                  </button>
                ) : null}

                {filteredBrands.map((b) => {
                  const isSelected = brand.trim().toLowerCase() === b.toLowerCase();
                  return (
                    <button
                      key={b}
                      type="button"
                      onClick={() => setBrand(isSelected ? 'all' : b)}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: 8,
                        background: isSelected ? 'var(--surface-subtle)' : 'transparent',
                        border: 0,
                        borderRadius: 8,
                        padding: '7px 10px',
                        cursor: 'pointer',
                        textAlign: 'left',
                        font: isSelected ? 'var(--type-label-sm)' : 'var(--type-link)',
                        color: isSelected ? 'var(--ink)' : 'var(--ink-700)',
                        transition: 'background 120ms ease, color 120ms ease',
                      }}
                    >
                      <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {formatBrand(b)}
                      </span>
                      <span style={{ font: 'var(--type-caption-tight)', color: 'var(--ink-500)', flexShrink: 0 }}>
                        {brandCounts[b] || 0}
                      </span>
                    </button>
                  );
                })}

                {filteredBrands.length === 0 ? (
                  <div style={{ padding: '16px 8px', textAlign: 'center', color: 'var(--ink-500)', font: 'var(--type-caption-tight)' }}>
                    {t.noBrandsFound || 'No brands match'}
                  </div>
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
                  height: 44,
                  padding: '0 16px',
                  border: 0,
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--surface-subtle)',
                  font: 'var(--type-link)',
                  color: 'var(--ink)',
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

            <PillButton tone="secondary" size="md" block onClick={resetFilters}>
              {t.reset}
            </PillButton>
          </aside>
        ) : null}

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <h1 style={{ margin: 0, font: 'var(--type-heading-24)', fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>
                {t.shopTitle}
              </h1>
              <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{showingLabel}</span>
            </div>
            {isMobile ? (
              <button
                type="button"
                onClick={() => setFiltersOpen(!filtersOpen)}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 8,
                  padding: '12px 18px',
                  border: 0,
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--surface-subtle)',
                  font: 'var(--type-label-sm)',
                  cursor: 'pointer',
                }}
              >
                <Icon name="filter-sliders" size={18} />
                {t.filters}
              </button>
            ) : null}
          </div>

          {loading ? (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(238px, 1fr))',
                gap: 20,
                marginTop: 24,
              }}
            >
              {[1, 2, 3, 4, 5, 6].map((s) => (
                <div key={s} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <div
                    style={{
                      width: '100%',
                      height: 298,
                      borderRadius: 'var(--radius-card)',
                      background:
                        'linear-gradient(90deg, rgb(240,238,237) 0%, rgb(247,246,245) 50%, rgb(240,238,237) 100%)',
                      backgroundSize: '800px 100%',
                      animation: 'shimmer 1.2s linear infinite',
                    }}
                  />
                  <div style={{ width: '40%', height: 12, borderRadius: 6, background: 'var(--ink-100)' }} />
                  <div style={{ width: '80%', height: 18, borderRadius: 6, background: 'var(--ink-100)' }} />
                  <div style={{ width: '30%', height: 20, borderRadius: 6, background: 'var(--ink-100)' }} />
                </div>
              ))}
            </div>
          ) : null}

          {showGrid ? (
            <div
              ref={gridRef}
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(238px, 1fr))',
                gap: '20px 20px',
                marginTop: 24,
              }}
            >
              {visibleList.map((p) => {
                const card = cardOf(p);
                return (
                  <div key={p.id} data-shop-card style={{ display: 'flex', flexDirection: 'column', gap: 14, contentVisibility: 'auto', containIntrinsicSize: '238px 400px' }}>
                    <button
                      type="button"
                      onClick={() => navigate(`/perfumes/${p.slug}`)}
                      style={{
                        position: 'relative',
                        width: '100%',
                        height: 298,
                        border: 0,
                        padding: 0,
                        cursor: 'pointer',
                        borderRadius: 'var(--radius-card)',
                        overflow: 'hidden',
                        background: 'var(--surface-product)',
                        display: 'block',
                      }}
                    >
                      <ProductImage product={p} variant="card" />
                      <span
                        style={{
                          position: 'absolute',
                          top: 12,
                          left: 12,
                          display: 'inline-flex',
                          alignItems: 'center',
                          padding: '6px 12px',
                          borderRadius: 'var(--radius-pill)',
                          background: 'var(--white)',
                          font: 'var(--type-caption-tight)',
                          color: 'var(--ink)',
                        }}
                      >
                        {card.genderLabel}
                      </span>
                    </button>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <span
                        style={{
                          font: 'var(--type-caption-tight)',
                          color: 'var(--ink-500)',
                          letterSpacing: '0.4px',
                        }}
                      >
                        {card.brand}
                      </span>
                      <button
                        type="button"
                        onClick={() => navigate(`/perfumes/${p.slug}`)}
                        style={{
                          background: 'none',
                          border: 0,
                          padding: 0,
                          cursor: 'pointer',
                          textAlign: 'left',
                          font: 'var(--type-name-20)',
                          color: 'var(--ink)',
                        }}
                      >
                        {card.name}
                      </button>
                      <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{card.sizeLine}</span>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                        <span style={{ font: 'var(--type-price)' }}>{card.priceLabel}</span>
                        <span style={{ font: 'var(--type-caption-tight)', color: card.stockColor }}>{card.stockLabel}</span>
                      </div>
                      <div style={{ marginTop: 6 }}>
                        <PillButton
                          size="md"
                          tone={card.ctaTone}
                          block
                          disabled={card.outOfStock}
                          style={card.ctaStyle || undefined}
                          onClick={() => {
                            if (!card.outOfStock) addToCart(p.id, 1);
                          }}
                        >
                          {card.ctaLabel}
                        </PillButton>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : null}

          {showGrid && visibleList.length < list.length ? (
            <div style={{ display: 'flex', justifyContent: 'center', marginTop: 40 }}>
              <PillButton size="md" tone="secondary" onClick={() => setVisibleCount((c) => c + 24)}>
                Load More
              </PillButton>
            </div>
          ) : null}

          {noResults ? (
            <div
              style={{
                marginTop: 24,
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--ring-card)',
                padding: 'clamp(40px, 7vw, 80px) 24px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 14,
                textAlign: 'center',
              }}
            >
              <span style={{ font: 'var(--type-heading-24)', fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>
                {t.noResT}
              </span>
              <span style={{ font: 'var(--type-body)', color: 'var(--ink-700)', maxWidth: 360 }}>{t.noResD}</span>
              <div style={{ marginTop: 10 }}>
                <PillButton tone="secondary" size="md" onClick={resetFilters}>
                  {t.reset}
                </PillButton>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </div>
  );
}
