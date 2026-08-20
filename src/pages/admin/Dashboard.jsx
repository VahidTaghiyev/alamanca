import { useRef } from 'react';
import { useStore } from '../../store/StoreContext.jsx';
import { isActivePerfume } from '../../lib/perfumes.js';
import { useCountUp } from '../../anim/motion.js';

function StatTile({ label, value, note, color }) {
  const ref = useRef(null);
  useCountUp(ref, value);
  return (
    <div
      style={{
        borderRadius: 'var(--radius-card)',
        boxShadow: 'var(--ring-card)',
        padding: 20,
        display: 'flex',
        flexDirection: 'column',
        gap: 10,
      }}
    >
      <span
        style={{
          font: 'var(--type-caption-tight)',
          color: 'var(--ink-500)',
          textTransform: 'uppercase',
          letterSpacing: '1.3px',
        }}
      >
        {label}
      </span>
      <span ref={ref} style={{ font: 'var(--type-stat)', fontSize: 32, color }}>
        {value}
      </span>
      <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{note}</span>
    </div>
  );
}

export function Dashboard({ onOpenOrder, onAllOrders }) {
  const { t, products, orders, rate, money, orderTotal, orderItemLines, statusLabel } = useStore();

  const stats = [
    { l: t.adTotalProducts, v: String(products.filter(isActivePerfume).length), note: t.adNoteProducts, color: 'var(--ink)' },
    {
      l: t.adInStock,
      v: String(products.filter((p) => p.stock !== 'out' && isActivePerfume(p)).length),
      note: t.adNoteStock,
      color: 'var(--ink)',
    },
    { l: t.adOrdersC, v: String(orders.length), note: t.adNoteOrders, color: 'var(--ink)' },
    {
      l: t.adAttention,
      v: String(orders.filter((o) => o.status === 'ordered').length),
      note: t.adNoteAttention,
      color: 'var(--sale)',
    },
    { l: t.adRate, v: Number(rate).toFixed(2), note: t.adNoteRate, color: 'var(--ink)' },
  ];

  const attention = orders.filter((o) => o.status === 'ordered');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 }}>
        {stats.map((s) => (
          <StatTile key={s.l} label={s.l} value={s.v} note={s.note} color={s.color} />
        ))}
      </div>

      <div
        style={{
          borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--ring-card)',
          padding: '22px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
          <span style={{ font: 'var(--type-heading-20)' }}>{t.adAttentionT}</span>
          <button
            type="button"
            onClick={onAllOrders}
            style={{
              background: 'none',
              border: 0,
              cursor: 'pointer',
              padding: 0,
              font: 'var(--type-label-sm)',
              color: 'var(--ink-700)',
            }}
          >
            {t.adAllOrders}
          </button>
        </div>

        {attention.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {attention.map((o) => (
              <button
                key={o.id}
                type="button"
                onClick={() => onOpenOrder(o.id)}
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  textAlign: 'left',
                  background: 'none',
                  border: 0,
                  cursor: 'pointer',
                  padding: '14px 16px',
                  borderRadius: 14,
                  boxShadow: 'var(--ring-card)',
                }}
              >
                <span style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  <span style={{ font: 'var(--type-label-sm)' }}>{`${o.id} · ${o.customer}`}</span>
                  <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>
                    {orderItemLines(o).map((i) => i.name).join(', ')}
                  </span>
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <span style={{ font: 'var(--type-label-sm)' }}>{money(orderTotal(o))}</span>
                  <span
                    style={{
                      padding: '6px 12px',
                      borderRadius: 'var(--radius-pill)',
                      background: 'var(--sale-tint)',
                      color: 'var(--sale)',
                      font: 'var(--type-caption-tight)',
                    }}
                  >
                    {statusLabel(o.status)}
                  </span>
                </span>
              </button>
            ))}
          </div>
        ) : (
          <div style={{ padding: '32px 0', textAlign: 'center', font: 'var(--type-meta)', color: 'var(--ink-500)' }}>
            {t.adNone}
          </div>
        )}
      </div>
    </div>
  );
}
