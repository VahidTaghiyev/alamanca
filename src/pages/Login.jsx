import { useRef, useState } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { PillButton } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { usePageEnter, useEnterStagger } from '../anim/motion.js';

const DEMO_ADMIN = { email: 'alamanca@admin.az', password: 'adminaz' };

export function Login() {
  const { t, toastKey } = useStore();
  const { isAuthed, isAdmin, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const pageRef = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);
  const [errors, setErrors] = useState({});
  const [failed, setFailed] = useState(false);
  const [busy, setBusy] = useState(false);

  usePageEnter(pageRef, []);
  useEnterStagger(pageRef, '[data-login-block]', []);

  const requestedPath = typeof location.state?.from === 'string' ? location.state.from : '';
  const target = requestedPath || (isAdmin ? '/admin' : '/');

  // Already signed in — there is nothing to log into.
  if (isAuthed) return <Navigate to={isAdmin || !target.startsWith('/admin') ? target : '/'} replace />;

  const field = (value, onChange, placeholder, type, hasError, extra) => (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        type={type}
        autoComplete={type === 'password' ? 'current-password' : 'email'}
        style={{
          flex: 1,
          height: 48,
          padding: extra ? '0 76px 0 16px' : '0 16px',
          boxSizing: 'border-box',
          border: 0,
          borderRadius: 'var(--radius-pill)',
          background: 'var(--surface-subtle)',
          font: 'var(--type-link)',
          color: 'var(--ink)',
          boxShadow: hasError ? 'inset 0 0 0 1px var(--sale)' : 'none',
        }}
      />
      {extra}
    </div>
  );

  const submit = async (e) => {
    e.preventDefault();
    if (busy) return;
    const next = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = t.loginReqEmail;
    if (!password) next.password = t.loginReqPassword;
    setFailed(false);
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const result = await login(email, password);
      if (result.ok) {
        toastKey('toastLoggedIn');
        const dest = result.user?.role === 'admin' || !target.startsWith('/admin') ? target : '/';
        navigate(dest, { replace: true });
        window.scrollTo(0, 0);
      } else {
        setFailed(true);
      }
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      ref={pageRef}
      style={{
        maxWidth: 520,
        margin: '0 auto',
        padding: 'clamp(32px, 5vw, 64px) clamp(16px, 6.9vw, 100px) clamp(48px, 6vw, 80px)',
        boxSizing: 'content-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <div data-login-block style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
        <h1
          style={{
            margin: 0,
            font: 'var(--type-product-title)',
            fontSize: 'clamp(28px, 3.4vw, 40px)',
            textTransform: 'uppercase',
          }}
        >
          {t.loginTitle}
        </h1>
        <p style={{ margin: 0, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{t.loginSub}</p>
      </div>

      <form
        data-login-block
        onSubmit={submit}
        style={{
          borderRadius: 'var(--radius-card)',
          boxShadow: 'var(--ring-card)',
          padding: '24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 18,
        }}
      >
        <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{t.loginEmail}</span>
          {field(
            email,
            (e) => {
              setEmail(e.target.value);
              setFailed(false);
            },
            t.loginEmailPh,
            'email',
            !!errors.email,
            null,
          )}
          {errors.email ? <span style={{ font: 'var(--type-caption)', color: 'var(--sale)' }}>{errors.email}</span> : null}
        </label>

        <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{t.loginPassword}</span>
          {field(
            password,
            (e) => {
              setPassword(e.target.value);
              setFailed(false);
            },
            t.loginPasswordPh,
            reveal ? 'text' : 'password',
            !!errors.password,
            <button
              type="button"
              onClick={() => setReveal(!reveal)}
              style={{
                position: 'absolute',
                right: 16,
                background: 'none',
                border: 0,
                padding: 0,
                cursor: 'pointer',
                font: 'var(--type-caption-tight)',
                color: 'var(--ink-700)',
              }}
            >
              {reveal ? t.loginHide : t.loginShow}
            </button>,
          )}
          {errors.password ? (
            <span style={{ font: 'var(--type-caption)', color: 'var(--sale)' }}>{errors.password}</span>
          ) : null}
        </label>

        {failed ? (
          <div
            style={{
              borderRadius: 14,
              boxShadow: 'inset 0 0 0 1px rgba(255,51,51,0.35)',
              padding: '12px 16px',
              font: 'var(--type-meta)',
              color: 'var(--sale)',
            }}
          >
            {t.loginBad}
          </div>
        ) : null}

        <PillButton
          as="button"
          type="submit"
          block
          disabled={busy}
          style={busy ? { opacity: 0.7, pointerEvents: 'none' } : undefined}
        >
          {busy ? t.loginBusy : t.loginCta}
        </PillButton>

        <button
          type="button"
          onClick={() => {
            navigate('/signup');
            window.scrollTo(0, 0);
          }}
          style={{
            background: 'none',
            border: 0,
            padding: 0,
            cursor: 'pointer',
            font: 'var(--type-label-sm)',
            color: 'var(--ink-700)',
            alignSelf: 'center',
          }}
        >
          {t.signupCtaLink}
        </button>

        <button
          type="button"
          onClick={() => {
            navigate('/');
            window.scrollTo(0, 0);
          }}
          style={{
            background: 'none',
            border: 0,
            padding: 0,
            cursor: 'pointer',
            font: 'var(--type-label-sm)',
            color: 'var(--ink-700)',
            alignSelf: 'center',
          }}
        >
          {t.loginBack}
        </button>
      </form>

      {/* Default credentials from seed — change in production. */}
      <div
        data-login-block
        style={{
          background: 'var(--surface-subtle)',
          borderRadius: 'var(--radius-card)',
          padding: '22px 24px',
          display: 'flex',
          flexDirection: 'column',
          gap: 10,
        }}
      >
        <span style={{ font: 'var(--type-label)' }}>{t.loginDemoT}</span>
        <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{t.loginDemoD}</span>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginTop: 4 }}>
          <span style={{ font: 'var(--type-meta-tight)' }}>{DEMO_ADMIN.email}</span>
          <span style={{ font: 'var(--type-meta-tight)' }}>{DEMO_ADMIN.password}</span>
        </div>
        <div style={{ marginTop: 8 }}>
          <PillButton
            tone="secondary"
            size="md"
            onClick={() => {
              setEmail(DEMO_ADMIN.email);
              setPassword(DEMO_ADMIN.password);
              setErrors({});
              setFailed(false);
            }}
          >
            {t.loginFill}
          </PillButton>
        </div>
      </div>
    </div>
  );
}
