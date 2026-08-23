import { useEffect, useRef } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useUi, useGoShop, useGoSection } from '../store/UiContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { gsap, prefersReducedMotion } from '../anim/motion.js';

export function Header() {
  const { t, lang, setLang, isDesktop, isMobile, cartCount, toastKey } = useStore();
  const { q, setQ, menuOpen, setMenuOpen } = useUi();
  const { isAuthed, isAdmin, user, logout } = useAuth();
  const goShop = useGoShop();
  const goSection = useGoSection();
  const navigate = useNavigate();
  const location = useLocation();
  const badgeRef = useRef(null);

  const onShop = location.pathname === '/perfumes' || location.pathname.startsWith('/perfumes/');
  const onTrack = location.pathname === '/track';

  // The cart badge gives a single small pop when its count changes — the one
  // piece of feedback motion in the header.
  useEffect(() => {
    const el = badgeRef.current;
    if (!el || !cartCount || prefersReducedMotion()) return;
    gsap.fromTo(el, { scale: 0.6 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' });
  }, [cartCount]);

  const navItems = [
    { label: t.navShop, onClick: () => goShop(), active: onShop },
    { label: t.navHow, onClick: () => goSection('how'), active: false },
    { label: t.navTrack, onClick: () => navigate('/track'), active: onTrack },
  ];

  const iconBtn = {
    background: 'none',
    border: 0,
    padding: 0,
    cursor: 'pointer',
    display: 'inline-flex',
    color: 'var(--ink)',
  };

  const onLoginClick = async () => {
    if (isAuthed) {
      await logout();
      toastKey('toastLoggedOut');
      navigate('/');
    } else {
      navigate('/login');
    }
  };

  return (
    <>
      <div
        style={{
          background: 'var(--surface-invert)',
          color: 'var(--white)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 8,
          padding: '10px 16px',
          textAlign: 'center',
        }}
      >
        <span style={{ font: 'var(--type-caption-tight)' }}>{t.promo}</span>
      </div>

      <header
        style={{
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          // The login control is an extra item in a header that was drawn to
          // fit exactly at 390px, so the mobile gaps tighten to make room.
          gap: isMobile ? 12 : 24,
          maxWidth: 1240,
          width: '100%',
          margin: '0 auto',
          padding: '22px clamp(16px, 6.9vw, 100px)',
          boxSizing: 'border-box',
        }}
      >
        {isMobile ? (
          <button type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Menu" style={iconBtn}>
            <Icon name="menu" size={24} />
          </button>
        ) : null}

        <Link
          to="/"
          onClick={() => window.scrollTo(0, 0)}
          style={{
            font: 'var(--type-wordmark)',
            fontSize: 'clamp(25px, 3vw, 32px)',
            color: 'var(--ink)',
            flexShrink: 0,
            letterSpacing: '-0.02em',
          }}
        >
          alamanca
        </Link>

        {isDesktop ? (
          <nav style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 24, flexShrink: 0 }}>
            {navItems.map((n) => (
              <button
                key={n.label}
                type="button"
                onClick={n.onClick}
                style={{
                  font: 'var(--type-link)',
                  color: 'var(--ink)',
                  whiteSpace: 'nowrap',
                  paddingBottom: 2,
                  background: 'none',
                  border: 0,
                  cursor: 'pointer',
                  borderBottom: `2px solid ${n.active ? 'var(--ink)' : 'transparent'}`,
                }}
              >
                {n.label}
              </button>
            ))}
          </nav>
        ) : null}

        {isDesktop ? (
          <label
            style={{
              display: 'flex',
              flexDirection: 'row',
              alignItems: 'center',
              gap: 12,
              height: 48,
              padding: '12px 16px',
              boxSizing: 'border-box',
              borderRadius: 'var(--radius-pill)',
              background: 'var(--surface-subtle)',
              cursor: 'text',
              flexGrow: 1,
              minWidth: 220,
            }}
          >
            <Icon name="search" size={24} color="var(--ink-500)" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => {
                if (!onShop) goShop();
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
        ) : null}

        <div
          style={{
            marginLeft: 'auto',
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            gap: isMobile ? 10 : 14,
            flexShrink: 0,
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, paddingRight: 2 }}>
            <button
              type="button"
              onClick={() => setLang('en')}
              style={{
                background: 'none',
                border: 0,
                cursor: 'pointer',
                padding: '4px 2px',
                font: 'var(--type-caption-tight)',
                color: lang === 'en' ? 'var(--ink)' : 'var(--ink-500)',
              }}
            >
              EN
            </button>
            <span style={{ font: 'var(--type-caption-tight)', color: 'var(--ink-300)' }}>/</span>
            <button
              type="button"
              onClick={() => setLang('az')}
              style={{
                background: 'none',
                border: 0,
                cursor: 'pointer',
                padding: '4px 2px',
                font: 'var(--type-caption-tight)',
                color: lang === 'az' ? 'var(--ink)' : 'var(--ink-500)',
              }}
            >
              AZ
            </button>
          </div>

          {isAdmin ? (
            <button
              type="button"
              onClick={() => navigate('/admin')}
              title={t.adminView}
              aria-label={t.adminView}
              style={iconBtn}
            >
              <Icon name="filter-sliders" size={24} />
            </button>
          ) : null}

          <button
            type="button"
            onClick={() => {
              navigate('/profile');
              window.scrollTo(0, 0);
            }}
            title={t.profile}
            aria-label={t.profile}
            style={{ ...iconBtn, color: isAuthed ? 'var(--ink)' : 'var(--ink-500)' }}
          >
            <Icon name="account" size={24} />
          </button>

          <button
            type="button"
            onClick={() => {
              navigate('/cart');
              window.scrollTo(0, 0);
            }}
            aria-label={t.cartTitle}
            style={{ ...iconBtn, position: 'relative' }}
          >
            <Icon name="cart" size={24} />
            {cartCount > 0 ? (
              <span
                ref={badgeRef}
                style={{
                  position: 'absolute',
                  top: -6,
                  right: -8,
                  minWidth: 18,
                  height: 18,
                  padding: '0 5px',
                  boxSizing: 'border-box',
                  borderRadius: 'var(--radius-pill)',
                  background: 'var(--ink)',
                  color: 'var(--white)',
                  font: 'var(--type-micro)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                {cartCount}
              </span>
            ) : null}
          </button>

          <button
            type="button"
            onClick={onLoginClick}
            aria-label={isAuthed ? t.logout : t.login}
            title={isAuthed ? `${t.loggedInAs} ${user?.email}` : t.login}
            style={{
              ...iconBtn,
              alignItems: 'center',
              minHeight: 40,
              padding: '8px 16px',
              border: '1px solid var(--line)',
              borderRadius: 'var(--radius-pill)',
              boxSizing: 'border-box',
              font: 'var(--type-label-sm)',
              color: 'var(--ink)',
              background: 'var(--white)',
            }}
          >
            <span>{isAuthed ? t.logout : t.login}</span>
          </button>
        </div>
      </header>
      <div style={{ height: 1, background: 'var(--line)', width: '100%' }} />
    </>
  );
}
