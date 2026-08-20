import { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Breadcrumb, PillButton, QuantityStepper, SizeChip } from '../ds/components.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { findPerfumeBySlug, isActivePerfume } from '../lib/perfumes.js';
import { usePageEnter } from '../anim/motion.js';

const notesFallback = {
  top: [],
  heart: [],
  base: [],
};

function NotesBlock({ title, notes }) {
  if (!notes.length) return null;
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
      <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{title}</span>
      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
        {notes.map((note) => (
          <SizeChip key={note} size="sm" as="span" style={{ minHeight: 34, padding: '8px 14px' }}>
            {note}
          </SizeChip>
        ))}
      </div>
    </div>
  );
}

export function PerfumeDetail() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const { t, products, cardOf, money, fee, addToCart, isMobile, lang } = useStore();
  const product = useMemo(() => findPerfumeBySlug(products, slug), [products, slug]);
  const [qty, setQty] = useState(1);

  usePageEnter(pageRef, [slug]);

  if (!product) {
    return (
      <div ref={pageRef} style={{ maxWidth: 880, margin: '0 auto', padding: '56px 24px 80px', textAlign: 'center' }}>
        <h1 style={{ margin: 0, font: 'var(--type-section)', textTransform: 'uppercase' }}>Perfume not found</h1>
        <p style={{ margin: '16px auto 0', maxWidth: 460, font: 'var(--type-body)', color: 'var(--ink-700)' }}>
          This perfume is not available in the live catalog.
        </p>
        <PillButton tone="secondary" style={{ marginTop: 28 }} onClick={() => navigate('/perfumes')}>
          {t.viewAll}
        </PillButton>
      </div>
    );
  }

  const active = isActivePerfume(product);
  const model = cardOf(product);
  const notes = product.notes || notesFallback;
  const sizeOptions = product.sizeOptions?.length ? product.sizeOptions : [product.size];
  const pageTitle = `${model.brand} ${model.name}`;

  if (!active) {
    return (
      <div ref={pageRef} style={{ maxWidth: 880, margin: '0 auto', padding: '56px 24px 80px', textAlign: 'center' }}>
        <h1 style={{ margin: 0, font: 'var(--type-section)', textTransform: 'uppercase' }}>{pageTitle}</h1>
        <p style={{ margin: '16px auto 0', maxWidth: 500, font: 'var(--type-body)', color: 'var(--ink-700)' }}>
          This perfume is no longer available.
        </p>
        <PillButton tone="secondary" style={{ marginTop: 28 }} onClick={() => navigate('/perfumes')}>
          {t.continueShopping}
        </PillButton>
      </div>
    );
  }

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
          model.brand,
          model.name,
        ]}
      />

      <section
        style={{
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : 'minmax(280px, 1fr) minmax(300px, 0.95fr)',
          gap: 'clamp(28px, 5vw, 64px)',
          alignItems: 'start',
          marginTop: 28,
        }}
      >
        <div
          style={{
            position: 'relative',
            minHeight: 'clamp(380px, 52vw, 620px)',
            borderRadius: 'var(--radius-card)',
            background: 'var(--surface-product)',
            overflow: 'hidden',
          }}
        >
          <ProductImage product={product} variant="modal" alt={pageTitle} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
            <span
              style={{
                font: 'var(--type-caption-tight)',
                color: 'var(--ink-500)',
                textTransform: 'uppercase',
                letterSpacing: '1.4px',
              }}
            >
              {model.brand}
            </span>
            <span
              style={{
                display: 'inline-flex',
                padding: '5px 12px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--surface-subtle)',
                font: 'var(--type-caption-tight)',
              }}
            >
              {model.genderLabel}
            </span>
          </div>

          <h1
            style={{
              margin: 0,
              font: 'var(--type-product-title)',
              fontSize: 'clamp(32px, 4.4vw, 54px)',
              lineHeight: 1.02,
              textTransform: 'uppercase',
            }}
          >
            {model.name}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            <span style={{ font: 'var(--type-price)', fontSize: 30 }}>{model.priceLabel}</span>
            <span style={{ font: 'var(--type-meta-tight)', color: model.stockColor }}>{model.stockLabel}</span>
          </div>

          {product.updatedAt ? (
            <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>
              {`${t.lastUpdated}: ${new Date(product.updatedAt).toLocaleDateString(lang === 'az' ? 'az-Latn-AZ' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`}
            </span>
          ) : null}

          <a
            href={model.jomashop}
            target="_blank"
            rel="noopener noreferrer"
            style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)', width: 'fit-content' }}
          >
            {t.pdJomashop} →
          </a>

          <div style={{ height: 1, background: 'var(--line)' }} />

          <p style={{ margin: 0, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{model.desc}</p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{t.size}</span>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              {sizeOptions.map((size, index) => (
                <SizeChip key={`${size}-${index}`} size="sm" selected={index === 0} as="span">
                  {size}
                </SizeChip>
              ))}
              <SizeChip size="sm" as="span">
                {model.conc}
              </SizeChip>
            </div>
          </div>

          <NotesBlock title="Top notes" notes={notes.top || []} />
          <NotesBlock title="Heart notes" notes={notes.heart || []} />
          <NotesBlock title="Base notes" notes={notes.base || []} />

          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 4 }}>
            <QuantityStepper value={qty} onChange={setQty} />
            <div style={{ flex: '1 1 220px', minWidth: 180 }}>
              <PillButton
                block
                tone={model.ctaTone}
                disabled={model.outOfStock}
                style={model.ctaStyle || undefined}
                onClick={() => addToCart(product.id, qty)}
              >
                {model.ctaLabel}
              </PillButton>
            </div>
          </div>

          <div
            style={{
              background: 'var(--surface-subtle)',
              borderRadius: 14,
              padding: '14px 16px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <span style={{ font: 'var(--type-label-sm)' }}>{t.pdDelivery}</span>
            <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)', textWrap: 'pretty' }}>
              {`${t.etaWindow} · ${t.estFee} ${money(fee)}`}
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
