import { useNavigate } from 'react-router-dom';
import { useStore } from '../store/StoreContext.jsx';
import { useGoShop, useGoSection } from '../store/UiContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';

export function Footer() {
  const { t, lang, rate } = useStore();
  const goShop = useGoShop();
  const goSection = useGoSection();
  const navigate = useNavigate();
  const { isAuthed } = useAuth();

  const go = (path) => {
    navigate(path);
    window.scrollTo(0, 0);
  };

  // Every link below lands on real content: a route, or a section that exists
  // on the homepage. Nothing here is a placeholder.
  const columns = [
    {
      title: t.footC1,
      links: [
        { label: t.fl1, onClick: () => goShop() },
        { label: t.fl2, onClick: () => goShop('men') },
        { label: t.fl3, onClick: () => goShop('women') },
        { label: t.fl4, onClick: () => goShop('unisex') },
      ],
    },
    {
      title: t.footC2,
      links: [
        { label: t.fl5, onClick: () => go('/track') },
        { label: t.fl6, onClick: () => go('/delivery-customs') },
        { label: t.fl7, onClick: () => go('/payment') },
        { label: t.fl8, onClick: () => goSection('contact') },
      ],
    },
    {
      title: t.footC3,
      links: [
        { label: t.fl9, onClick: () => goSection('how') },
        { label: t.fl10, onClick: () => go('/terms') },
        { label: t.fl11, onClick: () => goSection('pricing') },
        { label: t.fl12, onClick: () => go(isAuthed ? '/admin' : '/login') },
        { label: t.flPrivacy, onClick: () => go('/privacy') },
      ],
    },
  ];

  return (
    <footer style={{ background: 'var(--surface-subtle)', marginTop: 40 }}>
      <div
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          padding: 'clamp(32px, 4vw, 50px) clamp(16px, 6.9vw, 100px) 24px',
          boxSizing: 'content-box',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '32px 40px',
        }}
      >
        <div
          id="contact"
          style={{ flex: '1 1 300px', minWidth: 240, display: 'flex', flexDirection: 'column', gap: 20, scrollMarginTop: 80 }}
        >
          <span style={{ font: 'var(--type-wordmark-footer)', fontSize: 'clamp(26px, 3vw, 33px)', letterSpacing: '-0.02em' }}>
            alamanca
          </span>
          <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', maxWidth: 300, textWrap: 'pretty' }}>
            {t.footBlurb}
          </span>
          <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{t.footContact}</span>
        </div>

        {columns.map((col) => (
          <div
            key={col.title}
            style={{ flex: '1 1 160px', minWidth: 140, display: 'flex', flexDirection: 'column', gap: 20 }}
          >
            <span
              style={{
                font: 'var(--type-eyebrow)',
                letterSpacing: 'var(--tracking-eyebrow)',
                textTransform: 'uppercase',
              }}
            >
              {col.title}
            </span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14, alignItems: 'flex-start' }}>
              {col.links.map((l) => (
                <button
                  key={l.label}
                  type="button"
                  onClick={l.onClick}
                  style={{
                    font: 'var(--type-footer-link)',
                    color: 'var(--ink-700)',
                    background: 'none',
                    border: 0,
                    padding: 0,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.color = 'var(--ink)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.color = 'var(--ink-700)';
                  }}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 clamp(16px, 6.9vw, 100px)', boxSizing: 'content-box' }}>
        <div style={{ height: 1, background: 'var(--line)' }} />
      </div>

      <div
        style={{
          maxWidth: 1240,
          margin: '0 auto',
          padding: '20px clamp(16px, 6.9vw, 100px) 32px',
          boxSizing: 'content-box',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
        }}
      >
        <span style={{ font: 'var(--type-caption)', color: 'var(--ink-700)' }}>{t.copyright}</span>
        <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>
          {(lang === 'az' ? 'Bugünkü məzənnə: $1 = ' : 'Today’s rate: $1 = ') + Number(rate).toFixed(2) + ' ₼'}
        </span>
      </div>
    </footer>
  );
}
