import { useRef, useState } from 'react';
import { Icon, PillButton } from '../../ds/components.jsx';
import { ProductImage } from '../../components/ProductImage.jsx';
import { useStore } from '../../store/StoreContext.jsx';
import { isActivePerfume, PERFUME_STATUS, triggerPerfumeRevalidation } from '../../lib/perfumes.js';
import { useOverlayEnter } from '../../anim/motion.js';

const BLANK = {
  name: '',
  brand: '',
  size: '100 ml',
  conc: 'EDP',
  image: '',
  joma: '',
  usd: '',
  mType: 'percent',
  mVal: '20',
  gender: 'unisex',
  desc: '',
  stock: 'in',
  listed: true,
  featured: false,
};

const fieldBase = {
  height: 44,
  padding: '0 16px',
  boxSizing: 'border-box',
  border: 0,
  borderRadius: 'var(--radius-pill)',
  background: 'var(--surface-subtle)',
  font: 'var(--type-meta-tight)',
  color: 'var(--ink)',
};

export function Products() {
  const { t, lang, products, money, finalPrice, rate, isDesktop, isMobile, toastKey, saveProduct, archiveProduct, unarchiveProduct, syncCatalog, eraseProducts } = useStore();
  const [section, setSection] = useState('active');
  const [formOpen, setFormOpen] = useState(false);
  const [formId, setFormId] = useState(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isErasing, setIsErasing] = useState(false);
  const [form, setForm] = useState(BLANK);
  const formRef = useRef(null);
  useOverlayEnter(formRef, formOpen);

  const activeProducts = products.filter(isActivePerfume);
  const hiddenProducts = products.filter((p) => !isActivePerfume(p));
  const currentProducts = section === 'active' ? activeProducts : hiddenProducts;

  const set = (k, v) => setForm((prev) => ({ ...prev, [k]: v }));

  const scrollToForm = () => {
    setTimeout(() => {
      if (formRef.current) {
        formRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }, 50);
  };

  const openNew = () => {
    setForm({ ...BLANK, listed: section === 'active' });
    setFormId(null);
    setFormOpen(true);
    scrollToForm();
  };

  const openEdit = (p) => {
    setForm({
      name: p.name,
      brand: p.brand,
      size: p.size,
      conc: p.conc,
      image: p.image || '',
      joma: p.joma || `jomashop.com/${p.id}`,
      usd: String(p.usd),
      mType: p.mType,
      mVal: String(p.mVal),
      gender: p.gender,
      desc: p.desc?.[0] || '',
      stock: p.stock,
      listed: isActivePerfume(p),
      featured: !!p.featured,
    });
    setFormId(p.id);
    setFormOpen(true);
    scrollToForm();
  };

  const save = async () => {
    if (!form.name.trim() || !form.brand.trim() || !form.usd) return;
    const existing = formId ? products.find((p) => p.id === formId) : null;
    const desc =
      existing && existing.desc && existing.desc[0] === form.desc
        ? existing.desc
        : [form.desc || '', form.desc || ''];
    const now = new Date().toISOString();
    const image = form.image.trim();
    const active = !!form.listed;
    const rec = {
      id: formId || `p${Date.now() % 100000}`,
      brand: form.brand.trim(),
      name: form.name.trim(),
      size: form.size || '100 ml',
      conc: form.conc,
      gender: form.gender,
      usd: Number(form.usd),
      mType: form.mType,
      mVal: Number(form.mVal) || 0,
      stock: form.stock,
      image,
      joma: form.joma.trim(),
      listed: active,
      status: active ? PERFUME_STATUS.ACTIVE : PERFUME_STATUS.ARCHIVED,
      featured: !!form.featured,
      desc,
      notes: existing?.notes || { top: [], heart: [], base: [] },
      createdAt: existing?.createdAt || now,
      updatedAt: now,
    };
    await saveProduct(rec, formId);
    triggerPerfumeRevalidation(['/perfumes', rec.slug ? `/perfumes/${rec.slug}` : null].filter(Boolean));
    setFormOpen(false);
    setFormId(null);
    toastKey('toastSaved');
  };

  const hide = async (id) => {
    const product = products.find((p) => p.id === id);
    await archiveProduct(id);
    triggerPerfumeRevalidation(['/perfumes', product?.slug ? `/perfumes/${product.slug}` : null].filter(Boolean));
    toastKey('toastHidden');
  };

  const restore = async (id) => {
    const product = products.find((p) => p.id === id);
    await unarchiveProduct(id);
    triggerPerfumeRevalidation(['/perfumes', product?.slug ? `/perfumes/${product.slug}` : null].filter(Boolean));
    toastKey('toastRestored');
  };

  const eraseDb = async () => {
    const confirmMsg =
      t.apEraseDbConfirm ||
      'Are you sure you want to completely erase the fragrance database? All fragrances will be permanently deleted.';
    if (!window.confirm(confirmMsg)) return;
    setIsErasing(true);
    try {
      const res = await eraseProducts();
      triggerPerfumeRevalidation(['/perfumes']);
      toastKey('toastDatabaseErased');
      alert(`Fragrance database erased! (${res?.count ?? 0} fragrances deleted)`);
    } catch (err) {
      alert('Failed to erase fragrance database: ' + (err.message || 'Unknown error'));
    } finally {
      setIsErasing(false);
    }
  };

  const previewPrice = money(
    finalPrice({ usd: Number(form.usd) || 0, mType: form.mType, mVal: Number(form.mVal) || 0 }),
  );

  const formSections = [
    {
      title: t.fBasics,
      fields: [
        { label: t.fName, ph: 'Aventus', type: 'text', span: 'auto', k: 'name' },
        { label: t.fBrand, ph: 'Creed', type: 'text', span: 'auto', k: 'brand' },
        { label: t.fSize, ph: '100 ml', type: 'text', span: 'auto', k: 'size' },
        { label: t.fConc, type: 'select', span: 'auto', k: 'conc', options: ['EDP', 'EDT', 'Parfum', 'Cologne'] },
      ],
    },
    {
      title: t.fSourcing,
      fields: [
        { label: t.fJomaUrl, ph: 'jomashop.com/creed-aventus', type: 'text', span: '1 / -1', k: 'joma' },
        { label: t.fImage, ph: 'https://...', type: 'text', span: '1 / -1', k: 'image', hint: t.fImageHint, preview: true },
      ],
    },
    {
      title: t.fPricing,
      fields: [
        { label: t.fUsd, ph: '319', type: 'text', span: 'auto', k: 'usd' },
        {
          label: t.fMarkupType,
          type: 'select',
          span: 'auto',
          k: 'mType',
          options: [
            { v: 'percent', label: t.mPercent },
            { v: 'flat', label: t.mFlat },
          ],
        },
        {
          label: t.fMarkupVal,
          ph: '18',
          type: 'text',
          span: 'auto',
          k: 'mVal',
          hint: form.usd ? `${lang === 'az' ? 'Son qiymət: ' : 'Final price: '}${previewPrice}` : '',
        },
      ],
    },
    {
      title: t.fDetails,
      fields: [
        {
          label: t.fGender,
          type: 'select',
          span: 'auto',
          k: 'gender',
          options: [
            { v: 'men', label: t.men },
            { v: 'women', label: t.women },
            { v: 'unisex', label: t.unisex },
          ],
        },
        {
          label: t.fStock,
          type: 'select',
          span: 'auto',
          k: 'stock',
          options: [
            { v: 'in', label: t.inStock },
            { v: 'low', label: t.lowStock },
            { v: 'out', label: t.outStock },
          ],
        },
        {
          label: t.fListed,
          type: 'bool',
          span: 'auto',
          k: 'listed',
          hint: t.fListedHint,
        },
        {
          label: t.fFeatured,
          type: 'bool',
          span: 'auto',
          k: 'featured',
          hint: t.fFeaturedHint,
        },
        {
          label: t.fDesc,
          ph: lang === 'az' ? 'Qısa təsvir...' : 'Short description...',
          type: 'area',
          span: '1 / -1',
          k: 'desc',
        },
      ],
    },
  ];

  const countLine =
    section === 'active'
      ? `${activeProducts.length}${lang === 'az' ? ' aktiv məhsul · ' : ' active products · '}${activeProducts.filter((p) => p.stock !== 'out').length
      }${lang === 'az' ? ' mövcud' : ' in stock'}`
      : `${hiddenProducts.length}${lang === 'az' ? ' gizli məhsul' : ' hidden products'}`;

  const cols = [t.colImage, t.colProduct, t.colSize, t.colJoma, t.colMarkup, t.colFinal, t.colStock, t.colActions].map(
    (label, i) => ({ label, align: i >= 3 && i <= 5 ? 'right' : i === 6 ? 'center' : 'left' }),
  );

  const rowOf = (p) => ({
    genderLabel: t[p.gender === 'men' ? 'men' : p.gender === 'women' ? 'women' : 'unisex'],
    usdLabel: `$${p.usd}`,
    markupLabel: p.mType === 'flat' ? `+${p.mVal} ₼` : `+${p.mVal}%`,
    priceLabel: money(finalPrice(p)),
    stockLabel: t[p.stock === 'in' ? 'inStock' : p.stock === 'low' ? 'lowStock' : 'outStock'],
    stockBg: p.stock === 'out' ? 'var(--surface-subtle)' : p.stock === 'low' ? 'var(--sale-tint)' : 'var(--ink-100)',
    stockFg: p.stock === 'out' ? 'var(--ink-500)' : p.stock === 'low' ? 'var(--sale)' : 'var(--ink)',
  });

  const grid = '56px 2.2fr 0.8fr 0.9fr 0.9fr 1fr 1fr 92px';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <span style={{ font: 'var(--type-heading-20)' }}>{t.apTitle}</span>
          <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{countLine}</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <PillButton
            size="md"
            tone={section === 'active' ? 'primary' : 'secondary'}
            onClick={() => setSection('active')}
          >
            {t.apActiveTab} ({activeProducts.length})
          </PillButton>
          <PillButton
            size="md"
            tone={section === 'hidden' ? 'primary' : 'secondary'}
            onClick={() => setSection('hidden')}
          >
            {t.apHiddenTab} ({hiddenProducts.length})
          </PillButton>
          <PillButton size="md" onClick={async () => {
            setIsSyncing(true);
            try {
              const res = await syncCatalog();
              toastKey('toastSettings'); // we can use generic success toast or alert
              alert(`Sync complete! Added: ${res.added}, Updated: ${res.updated}`);
            } catch (err) {
              alert('Sync failed: ' + err.message);
            }
            setIsSyncing(false);
          }} disabled={isSyncing || isErasing}>
            {isSyncing ? 'Syncing...' : 'Add/Update Fragrances'}
          </PillButton>
          <PillButton
            size="md"
            onClick={eraseDb}
            disabled={isErasing || isSyncing}
            style={{
              color: 'var(--sale)',
              boxShadow: 'inset 0 0 0 1px var(--sale)',
              background: 'transparent',
            }}
          >
            {isErasing ? 'Erasing...' : (t.apEraseDb || 'Erase Database')}
          </PillButton>
          <PillButton size="md" onClick={openNew}>
            {t.apAdd}
          </PillButton>
        </div>
      </div>

      {formOpen ? (
        <div
          ref={formRef}
          style={{
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--ring-card)',
            padding: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 22,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
            <span style={{ font: 'var(--type-heading-20)' }}>{formId ? t.editProduct : t.newProduct}</span>
            <button
              type="button"
              onClick={() => setFormOpen(false)}
              aria-label="Close"
              style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', display: 'inline-flex', color: 'var(--ink-500)' }}
            >
              <Icon name="close" size={20} />
            </button>
          </div>

          {formSections.map((sec) => (
            <div key={sec.title} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span style={{ font: 'var(--type-label)', textTransform: 'uppercase', letterSpacing: '1.4px' }}>
                  {sec.title}
                </span>
                <span style={{ flex: 1, height: 1, background: 'var(--line)' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 16 }}>
                {sec.fields.map((f) => (
                  <label key={f.k} style={{ display: 'flex', flexDirection: 'column', gap: 8, gridColumn: f.span }}>
                    <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{f.label}</span>

                    {f.type === 'text' ? (
                      <input value={form[f.k]} onChange={(e) => set(f.k, e.target.value)} placeholder={f.ph} style={fieldBase} />
                    ) : null}

                    {f.type === 'select' ? (
                      <select
                        value={form[f.k]}
                        onChange={(e) => set(f.k, e.target.value)}
                        style={{ ...fieldBase, appearance: 'none', cursor: 'pointer' }}
                      >
                        {f.options.map((o) => {
                          const v = typeof o === 'string' ? o : o.v;
                          const label = typeof o === 'string' ? o : o.label;
                          return (
                            <option key={v} value={v}>
                              {label}
                            </option>
                          );
                        })}
                      </select>
                    ) : null}

                    {f.type === 'bool' ? (
                      <select
                        value={form[f.k] ? 'yes' : 'no'}
                        onChange={(e) => set(f.k, e.target.value === 'yes')}
                        style={{ ...fieldBase, appearance: 'none', cursor: 'pointer' }}
                      >
                        <option value="yes">{t.yes}</option>
                        <option value="no">{t.no}</option>
                      </select>
                    ) : null}

                    {f.type === 'area' ? (
                      <textarea
                        value={form[f.k]}
                        onChange={(e) => set(f.k, e.target.value)}
                        placeholder={f.ph}
                        rows={3}
                        style={{
                          ...fieldBase,
                          height: 'auto',
                          padding: '12px 16px',
                          borderRadius: 20,
                          lineHeight: '20px',
                          resize: 'vertical',
                        }}
                      />
                    ) : null}

                    {f.hint ? <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{f.hint}</span> : null}

                    {f.preview && form.image ? (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 4 }}>
                        <span
                          style={{
                            position: 'relative',
                            width: 56,
                            height: 72,
                            borderRadius: 8,
                            overflow: 'hidden',
                            background: 'var(--surface-product)',
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                          }}
                        >
                          <ProductImage
                            product={{ image: form.image, brand: form.brand, conc: form.conc, name: form.name }}
                            variant="row"
                          />
                        </span>
                        <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{t.imagePreview}</span>
                      </div>
                    ) : null}
                  </label>
                ))}
              </div>
            </div>
          ))}

          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              paddingTop: 4,
            }}
          >
            <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>
              {form.usd
                ? `$${form.usd} × ${Number(rate).toFixed(2)}${form.mType === 'flat' ? ` + ${form.mVal} ₼` : ` + ${form.mVal}%`
                } = ${previewPrice}`
                : ''}
            </span>
            <div style={{ display: 'flex', gap: 10 }}>
              <PillButton tone="secondary" size="md" onClick={() => setFormOpen(false)}>
                {t.cancel}
              </PillButton>
              <PillButton size="md" onClick={save}>
                {t.save}
              </PillButton>
            </div>
          </div>
        </div>
      ) : null}

      {isDesktop && currentProducts.length > 0 ? (
        <div style={{ borderRadius: 'var(--radius-card)', boxShadow: 'var(--ring-card)', overflow: 'hidden' }}>
          <div style={{ display: 'grid', gridTemplateColumns: grid, gap: 12, padding: '14px 20px', background: 'var(--surface-subtle)' }}>
            {cols.map((c, i) => (
              <span
                key={`${c.label}-${i}`}
                style={{
                  font: 'var(--type-micro)',
                  textTransform: 'uppercase',
                  letterSpacing: '1.3px',
                  color: 'var(--ink-700)',
                  textAlign: c.align,
                }}
              >
                {c.label}
              </span>
            ))}
          </div>
          {currentProducts.map((p) => {
            const r = rowOf(p);
            return (
              <div
                key={p.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: grid,
                  gap: 12,
                  padding: '14px 20px',
                  alignItems: 'center',
                  borderTop: '1px solid var(--line)',
                  opacity: p.listed === false ? 0.7 : 1,
                }}
              >
                <span
                  style={{
                    position: 'relative',
                    width: 40,
                    height: 52,
                    borderRadius: 6,
                    overflow: 'hidden',
                    background: 'var(--surface-product)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ProductImage product={p} variant="row" />
                </span>
                <span style={{ display: 'flex', flexDirection: 'column', gap: 3, minWidth: 0 }}>
                  <span style={{ font: 'var(--type-label-sm)' }}>{p.name}</span>
                  <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>
                    {`${p.brand} · ${r.genderLabel}`}
                    {p.listed === false ? ` · ${t.hiddenLabel}` : ''}
                  </span>
                </span>
                <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{p.size}</span>
                <span style={{ font: 'var(--type-meta-tight)', textAlign: 'right' }}>{r.usdLabel}</span>
                <span style={{ font: 'var(--type-meta-tight)', textAlign: 'right', color: 'var(--ink-700)' }}>
                  {r.markupLabel}
                </span>
                <span style={{ font: 'var(--type-label-sm)', textAlign: 'right' }}>{r.priceLabel}</span>
                <span style={{ textAlign: 'center' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      padding: '5px 10px',
                      borderRadius: 'var(--radius-pill)',
                      font: 'var(--type-caption-tight)',
                      background: r.stockBg,
                      color: r.stockFg,
                    }}
                  >
                    {r.stockLabel}
                  </span>
                </span>
                <span style={{ display: 'flex', gap: 12, justifyContent: 'flex-end', alignItems: 'center' }}>
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    style={{
                      background: 'none',
                      border: 0,
                      padding: 0,
                      cursor: 'pointer',
                      font: 'var(--type-caption-tight)',
                      color: 'var(--ink)',
                      borderBottom: '1px solid var(--ink-300)',
                    }}
                  >
                    {t.apEdit}
                  </button>
                  {isActivePerfume(p) ? (
                    <button
                      type="button"
                      onClick={() => hide(p.id)}
                      aria-label={t.apHide}
                      title={t.apHide}
                      style={{
                        background: 'none',
                        border: 0,
                        padding: 0,
                        cursor: 'pointer',
                        font: 'var(--type-caption-tight)',
                        color: 'var(--sale)',
                        borderBottom: '1px solid var(--sale-tint)',
                      }}
                    >
                      {t.apHide}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => restore(p.id)}
                      aria-label={t.apUnhide}
                      title={t.apUnhide}
                      style={{
                        background: 'none',
                        border: 0,
                        padding: 0,
                        cursor: 'pointer',
                        font: 'var(--type-caption-tight)',
                        color: 'var(--ink-700)',
                        borderBottom: '1px solid var(--ink-300)',
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 4,
                      }}
                    >
                      <Icon name="check" size={14} />
                      {t.apUnhide}
                    </button>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      ) : null}

      {isMobile && currentProducts.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {currentProducts.map((p) => {
            const r = rowOf(p);
            return (
              <div
                key={p.id}
                style={{
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--ring-card)',
                  padding: 16,
                  display: 'flex',
                  gap: 14,
                  opacity: p.listed === false ? 0.7 : 1,
                }}
              >
                <span
                  style={{
                    position: 'relative',
                    width: 48,
                    height: 64,
                    borderRadius: 6,
                    overflow: 'hidden',
                    background: 'var(--surface-product)',
                    flexShrink: 0,
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <ProductImage product={p} variant="rowMobile" />
                </span>
                <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <span style={{ font: 'var(--type-label-sm)' }}>{p.name}</span>
                    <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>
                      {`${p.brand} · ${p.size} · ${r.genderLabel}`}
                      {p.listed === false ? ` · ${t.hiddenLabel}` : ''}
                    </span>
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px 14px' }}>
                    <span style={{ font: 'var(--type-label-sm)' }}>{r.priceLabel}</span>
                    <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>
                      {`${r.usdLabel} ${r.markupLabel}`}
                    </span>
                    <span
                      style={{
                        display: 'inline-flex',
                        padding: '5px 10px',
                        borderRadius: 'var(--radius-pill)',
                        font: 'var(--type-caption-tight)',
                        background: r.stockBg,
                        color: r.stockFg,
                      }}
                    >
                      {r.stockLabel}
                    </span>
                  </div>
                  <div style={{ display: 'flex', gap: 14, marginTop: 2 }}>
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      style={{
                        background: 'none',
                        border: 0,
                        padding: 0,
                        cursor: 'pointer',
                        font: 'var(--type-caption-tight)',
                        borderBottom: '1px solid var(--ink-300)',
                      }}
                    >
                      {t.apEdit}
                    </button>
                    {isActivePerfume(p) ? (
                      <button
                        type="button"
                        onClick={() => hide(p.id)}
                        style={{
                          background: 'none',
                          border: 0,
                          padding: 0,
                          cursor: 'pointer',
                          font: 'var(--type-caption-tight)',
                          color: 'var(--sale)',
                          borderBottom: '1px solid var(--sale-tint)',
                        }}
                      >
                        {t.apHide}
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => restore(p.id)}
                        style={{
                          background: 'none',
                          border: 0,
                          padding: 0,
                          cursor: 'pointer',
                          font: 'var(--type-caption-tight)',
                          color: 'var(--ink-700)',
                          borderBottom: '1px solid var(--ink-300)',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 4,
                        }}
                      >
                        <Icon name="check" size={14} />
                        {t.apUnhide}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : null}

      {currentProducts.length === 0 ? (
        <div
          style={{
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--ring-card)',
            padding: '64px 24px',
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            gap: 12,
            alignItems: 'center',
          }}
        >
          <span style={{ font: 'var(--type-heading-20)' }}>
            {section === 'active' ? t.apEmptyActiveT : t.apEmptyHiddenT}
          </span>
          <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)' }}>
            {section === 'active' ? t.apEmptyActiveD : t.apEmptyHiddenD}
          </span>
        </div>
      ) : null}
    </div>
  );
}
