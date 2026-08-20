import { useRef } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Icon, PillButton } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useGoShop } from '../store/UiContext.jsx';
import { usePageEnter, useEnterStagger } from '../anim/motion.js';

export function Confirmation() {
  const { t, placed, money } = useStore();
  const goShop = useGoShop();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  usePageEnter(pageRef, []);
  useEnterStagger(pageRef, '[data-confirm-block]', [placed?.order?.id]);

  // Landing here without an order (a refresh, or a direct URL) has nothing to
  // confirm — send the visitor to tracking, where they can look an order up.
  if (!placed) return <Navigate to="/track" replace />;

  const { order, lines, sub, fee, email } = placed;

  const items = lines.map((l) => ({
    name: `${l.p.brand} ${l.p.name}`,
    qtyLine: `${t.qtyLine} ${l.qty} · ${l.p.size}`,
    lineTotal: money(l.total),
  }));

  const customer = [
    { l: t.coName, v: order.customer },
    { l: t.coPhone, v: order.phone },
    { l: t.coEmail, v: email },
    { l: t.coCity, v: order.city },
    { l: t.coAddr, v: order.address },
  ];

  const nextSteps = [
    { n: '01', d: t.next1 },
    { n: '02', d: t.next2 },
    { n: '03', d: t.next3 },
  ];

  const card = {
    borderRadius: 'var(--radius-card)',
    boxShadow: 'var(--ring-card)',
    padding: '22px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  };

  return (
    <div
      ref={pageRef}
      style={{
        maxWidth: 900,
        margin: '0 auto',
        padding: 'clamp(32px, 5vw, 64px) clamp(16px, 6.9vw, 100px) clamp(48px, 6vw, 80px)',
        boxSizing: 'content-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <div data-confirm-block style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
        <span
          style={{
            width: 64,
            height: 64,
            borderRadius: 'var(--radius-pill)',
            background: 'var(--ink)',
            color: 'var(--white)',
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Icon name="check" size={28} />
        </span>
        <h1 style={{ margin: 0, font: 'var(--type-product-title)', fontSize: 'clamp(28px, 3.4vw, 40px)', textTransform: 'uppercase' }}>
          {t.cfTitle}
        </h1>
        <p style={{ margin: 0, maxWidth: 460, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty' }}>
          {t.cfSub}
        </p>
      </div>

      <div
        data-confirm-block
        style={{
          borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--ring-card)',
          padding: '22px 24px',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '12px 24px',
        }}
      >
        {[
          { l: t.cfOrderId, v: order.id, big: true },
          { l: t.trEta, v: order.eta, big: false },
          { l: t.total, v: money(sub + fee), big: true },
        ].map((cell) => (
          <div key={cell.l} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            <span
              style={{
                font: 'var(--type-caption-tight)',
                color: 'var(--ink-500)',
                textTransform: 'uppercase',
                letterSpacing: '1.4px',
              }}
            >
              {cell.l}
            </span>
            <span style={{ font: cell.big ? 'var(--type-heading-24)' : 'var(--type-label)' }}>{cell.v}</span>
          </div>
        ))}
      </div>

      <div data-confirm-block style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
        <div style={{ ...card, flex: '1 1 300px', minWidth: 260 }}>
          <span style={{ font: 'var(--type-heading-20)' }}>{t.cfSummary}</span>
          {items.map((c) => (
            <div key={c.name} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                <span style={{ font: 'var(--type-label-sm)' }}>{c.name}</span>
                <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>{c.qtyLine}</span>
              </div>
              <span style={{ font: 'var(--type-label)', flexShrink: 0 }}>{c.lineTotal}</span>
            </div>
          ))}
          <div style={{ height: 1, background: 'var(--line)' }} />
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{t.estFee}</span>
            <span style={{ font: 'var(--type-label-sm)' }}>{money(fee)}</span>
          </div>
        </div>

        <div style={{ ...card, flex: '1 1 300px', minWidth: 260 }}>
          <span style={{ font: 'var(--type-heading-20)' }}>{t.cfCustomer}</span>
          {customer.map((r) => (
            <div key={r.l} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 16 }}>
              <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{r.l}</span>
              <span style={{ font: 'var(--type-label-sm)', textAlign: 'right' }}>{r.v}</span>
            </div>
          ))}
        </div>
      </div>

      <div
        data-confirm-block
        style={{
          background: 'var(--surface-subtle)',
          borderRadius: 'var(--radius-card)',
          padding: '22px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
        }}
      >
        <span style={{ font: 'var(--type-heading-20)' }}>{t.cfNext}</span>
        {nextSteps.map((s) => (
          <div key={s.n} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
            <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-500)', minWidth: 18 }}>{s.n}</span>
            <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{s.d}</span>
          </div>
        ))}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 6 }}>
          <PillButton
            onClick={() => {
              navigate(`/track?order=${encodeURIComponent(order.id)}`);
              window.scrollTo(0, 0);
            }}
          >
            {t.cfTrack}
          </PillButton>
          <PillButton tone="secondary" onClick={() => goShop()}>
            {t.continueShopping}
          </PillButton>
        </div>
      </div>
    </div>
  );
}
