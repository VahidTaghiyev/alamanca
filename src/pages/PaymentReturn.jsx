import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom';
import { Icon, PillButton } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useGoShop } from '../store/UiContext.jsx';
import { api } from '../lib/api.js';
import { usePageEnter, useEnterStagger } from '../anim/motion.js';

const CHECKOUT_KEY = 'alamanca.checkout.v1';

function loadCheckoutSnapshot() {
  try {
    const raw = sessionStorage.getItem(CHECKOUT_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function clearCheckoutSnapshot() {
  try {
    sessionStorage.removeItem(CHECKOUT_KEY);
  } catch {
    /* ignore */
  }
}

export function PaymentReturn() {
  const { t, placed, money, setPlaced } = useStore();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const goShop = useGoShop();
  const pageRef = useRef(null);
  const [snapshot, setSnapshot] = useState(() => placed || loadCheckoutSnapshot());
  const [fetchedOrder, setFetchedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  usePageEnter(pageRef, []);
  useEnterStagger(pageRef, '[data-confirm-block]', [snapshot?.order?.id, fetchedOrder?.id]);

  const status = params.get('status');
  const orderId = params.get('order');
  const success = status === 'success';
  const failed = status === 'failed';

  useEffect(() => {
    if (!success || !orderId) return undefined;

    let cancelled = false;
    setLoading(true);

    (async () => {
      try {
        const order = await api.getOrder(orderId);
        if (cancelled) return;
        setFetchedOrder(order);

        if (order.paymentStatus === 'paid') {
          setSnapshot((prev) => {
            const base = prev || { lines: [], sub: order.subtotalAzn, fee: order.feeAzn, email: order.email };
            return { ...base, order: { ...order, ...base.order, ...order } };
          });
          clearCheckoutSnapshot();
        }
      } catch {
        /* keep snapshot from session if API fails */
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [success, orderId]);

  if (!orderId && !snapshot) return <Navigate to="/track" replace />;

  const order = fetchedOrder || snapshot?.order;
  const sub = snapshot?.sub ?? order?.subtotalAzn ?? 0;
  const fee = snapshot?.fee ?? order?.feeAzn ?? 0;
  const paid = order?.paymentStatus === 'paid';

  if (success && loading && !order) {
    return (
      <div style={{ padding: 64, textAlign: 'center', font: 'var(--type-meta)', color: 'var(--ink-700)' }}>
        {t.trLoading}
      </div>
    );
  }

  if (success && (order || orderId) && (paid || !failed)) {
    const displayId = order?.id || orderId;
    const displayEta = order?.eta || '—';
    const displayTotal = order?.totalAzn != null ? money(order.totalAzn) : money(sub + fee);

    return (
      <div
        ref={pageRef}
        style={{
          maxWidth: 900,
          margin: '0 auto',
          padding: 'clamp(32px, 5vw, 64px) clamp(16px, 6.9vw, 100px) clamp(48px, 6vw, 80px)',
          boxSizing: 'content-box',
          display: 'flex',
          flexDirection: 'column',
          gap: 24,
        }}
      >
        <div data-confirm-block style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, textAlign: 'center' }}>
          <span
            style={{
              width: 64,
              height: 64,
              borderRadius: 'var(--radius-pill)',
              background: 'var(--ink)',
              color: 'var(--white)',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Icon name="check" size={28} />
          </span>
          <h1 style={{ margin: 0, font: 'var(--type-product-title)', fontSize: 'clamp(28px, 3.4vw, 40px)', textTransform: 'uppercase' }}>
            {t.paySuccessTitle}
          </h1>
          <p style={{ margin: 0, maxWidth: 460, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty' }}>
            {t.paySuccessSub}
          </p>
        </div>

        <div
          data-confirm-block
          style={{
            borderRadius: 'var(--radius-card)',
            boxShadow: 'var(--ring-card)',
            padding: '22px 24px',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px 24px',
          }}
        >
          {[
            { l: t.cfOrderId, v: displayId, big: true },
            { l: t.trEta, v: displayEta, big: false },
            { l: t.total, v: displayTotal, big: true },
          ].map((cell) => (
            <div key={cell.l} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ font: 'var(--type-caption-tight)', color: 'var(--ink-500)', textTransform: 'uppercase', letterSpacing: '1.4px' }}>
                {cell.l}
              </span>
              <span style={{ font: cell.big ? 'var(--type-heading-24)' : 'var(--type-label)' }}>{cell.v}</span>
            </div>
          ))}
        </div>

        <div data-confirm-block style={{ display: 'flex', flexWrap: 'wrap', gap: 12 }}>
          <PillButton
            onClick={() => {
              clearCheckoutSnapshot();
              setPlaced(null);
              navigate(`/track?order=${encodeURIComponent(displayId)}`);
              window.scrollTo(0, 0);
            }}
          >
            {t.cfTrack}
          </PillButton>
          <PillButton
            tone="secondary"
            onClick={() => {
              clearCheckoutSnapshot();
              setPlaced(null);
              goShop();
            }}
          >
            {t.continueShopping}
          </PillButton>
        </div>
      </div>
    );
  }

  if (failed) {
    return (
      <div
        ref={pageRef}
        style={{
          maxWidth: 560,
          margin: '0 auto',
          padding: 'clamp(32px, 5vw, 64px) clamp(16px, 6.9vw, 100px) clamp(48px, 6vw, 80px)',
          textAlign: 'center',
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          alignItems: 'center',
        }}
      >
        <h1 style={{ margin: 0, font: 'var(--type-product-title)', fontSize: 'clamp(28px, 3.4vw, 40px)', textTransform: 'uppercase', color: 'var(--sale)' }}>
          {t.payFailedTitle}
        </h1>
        <p style={{ margin: 0, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{t.payFailedSub}</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, justifyContent: 'center' }}>
          <PillButton onClick={() => navigate('/checkout')}>{t.payRetry}</PillButton>
          <PillButton
            tone="secondary"
            onClick={() => {
              clearCheckoutSnapshot();
              setPlaced(null);
              goShop();
            }}
          >
            {t.continueShopping}
          </PillButton>
        </div>
      </div>
    );
  }

  return <Navigate to="/track" replace />;
}

export { CHECKOUT_KEY };
