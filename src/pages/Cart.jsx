import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, OrderSummaryRow, PillButton, QuantityStepper } from '../ds/components.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useGoShop } from '../store/UiContext.jsx';
import { usePageEnter } from '../anim/motion.js';

export function Cart() {
  const { t, cartLines, subtotal, fee, money, setQty, removeFromCart } = useStore();
  const goShop = useGoShop();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  usePageEnter(pageRef, []);

  const hasCart = cartLines.length > 0;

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
      <h1
        style={{
          margin: '0 0 24px',
          font: 'var(--type-product-title)',
          fontSize: 'clamp(28px, 3.4vw, 40px)',
          textTransform: 'uppercase',
        }}
      >
        {t.cartTitle}
      </h1>

      {hasCart ? (
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 20 }}>
          <div
            style={{
              flex: '1 1 520px',
              minWidth: 280,
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--ring-card)',
              padding: '20px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            {cartLines.map((l) => (
              <div key={l.p.id} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div style={{ display: 'flex', flexDirection: 'row', gap: 16, alignItems: 'flex-start' }}>
                  <div
                    style={{
                      width: 108,
                      height: 108,
                      flexShrink: 0,
                      borderRadius: 8.6,
                      overflow: 'hidden',
                      background: 'var(--surface-product)',
                      position: 'relative',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <ProductImage product={l.p} variant="cart" />
                  </div>
                  <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 6 }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 12 }}>
                      <span style={{ font: 'var(--type-name-20)' }}>{`${l.p.brand} ${l.p.name}`}</span>
                      <button
                        type="button"
                        onClick={() => removeFromCart(l.p.id)}
                        aria-label="Remove"
                        style={{
                          background: 'none',
                          border: 0,
                          padding: 0,
                          cursor: 'pointer',
                          display: 'inline-flex',
                          color: 'var(--sale)',
                          flexShrink: 0,
                        }}
                      >
                        <Icon name="trash" size={20} />
                      </button>
                    </div>
                    <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>
                      {`${l.p.brand} · ${l.p.conc}`}
                    </span>
                    <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>
                      {`${t.size}: ${l.p.size}`}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, marginTop: 8 }}>
                      <span style={{ font: 'var(--type-price)' }}>{money(l.total)}</span>
                      <QuantityStepper size="sm" value={l.qty} onChange={(v) => setQty(l.p.id, v)} />
                    </div>
                  </div>
                </div>
                <div style={{ height: 1, background: 'var(--line)' }} />
              </div>
            ))}
          </div>

          <div
            style={{
              flex: '1 1 340px',
              minWidth: 280,
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--ring-card)',
              padding: '20px 24px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 20,
            }}
          >
            <span style={{ font: 'var(--type-heading-24)' }}>{t.orderSummary}</span>
            <OrderSummaryRow label={t.subtotal} value={money(subtotal)} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <OrderSummaryRow label={t.estFee} value={money(fee)} />
              <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{t.estNote}</span>
            </div>
            <div style={{ height: 1, background: 'var(--line)' }} />
            <OrderSummaryRow label={t.total} value={money(subtotal + fee)} emphasis />
            <PillButton
              block
              onClick={() => {
                navigate('/checkout');
                window.scrollTo(0, 0);
              }}
            >
              {t.checkoutCta}
            </PillButton>
            <button
              type="button"
              onClick={() => goShop()}
              style={{
                background: 'none',
                border: 0,
                padding: 0,
                cursor: 'pointer',
                font: 'var(--type-label-sm)',
                color: 'var(--ink-700)',
                alignSelf: 'center',
              }}
            >
              {t.continueShopping}
            </button>
          </div>
        </div>
      ) : (
        <div
          style={{
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--ring-card)',
            padding: 'clamp(40px, 8vw, 96px) 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
            textAlign: 'center',
          }}
        >
          <span
            style={{
              width: 72,
              height: 72,
              borderRadius: 'var(--radius-pill)',
              background: 'var(--surface-subtle)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'var(--ink-500)',
            }}
          >
            <Icon name="cart" size={32} />
          </span>
          <span style={{ font: 'var(--type-heading-24)', fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>
            {t.cartEmptyT}
          </span>
          <span style={{ font: 'var(--type-body)', color: 'var(--ink-700)', maxWidth: 380, textWrap: 'pretty' }}>
            {t.cartEmptyD}
          </span>
          <div style={{ marginTop: 8 }}>
            <PillButton onClick={() => goShop()}>{t.ctaShop}</PillButton>
          </div>
        </div>
      )}
    </div>
  );
}
