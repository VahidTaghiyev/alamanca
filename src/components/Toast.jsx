import { useEffect, useRef } from 'react';
import { Icon } from '../ds/components.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { gsap, prefersReducedMotion } from '../anim/motion.js';

export function Toast() {
  const { toast } = useStore();
  const pillRef = useRef(null);

  useEffect(() => {
    const el = pillRef.current;
    if (!el || !toast || prefersReducedMotion()) return;
    gsap.fromTo(el, { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 0.28, ease: 'power2.out' });
  }, [toast]);

  if (!toast) return null;

  return (
    // The wrapper owns the centring transform so the tween can drive `y` freely.
    <div style={{ position: 'fixed', left: '50%', bottom: 28, transform: 'translateX(-50%)', zIndex: 90 }}>
      <div
        ref={pillRef}
        role="status"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '14px 22px',
          borderRadius: 'var(--radius-pill)',
          background: 'var(--ink)',
          color: 'var(--white)',
          boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
        }}
      >
        <Icon name="check" size={18} />
        <span style={{ font: 'var(--type-label-sm)', whiteSpace: 'nowrap' }}>{toast}</span>
      </div>
    </div>
  );
}
