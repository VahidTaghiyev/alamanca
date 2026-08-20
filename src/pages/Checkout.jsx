import { useMemo, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { OrderSummaryRow, PillButton } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { usePageEnter } from '../anim/motion.js';

const EMPTY = { name: '', phone: '', email: '', city: '', address: '' };

export function Checkout() {
  const { t, cartLines, subtotal, fee, money, placeOrder } = useStore();
  const [co, setCo] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [placing, setPlacing] = useState(false);
  const [payError, setPayError] = useState('');
  const pageRef = useRef(null);
  usePageEnter(pageRef, []);

  const setField = (k, v) => {
    setCo((prev) => ({ ...prev, [k]: v }));
    setErrors((prev) => {
      if (!prev[k]) return prev;
      const next = { ...prev };
      delete next[k];
      return next;
    });
  };

  const F = (k) => ({
    value: co[k],
    onChange: (e) => setField(k, e.target.value),
    error: errors[k],
    hasError: !!errors[k],
    ring: errors[k] ? 'inset 0 0 0 1px var(--sale)' : 'none',
  });

  const sections = useMemo(
    () => [
      {
        title: t.coContact,
        hint: t.coContactHint,
        fields: [
          { label: t.coName, ph: 'Leyla Məmmədova', isText: true, span: 'auto', key: 'name' },
          { label: t.coPhone, ph: '+994 50 123 45 67', isText: true, span: 'auto', key: 'phone' },
          { label: t.coEmail, ph: 'leyla@mail.az', isText: true, span: '1 / -1', key: 'email' },
        ],
      },
      {
        title: t.coDelivery,
        hint: t.coDeliveryHint,
        fields: [
          {
            label: t.coCity,
            isSelect: true,
            span: '1 / -1',
            key: 'city',
            options: ['', 'Bakı', 'Gəncə', 'Sumqayıt', 'Mingəçevir', 'Şəki', 'Lənkəran', 'Naxçıvan', 'Şirvan', 'Quba', 'Zaqatala'],
          },
          { label: t.coAddr, ph: 'Nizami küç. 42, mən. 18', isArea: true, span: '1 / -1', key: 'address' },
        ],
      },
    ],
    [t],
  );

  if (cartLines.length === 0) return <Navigate to="/cart" replace />;

  const submit = async () => {
    const next = {};
    if (!co.name.trim()) next.name = t.reqName;
    if (!/^[+0-9][0-9\s()-]{6,}$/.test(co.phone.trim())) next.phone = t.reqPhone;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(co.email.trim())) next.email = t.reqEmail;
    if (!co.city) next.city = t.reqCity;
    if (co.address.trim().length < 8) next.address = t.reqAddr;
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }

    setPlacing(true);
    setPayError('');
    try {
      const result = await placeOrder(co);
      if (result.paymentUrl) {
        window.location.href = result.paymentUrl;
        return;
      }
    } catch (err) {
      setPayError(err.message || t.payError);
      setPlacing(false);
      return;
    }
    setPlacing(false);
  };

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
        {t.coTitle}
      </h1>

      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 20 }}>
        <div style={{ flex: '1 1 520px', minWidth: 280, display: 'flex', flexDirection: 'column', gap: 20 }}>
          {sections.map((sec) => (
            <div
              key={sec.title}
              style={{
                borderRadius: 'var(--radius-card)',
                boxShadow: 'var(--ring-card)',
                padding: '22px 24px 26px',
                display: 'flex',
                flexDirection: 'column',
                gap: 20,
              }}
            >
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span style={{ font: 'var(--type-heading-20)' }}>{sec.title}</span>
                <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{sec.hint}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
                {sec.fields.map((f) => {
                  const bound = F(f.key);
                  return (
                    <label key={f.key} style={{ display: 'flex', flexDirection: 'column', gap: 8, gridColumn: f.span }}>
                      <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{f.label}</span>
                      {f.isText ? (
                        <input
                          value={bound.value}
                          onChange={bound.onChange}
                          placeholder={f.ph}
                          style={{
                            height: 48,
                            padding: '0 16px',
                            boxSizing: 'border-box',
                            border: 0,
                            borderRadius: 'var(--radius-pill)',
                            background: 'var(--surface-subtle)',
                            font: 'var(--type-link)',
                            color: 'var(--ink)',
                            boxShadow: bound.ring,
                          }}
                        />
                      ) : null}
                      {f.isSelect ? (
                        <select
                          value={bound.value}
                          onChange={bound.onChange}
                          style={{
                            appearance: 'none',
                            height: 48,
                            padding: '0 16px',
                            boxSizing: 'border-box',
                            border: 0,
                            borderRadius: 'var(--radius-pill)',
                            background: 'var(--surface-subtle)',
                            font: 'var(--type-link)',
                            color: 'var(--ink)',
                            cursor: 'pointer',
                            boxShadow: bound.ring,
                          }}
                        >
                          {f.options.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      ) : null}
                      {f.isArea ? (
                        <textarea
                          value={bound.value}
                          onChange={bound.onChange}
                          placeholder={f.ph}
                          rows={3}
                          style={{
                            padding: '14px 16px',
                            boxSizing: 'border-box',
                            border: 0,
                            borderRadius: 20,
                            background: 'var(--surface-subtle)',
                            font: 'var(--type-link)',
                            lineHeight: '22px',
                            color: 'var(--ink)',
                            resize: 'vertical',
                            boxShadow: bound.ring,
                          }}
                        />
                      ) : null}
                      {bound.hasError ? (
                        <span style={{ font: 'var(--type-caption)', color: 'var(--sale)' }}>{bound.error}</span>
                      ) : null}
                    </label>
                  );
                })}
              </div>
            </div>
          ))}

          <div
            style={{
              background: 'var(--surface-subtle)',
              borderRadius: 'var(--radius-card)',
              padding: '22px 24px',
              display: 'flex',
              flexDirection: 'column',
              gap: 8,
            }}
          >
            <span style={{ font: 'var(--type-label)' }}>{t.coNoteT}</span>
            <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{t.coNoteD}</span>
          </div>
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
            gap: 18,
          }}
        >
          <span style={{ font: 'var(--type-heading-24)' }}>{t.orderSummary}</span>
          {cartLines.map((l) => (
            <div key={l.p.id} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                  <span style={{ font: 'var(--type-label-sm)' }}>{`${l.p.brand} ${l.p.name}`}</span>
                  <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>
                    {`${t.qtyLine} ${l.qty} · ${l.p.size}`}
                  </span>
                </div>
                <span style={{ font: 'var(--type-label)', flexShrink: 0 }}>{money(l.total)}</span>
              </div>
              <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>
                {`${t.priceBreakdown}: $${l.p.usd} → ${money(l.unit)} ${t.each}`}
              </span>
            </div>
          ))}
          <div style={{ height: 1, background: 'var(--line)' }} />
          <OrderSummaryRow label={t.subtotal} value={money(subtotal)} />
          <OrderSummaryRow label={t.estFee} value={money(fee)} />
          <div style={{ height: 1, background: 'var(--line)' }} />
          <OrderSummaryRow label={t.total} value={money(subtotal + fee)} emphasis />
          {payError ? (
            <span style={{ font: 'var(--type-caption)', color: 'var(--sale)', textAlign: 'center' }}>{payError}</span>
          ) : null}
          <PillButton block onClick={submit} disabled={placing}>
            {placing ? t.placing : t.payNow}
          </PillButton>
          <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)', textAlign: 'center' }}>{t.estNote}</span>
        </div>
      </div>
    </div>
  );
}
