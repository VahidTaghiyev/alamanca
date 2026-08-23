import { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon, PillButton } from '../ds/components.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { api } from '../lib/api.js';
import { useStore } from '../store/StoreContext.jsx';
import { usePageEnter } from '../anim/motion.js';

const HISTORY_STATUSES = new Set(['delivered', 'cancelled', 'expired']);

export function Profile() {
  const { user } = useAuth();
  const { t, L, isMobile, lang, money, orderTotal, orderItemLines, statusLabel } = useStore();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const [orders, setOrders] = useState([]);
  const [state, setState] = useState('loading');

  usePageEnter(pageRef, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const result = await api.getMyOrders();
        if (!cancelled) {
          setOrders(Array.isArray(result) ? result : []);
          setState('ready');
        }
      } catch {
        if (!cancelled) setState('error');
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const currentOrders = useMemo(() => orders.filter((order) => !HISTORY_STATUSES.has(order.status)), [orders]);
  const historyOrders = useMemo(() => orders.filter((order) => HISTORY_STATUSES.has(order.status)), [orders]);

  const statusText = (order) => {
    const label = statusLabel(order.status);
    if (label) return label;
    if (order.status === 'pending_payment') return lang === 'az' ? 'Ödəniş gözlənilir' : 'Payment pending';
    return order.status;
  };

  const paymentText = (value) => {
    const labels = {
      pending: lang === 'az' ? 'Gözlənilir' : 'Pending',
      paid: lang === 'az' ? 'Ödənilib' : 'Paid',
      failed: lang === 'az' ? 'Uğursuz' : 'Failed',
      refunded: lang === 'az' ? 'Geri qaytarılıb' : 'Refunded',
    };
    return labels[value] || value;
  };

  const section = {
    borderRadius: 'var(--radius-card)',
    boxShadow: 'var(--ring-card)',
    padding: '22px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 16,
  };

  const renderOrders = (items, emptyText) => {
    if (state === 'loading') {
      return <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)' }}>{t.profileLoading}</span>;
    }
    if (state === 'error') {
      return <span style={{ font: 'var(--type-meta)', color: 'var(--sale)' }}>{t.profileError}</span>;
    }
    if (!items.length) {
      return <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)' }}>{emptyText}</span>;
    }

    return items.map((order) => (
      <article
        key={order.id}
        style={{
          borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--ring-card)',
          padding: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 16,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', justifyContent: 'space-between', gap: 12 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
            <span style={{ font: 'var(--type-heading-20)' }}>{order.id}</span>
            <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>{order.date}</span>
          </div>
          <span
            style={{
              padding: '8px 14px',
              borderRadius: 'var(--radius-pill)',
              background: order.paymentStatus === 'paid' ? 'var(--ink)' : 'var(--surface-subtle)',
              color: order.paymentStatus === 'paid' ? 'var(--white)' : 'var(--ink-700)',
              font: 'var(--type-label-sm)',
            }}
          >
            {statusText(order)}
          </span>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {orderItemLines(order).map((item) => (
            <div key={item.name} style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 0 }}>
                <span style={{ font: 'var(--type-label-sm)' }}>{item.name}</span>
                <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>{item.qtyLine}</span>
              </div>
              <span style={{ font: 'var(--type-label-sm)', flexShrink: 0 }}>{item.lineTotal}</span>
            </div>
          ))}
        </div>

        <div style={{ height: 1, background: 'var(--line)' }} />

        <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
          {[
            { label: t.total, value: money(orderTotal(order)) },
            { label: t.profilePayment, value: paymentText(order.paymentStatus) },
            { label: t.trEta, value: order.eta || (lang === 'az' ? 'Hələ yoxdur' : 'Not assigned yet') },
          ].map((row) => (
            <div key={row.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ font: 'var(--type-caption-tight)', color: 'var(--ink-500)' }}>{row.label}</span>
              <span style={{ font: 'var(--type-label-sm)' }}>{row.value}</span>
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ font: 'var(--type-caption-tight)', color: 'var(--ink-500)' }}>{t.trNote}</span>
          <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{L(order.note)}</span>
        </div>
      </article>
    ));
  };

  return (
    <div
      ref={pageRef}
      style={{
        maxWidth: 1120,
        margin: '0 auto',
        padding: 'clamp(28px, 4vw, 56px) clamp(16px, 6.9vw, 100px) clamp(48px, 6vw, 80px)',
        boxSizing: 'content-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 16 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          <h1 style={{ margin: 0, font: 'var(--type-product-title)', fontSize: 'clamp(28px, 3.4vw, 40px)', textTransform: 'uppercase' }}>
            {t.profileTitle}
          </h1>
          <p style={{ margin: 0, maxWidth: 620, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty' }}>
            {t.profileSub}
          </p>
        </div>
        <PillButton size="md" tone="secondary" onClick={() => navigate('/track')}>
          {t.cfTrack}
        </PillButton>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : 'minmax(260px, 0.85fr) minmax(0, 1.5fr)', gap: 20, alignItems: 'start' }}>
        <section style={section}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: '50%',
                background: 'var(--surface-subtle)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Icon name="account" size={24} />
            </span>
            <span style={{ font: 'var(--type-heading-20)' }}>{t.profileInfo}</span>
          </div>
          <div style={{ height: 1, background: 'var(--line)' }} />
          {[
            { label: t.profileEmail, value: user?.email || '' },
            { label: t.profileName, value: user?.name || user?.email || '' },
            { label: t.profileRole, value: user?.role || '' },
          ].map((row) => (
            <div key={row.label} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
              <span style={{ font: 'var(--type-caption-tight)', color: 'var(--ink-500)' }}>{row.label}</span>
              <span style={{ font: 'var(--type-label-sm)', overflowWrap: 'anywhere' }}>{row.value}</span>
            </div>
          ))}
        </section>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          <section style={section}>
            <span style={{ font: 'var(--type-heading-20)' }}>{t.profileOrders}</span>
            {renderOrders(currentOrders, orders.length ? t.profileNoCurrent : t.profileNoOrders)}
          </section>

          <section style={section}>
            <span style={{ font: 'var(--type-heading-20)' }}>{t.profileHistory}</span>
            {renderOrders(historyOrders, orders.length ? t.profileNoHistory : t.profileNoOrders)}
          </section>
        </div>
      </div>
    </div>
  );
}
