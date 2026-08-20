import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Icon, PillButton } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { api } from '../lib/api.js';
import { usePageEnter } from '../anim/motion.js';

const DEMO_IDS = ['ALM-2841', 'ALM-2837', 'ALM-2829'];

export function Track() {
  const { t, L, isMobile, statusLabel, stepsFor, orderItemLines, orderTotal, money, lang } = useStore();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState(params.get('order') || '');
  const [state, setState] = useState('idle');
  const [order, setOrder] = useState(null);
  const pageRef = useRef(null);
  const timer = useRef(null);
  usePageEnter(pageRef, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const lookup = async (raw) => {
    const term = String(raw).trim();
    if (!term) {
      setState('error');
      setOrder(null);
      return;
    }
    setState('loading');
    clearTimeout(timer.current);
    try {
      const hit = await api.trackOrder(term);
      setOrder(hit);
      setState('found');
    } catch {
      setState('error');
      setOrder(null);
    }
  };

  useEffect(() => {
    const fromUrl = params.get('order');
    if (!fromUrl) return;
    setQuery(fromUrl);
    lookup(fromUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params.get('order')]);

  const found = state === 'found' && !!order;

  const submit = () => {
    setParams(query ? { order: query } : {}, { replace: true });
    lookup(query);
  };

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
        maxWidth: 1000,
        margin: '0 auto',
        padding: 'clamp(28px, 4vw, 56px) clamp(16px, 6.9vw, 100px) clamp(48px, 6vw, 80px)',
        boxSizing: 'content-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h1 style={{ margin: 0, font: 'var(--type-product-title)', fontSize: 'clamp(28px, 3.4vw, 40px)', textTransform: 'uppercase' }}>
          {t.trTitle}
        </h1>
        <p style={{ margin: 0, maxWidth: 560, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty' }}>
          {t.trSub}
        </p>
      </div>

      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        <label
          style={{
            flex: '1 1 320px',
            minWidth: 240,
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            height: 52,
            padding: '0 18px',
            boxSizing: 'border-box',
            borderRadius: 'var(--radius-pill)',
            background: 'var(--surface-subtle)',
          }}
        >
          <Icon name="search" size={22} color="var(--ink-500)" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') submit();
            }}
            placeholder={t.trPh}
            style={{
              flex: 1,
              minWidth: 0,
              border: 0,
              outline: 'none',
              background: 'transparent',
              font: 'var(--type-link)',
              color: 'var(--ink)',
            }}
          />
        </label>
        <PillButton onClick={submit}>{t.trCta}</PillButton>
      </div>

      {state === 'idle' ? (
        <div
          style={{
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--ring-card)',
            padding: 'clamp(32px, 5vw, 56px) 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            textAlign: 'center',
          }}
        >
          <span style={{ font: 'var(--type-heading-20)' }}>{t.trIdleT}</span>
          <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', maxWidth: 420, textWrap: 'pretty' }}>
            {t.trIdleD}
          </span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, justifyContent: 'center', marginTop: 8 }}>
            {DEMO_IDS.map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => {
                  setQuery(id);
                  setParams({ order: id }, { replace: true });
                  lookup(id);
                }}
                style={{
                  padding: '10px 16px',
                  border: 0,
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--surface-subtle)',
                  font: 'var(--type-meta-tight)',
                  cursor: 'pointer',
                }}
              >
                {id}
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {state === 'loading' ? (
        <div
          style={{
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--ring-card)',
            padding: 'clamp(40px, 6vw, 64px) 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <span
            style={{
              width: 28,
              height: 28,
              borderRadius: '50%',
              border: '2px solid var(--ink-200)',
              borderTopColor: 'var(--ink)',
              animation: 'spin 700ms linear infinite',
            }}
          />
          <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{t.trLoading}</span>
        </div>
      ) : null}

      {state === 'error' ? (
        <div
          style={{
            borderRadius: 'var(--radius-card)',
            boxShadow: 'inset 0 0 0 1px rgba(255,51,51,0.35)',
            padding: 'clamp(32px, 5vw, 56px) 24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 12,
            textAlign: 'center',
          }}
        >
          <span style={{ font: 'var(--type-heading-20)', color: 'var(--sale)' }}>{t.trErrT}</span>
          <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', maxWidth: 420, textWrap: 'pretty' }}>
            {t.trErrD}
          </span>
        </div>
      ) : null}

      {found ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <div
            style={{
              borderRadius: 'var(--radius-card)',
              boxShadow: 'var(--ring-card)',
              padding: 24,
              display: 'flex',
              flexDirection: 'column',
              gap: 28,
            }}
          >
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                <span
                  style={{
                    font: 'var(--type-caption-tight)',
                    color: 'var(--ink-500)',
                    textTransform: 'uppercase',
                    letterSpacing: '1.4px',
                  }}
                >
                  {t.cfOrderId}
                </span>
                <span style={{ font: 'var(--type-heading-24)' }}>{order.id}</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--ink)',
                  color: 'var(--white)',
                }}
              >
                <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--white)' }} />
                <span style={{ font: 'var(--type-label-sm)' }}>{statusLabel(order.status)}</span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: isMobile ? 'column' : 'row', gap: isMobile ? 0 : 8, alignItems: 'stretch' }}>
              {stepsFor(order).map((s) => (
                <div
                  key={s.label}
                  style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: isMobile ? 'row' : 'column',
                    alignItems: isMobile ? 'flex-start' : 'stretch',
                    gap: 12,
                    minWidth: 0,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexDirection: isMobile ? 'column' : 'row',
                      alignItems: 'center',
                      gap: 0,
                      flexShrink: 0,
                      alignSelf: 'stretch',
                    }}
                  >
                    <span
                      style={{
                        width: 26,
                        height: 26,
                        borderRadius: '50%',
                        flexShrink: 0,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: s.dotBg,
                        boxShadow: s.dotRing,
                        color: 'var(--white)',
                      }}
                    >
                      {s.done ? <Icon name="check" size={14} /> : null}
                      {s.current ? <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--ink)' }} /> : null}
                    </span>
                    {s.hasLine ? (
                      <span style={{ flex: 1, background: s.lineBg, width: s.lineW, height: s.lineH, minWidth: s.lineMin }} />
                    ) : null}
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 4, paddingBottom: s.padB }}>
                    <span style={{ font: s.labelFont, color: s.labelColor }}>{s.label}</span>
                    <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{s.date}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20 }}>
            <div style={{ ...card, flex: '1 1 320px', minWidth: 260 }}>
              <span style={{ font: 'var(--type-heading-20)' }}>{t.trNote}</span>
              <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{L(order.note)}</span>
              <div style={{ height: 1, background: 'var(--line)' }} />
              {[
                { l: t.trCarrier, v: order.carrier || (lang === 'az' ? 'Hələ yoxdur' : 'Not yet assigned') },
                { l: t.trEta, v: order.eta },
                { l: t.trPlaced, v: order.date },
              ].map((r) => (
                <div key={r.l} style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
                  <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{r.l}</span>
                  <span style={{ font: 'var(--type-label-sm)' }}>{r.v}</span>
                </div>
              ))}
            </div>

            <div style={{ ...card, flex: '1 1 320px', minWidth: 260 }}>
              <span style={{ font: 'var(--type-heading-20)' }}>{t.trDetails}</span>
              {orderItemLines(order).map((c) => (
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
                <span style={{ font: 'var(--type-row-20)' }}>{t.total}</span>
                <span style={{ font: 'var(--type-heading-24)' }}>{money(orderTotal(order))}</span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
