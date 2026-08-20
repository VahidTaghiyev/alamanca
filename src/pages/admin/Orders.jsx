import { useState } from 'react';
import { PillButton } from '../../ds/components.jsx';
import { useStore } from '../../store/StoreContext.jsx';
import { STATUSES } from '../../data/seed.js';

export function Orders({ selectedId, onSelect }) {
  const { t, L, orders, money, orderTotal, orderItemLines, statusLabel, toastKey, updateOrder } = useStore();
  const sel = orders.find((o) => o.id === selectedId);
  // Admin remounts this panel per order (via `key`), so unsaved edits are
  // dropped when the selection changes.
  const [draft, setDraft] = useState(null);

  const current = draft || (sel ? { note: L(sel.note), carrier: sel.carrier, eta: sel.eta } : { note: '', carrier: '', eta: '' });

  const setStatus = async (s) => {
    if (!sel) return;
    await updateOrder(sel.id, { status: s });
    toastKey('toastOrder');
  };

  const save = async () => {
    if (!sel) return;
    await updateOrder(sel.id, {
      carrier: current.carrier,
      eta: current.eta,
      note: [current.note, current.note],
    });
    setDraft(null);
    toastKey('toastOrder');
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

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
      <div style={{ flex: '1 1 420px', minWidth: 280, display: 'flex', flexDirection: 'column', gap: 12 }}>
        <span style={{ font: 'var(--type-heading-20)' }}>{t.aoTitle}</span>
        {orders.map((o) => {
          const on = o.id === selectedId;
          return (
            <button
              key={o.id}
              type="button"
              onClick={() => onSelect(o.id)}
              style={{
                textAlign: 'left',
                background: on ? 'var(--ink)' : 'var(--white)',
                border: 0,
                cursor: 'pointer',
                borderRadius: 'var(--radius-card)',
                boxShadow: on ? 'none' : 'var(--ring-card)',
                padding: '18px 20px',
                display: 'flex',
                flexDirection: 'column',
                gap: 10,
              }}
            >
              <span style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 10, width: '100%' }}>
                <span style={{ font: 'var(--type-label-sm)', color: on ? 'var(--white)' : 'var(--ink)' }}>{o.id}</span>
                <span style={{ font: 'var(--type-caption)', color: on ? 'rgba(255,255,255,0.7)' : 'var(--ink-700)' }}>{o.date}</span>
              </span>
              <span style={{ font: 'var(--type-caption)', color: on ? 'rgba(255,255,255,0.7)' : 'var(--ink-700)' }}>
                {`${o.customer} · ${o.city}`}
              </span>
              <span style={{ font: 'var(--type-caption)', color: on ? 'rgba(255,255,255,0.7)' : 'var(--ink-700)' }}>
                {orderItemLines(o).map((i) => i.name).join(', ')}
              </span>
              <span
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 10,
                  width: '100%',
                  marginTop: 2,
                }}
              >
                <span
                  style={{
                    padding: '6px 12px',
                    borderRadius: 'var(--radius-pill)',
                    background: on ? 'rgba(255,255,255,0.16)' : o.status === 'ordered' ? 'var(--sale-tint)' : 'var(--surface-subtle)',
                    color: on ? 'var(--white)' : o.status === 'ordered' ? 'var(--sale)' : 'var(--ink-700)',
                    font: 'var(--type-caption-tight)',
                  }}
                >
                  {statusLabel(o.status)}
                </span>
                <span style={{ font: 'var(--type-label-sm)', color: on ? 'var(--white)' : 'var(--ink)' }}>
                  {money(orderTotal(o))}
                </span>
              </span>
            </button>
          );
        })}
      </div>

      <div
        style={{
          flex: '1 1 380px',
          minWidth: 280,
          borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--ring-card)',
          padding: '22px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
        }}
      >
        {sel ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ font: 'var(--type-heading-20)' }}>{sel.id}</span>
              <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>{`${sel.customer} · ${sel.phone}`}</span>
              <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>{sel.address}</span>
            </div>
            <div style={{ height: 1, background: 'var(--line)' }} />
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {orderItemLines(sel).map((c) => (
                <div key={c.name} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ font: 'var(--type-meta-tight)' }}>{c.name}</span>
                  <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>{c.qtyLine}</span>
                </div>
              ))}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 }}>
                <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{t.total}</span>
                <span style={{ font: 'var(--type-heading-20)' }}>{money(orderTotal(sel))}</span>
              </div>
            </div>
            <div style={{ height: 1, background: 'var(--line)' }} />

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <span style={{ font: 'var(--type-label-sm)' }}>{t.aoChangeStatus}</span>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {STATUSES.map((s) => {
                  const on = sel.status === s;
                  return (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setStatus(s)}
                      style={{
                        padding: '9px 14px',
                        border: 0,
                        borderRadius: 'var(--radius-pill)',
                        cursor: 'pointer',
                        font: 'var(--type-caption-tight)',
                        background: on ? 'var(--ink)' : 'var(--white)',
                        color: on ? 'var(--white)' : 'var(--ink-700)',
                        boxShadow: on ? 'none' : 'var(--ring-card)',
                      }}
                    >
                      {statusLabel(s)}
                    </button>
                  );
                })}
              </div>
            </div>

            <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{t.aoNote}</span>
              <textarea
                value={current.note}
                onChange={(e) => setDraft({ ...current, note: e.target.value })}
                rows={2}
                style={{
                  ...fieldBase,
                  height: 'auto',
                  padding: '12px 16px',
                  borderRadius: 20,
                  lineHeight: '20px',
                  resize: 'vertical',
                }}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{t.aoCarrier}</span>
              <input
                value={current.carrier}
                onChange={(e) => setDraft({ ...current, carrier: e.target.value })}
                placeholder="DHL 7734 8821 09"
                style={fieldBase}
              />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{t.aoEta}</span>
              <input
                value={current.eta}
                onChange={(e) => setDraft({ ...current, eta: e.target.value })}
                placeholder="20–22 Aug 2026"
                style={fieldBase}
              />
            </label>

            <PillButton size="md" block onClick={save}>
              {t.aoSave}
            </PillButton>
          </div>
        ) : (
          <div style={{ padding: '48px 0', textAlign: 'center', display: 'flex', flexDirection: 'column', gap: 10, alignItems: 'center' }}>
            <span style={{ font: 'var(--type-label)' }}>{t.aoSelectT}</span>
            <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', maxWidth: 260 }}>{t.aoSelectD}</span>
          </div>
        )}
      </div>
    </div>
  );
}
