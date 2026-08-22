import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { usePageEnter } from '../anim/motion.js';
import { Dashboard } from './admin/Dashboard.jsx';
import { Products } from './admin/Products.jsx';
import { Orders } from './admin/Orders.jsx';
import { Settings } from './admin/Settings.jsx';

const TABS = ['dash', 'products', 'orders', 'settings'];

export function Admin() {
  const { t, orders, toastKey, loadAdminOrders } = useStore();
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [params, setParams] = useSearchParams();
  const pageRef = useRef(null);
  usePageEnter(pageRef, []);

  useEffect(() => {
    loadAdminOrders().catch(() => {});
  }, [loadAdminOrders]);

  const tabParam = params.get('tab');
  const tab = TABS.includes(tabParam) ? tabParam : 'dash';
  const [selectedOrder, setSelectedOrder] = useState(orders[0]?.id ?? null);

  const setTab = (next) => setParams(next === 'dash' ? {} : { tab: next }, { replace: true });

  const tabs = [
    ['dash', t.adDash],
    ['products', t.adProducts],
    ['orders', t.adOrders],
    ['settings', t.adSettings],
  ];

  return (
    <div ref={pageRef} style={{ background: 'var(--white)' }}>
      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '20px clamp(16px, 6.9vw, 100px) 0', boxSizing: 'content-box' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 16 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h1 style={{ margin: 0, font: 'var(--type-heading-24)', fontFamily: 'var(--font-display)', textTransform: 'uppercase' }}>
              {t.adTitle}
            </h1>
            <span
              style={{
                padding: '5px 12px',
                borderRadius: 'var(--radius-pill)',
                background: 'var(--surface-subtle)',
                font: 'var(--type-micro)',
                textTransform: 'uppercase',
                letterSpacing: '1.4px',
                color: 'var(--ink-700)',
              }}
            >
              {t.internal}
            </span>
            {user ? (
              <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>
                {`${t.loggedInAs} ${user.email}`}
              </span>
            ) : null}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
            <button
              type="button"
              onClick={() => {
                navigate('/');
                window.scrollTo(0, 0);
              }}
              style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}
            >
              {t.backStore}
            </button>
            <button
              type="button"
              onClick={async () => {
                await logout();
                toastKey('toastLoggedOut');
                navigate('/');
                window.scrollTo(0, 0);
              }}
              style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}
            >
              {t.logout}
            </button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            gap: 6,
            marginTop: 20,
            borderBottom: '1px solid var(--line)',
            overflowX: 'auto',
            scrollbarWidth: 'none',
          }}
        >
          {tabs.map(([v, label]) => (
            <button
              key={v}
              type="button"
              onClick={() => setTab(v)}
              style={{
                background: 'none',
                border: 0,
                cursor: 'pointer',
                padding: '12px 14px',
                whiteSpace: 'nowrap',
                font: tab === v ? 'var(--type-label)' : 'var(--type-link)',
                color: tab === v ? 'var(--ink)' : 'var(--ink-700)',
                borderBottom: `2px solid ${tab === v ? 'var(--ink)' : 'transparent'}`,
                marginBottom: -1,
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          padding: '24px clamp(16px, 6.9vw, 100px) clamp(48px, 6vw, 80px)',
          boxSizing: 'content-box',
        }}
      >
        {tab === 'dash' ? (
          <Dashboard
            onAllOrders={() => setTab('orders')}
            onOpenOrder={(id) => {
              setSelectedOrder(id);
              setTab('orders');
            }}
          />
        ) : null}
        {tab === 'products' ? <Products /> : null}
        {tab === 'orders' ? <Orders key={selectedOrder} selectedId={selectedOrder} onSelect={setSelectedOrder} /> : null}
        {tab === 'settings' ? <Settings /> : null}
      </div>
    </div>
  );
}
