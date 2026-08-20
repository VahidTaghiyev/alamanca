import { useEffect, useRef } from 'react';
import { Icon, PillButton, QuantityStepper, SizeChip } from '../ds/components.jsx';
import { ProductImage } from './ProductImage.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useUi } from '../store/UiContext.jsx';
import { useOverlayEnter } from '../anim/motion.js';

export function ProductModal() {
  const { t, products, cardOf, money, fee, addToCart } = useStore();
  const { modalId, modalQty, setModalQty, closeProduct } = useUi();
  const overlayRef = useRef(null);
  const product = products.find((p) => p.id === modalId);
  useOverlayEnter(overlayRef, !!product);

  useEffect(() => {
    if (!product) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') closeProduct();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [product, closeProduct]);

  if (!product) return null;
  const modal = cardOf(product);

  return (
    <div
      ref={overlayRef}
      onClick={closeProduct}
      role="dialog"
      aria-modal="true"
      aria-label={`${modal.brand} ${modal.name}`}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 80,
        background: 'rgba(0,0,0,0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 'clamp(0px, 3vw, 40px)',
        overflowY: 'auto',
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--white)',
          borderRadius: 'var(--radius-card)',
          width: '100%',
          maxWidth: 940,
          maxHeight: '92vh',
          overflowY: 'auto',
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          <div
            style={{
              flex: '1 1 340px',
              minWidth: 280,
              position: 'relative',
              background: 'var(--surface-product)',
              minHeight: 380,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              overflow: 'hidden',
            }}
          >
            <ProductImage product={product} variant="modal" />
            <button
              type="button"
              onClick={closeProduct}
              aria-label="Close"
              style={{
                position: 'absolute',
                top: 14,
                right: 14,
                width: 36,
                height: 36,
                border: 0,
                borderRadius: '50%',
                background: 'var(--white)',
                cursor: 'pointer',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--ink)',
              }}
            >
              <Icon name="close" size={18} />
            </button>
          </div>

          <div
            style={{
              flex: '1 1 380px',
              minWidth: 300,
              padding: 'clamp(20px, 3vw, 32px)',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
              <span
                style={{
                  font: 'var(--type-caption-tight)',
                  color: 'var(--ink-500)',
                  textTransform: 'uppercase',
                  letterSpacing: '1.4px',
                }}
              >
                {modal.brand}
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
                {modal.genderLabel}
              </span>
            </div>

            <h2
              style={{
                margin: 0,
                font: 'var(--type-product-title)',
                fontSize: 'clamp(24px, 2.6vw, 34px)',
                lineHeight: 1.12,
                textTransform: 'uppercase',
              }}
            >
              {modal.name}
            </h2>

            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <span style={{ font: 'var(--type-price)', fontSize: 28 }}>{modal.priceLabel}</span>
              <span style={{ font: 'var(--type-meta-tight)', color: modal.stockColor }}>{modal.stockLabel}</span>
            </div>

            <div style={{ height: 1, background: 'var(--line)' }} />

            <p style={{ margin: 0, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty' }}>
              {modal.desc}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{t.size}</span>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                <SizeChip size="sm" selected as="span">
                  {modal.size}
                </SizeChip>
                <SizeChip size="sm" as="span">
                  {modal.conc}
                </SizeChip>
              </div>
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 12, marginTop: 4 }}>
              <QuantityStepper value={modalQty} onChange={setModalQty} />
              <div style={{ flex: '1 1 200px', minWidth: 180 }}>
                <PillButton
                  block
                  tone={modal.ctaTone}
                  disabled={modal.outOfStock}
                  style={modal.ctaStyle || undefined}
                  onClick={() => {
                    if (modal.outOfStock) return;
                    addToCart(product.id, modalQty);
                    closeProduct();
                  }}
                >
                  {modal.ctaLabel}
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

            <a
              href={modal.jomashop}
              target="_blank"
              rel="noreferrer"
              style={{
                font: 'var(--type-caption-tight)',
                color: 'var(--ink-700)',
                textDecoration: 'underline',
                textUnderlineOffset: 3,
              }}
            >
              {t.pdJomashop}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
