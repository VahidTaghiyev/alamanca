import { useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useUi, useGoShop, useGoSection } from '../store/UiContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { useOverlayEnter } from '../anim/motion.js';

export function MobileMenu() {
  const { t, toastKey } = useStore();
  const { q, setQ, menuOpen, setMenuOpen } = useUi();
  const { isAuthed, isAdmin, logout } = useAuth();
  const goShop = useGoShop();
  const goSection = useGoSection();
  const navigate = useNavigate();
  const overlayRef = useRef(null);
  useOverlayEnter(overlayRef, menuOpen);

  if (!menuOpen) return null;

  const close = () => setMenuOpen(false);
  const go = (path) => {
    close();
    navigate(path);
    window.scrollTo(0, 0);
  };

  const items = [
    { label: t.navShop, onClick: () => goShop() },
    { label: t.navHow, onClick: () => goSection('how') },
    { label: t.navTrack, onClick: () => go('/track') },
  ];

  return (
    <div ref={overlayRef} style={{ position: 'fixed', inset: 0, zIndex: 60, background: 'rgba(0,0,0,0.45)' }} onClick={close}>
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: 'var(--white)',
          padding: '20px 20px 28px',
          display: 'flex',
          flexDirection: 'column',
          gap: 4,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <span style={{ font: 'var(--type-wordmark-mobile)', letterSpacing: '-0.02em' }}>alamanca</span>
          <button
            type="button"
            onClick={close}
            aria-label="Close"
            style={{ background: 'none', border: 0, padding: 0, cursor: 'pointer', display: 'inline-flex' }}
          >
            <Icon name="close" size={20} />
          </button>
        </div>

        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            height: 48,
            padding: '12px 16px',
            boxSizing: 'border-box',
            borderRadius: 'var(--radius-pill)',
            background: 'var(--surface-subtle)',
            marginBottom: 8,
          }}
        >
          <Icon name="search" size={24} color="var(--ink-500)" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') goShop();
            }}
            placeholder={t.searchPh}
            style={{
              flex: 1,
              minWidth: 0,
              border: 0,
              outline: 'none',
              background: 'transparent',
              font: 'var(--type-link)',
              color: 'var(--ink)',
              padding: 0,
            }}
          />
        </label>

        {items.map((n) => (
          <button
            key={n.label}
            type="button"
            onClick={n.onClick}
            style={{
              font: 'var(--type-heading-20)',
              color: 'var(--ink)',
              padding: '14px 0',
              borderBottom: '1px solid var(--line)',
              background: 'none',
              border: 0,
              borderBottomWidth: 1,
              borderBottomStyle: 'solid',
              borderBottomColor: 'var(--line)',
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            {n.label}
          </button>
        ))}

        <button
          type="button"
          onClick={async () => {
            if (isAuthed) {
              await logout();
              toastKey('toastLoggedOut');
              go('/');
            } else {
              go('/login');
            }
          }}
          style={{
            font: 'var(--type-heading-20)',
            color: 'var(--ink)',
            padding: '14px 0',
            background: 'none',
            border: 0,
            borderBottom: '1px solid var(--line)',
            cursor: 'pointer',
            textAlign: 'left',
          }}
        >
          {isAuthed ? t.logout : t.login}
        </button>

        {isAdmin ? (
          <button
            type="button"
            onClick={() => go('/admin')}
            style={{
              font: 'var(--type-meta-tight)',
              color: 'var(--ink-700)',
              padding: '16px 0 0',
              background: 'none',
              border: 0,
              cursor: 'pointer',
              textAlign: 'left',
            }}
          >
            {t.adminView}
          </button>
        ) : null}
      </div>
    </div>
  );
}
