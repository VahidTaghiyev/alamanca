import { useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { PillButton } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useAuth } from '../auth/AuthContext.jsx';
import { usePageEnter, useEnterStagger } from '../anim/motion.js';

export function Signup() {
  const { t, toastKey } = useStore();
  const { isAuthed, signup } = useAuth();
  const navigate = useNavigate();
  const pageRef = useRef(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [reveal, setReveal] = useState(false);
  const [errors, setErrors] = useState({});
  const [failed, setFailed] = useState('');
  const [busy, setBusy] = useState(false);

  usePageEnter(pageRef, []);
  useEnterStagger(pageRef, '[data-login-block]', []);

  if (isAuthed) return <Navigate to="/" replace />;

  const field = (value, onChange, placeholder, type, hasError, extra) => (
    <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
      <input
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        type={type}
        autoComplete={type === 'password' ? 'new-password' : 'email'}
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
    if (!password || password.length < 8) next.password = t.signupReqPassword;
    setFailed('');
    if (Object.keys(next).length) {
      setErrors(next);
      return;
    }
    setErrors({});
    setBusy(true);
    try {
      const result = await signup(email, password);
      if (result.ok) {
        toastKey('toastSignedUp');
        navigate('/', { replace: true });
        window.scrollTo(0, 0);
      } else {
        setFailed(result.message || t.signupBad);
      }
    } catch (err) {
      setFailed(err.data?.message || err.message || t.signupBad);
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
          {t.signupTitle}
        </h1>
        <p style={{ margin: 0, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{t.signupSub}</p>
      </div>

      <form
        data-login-block
        onSubmit={submit}
        method="post"
        action="/api/auth/signup"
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
              setFailed('');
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
              setFailed('');
            },
            t.signupPasswordPh,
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
            {failed}
          </div>
        ) : null}

        <PillButton
          as="button"
          type="submit"
          block
          disabled={busy}
          style={busy ? { opacity: 0.7, pointerEvents: 'none' } : undefined}
        >
          {busy ? t.signupBusy : t.signupCta}
        </PillButton>

        <button
          type="button"
          onClick={() => {
            navigate('/login');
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
          {t.signupHasAccount}
        </button>
      </form>
    </div>
  );
}
