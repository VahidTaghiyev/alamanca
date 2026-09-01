import { useState } from 'react';

// The design specifies a typographic "plate" wherever a product has no
// photography, and a cover-filling photo on a 20px plate where it does.
// Admins set the photo from the admin panel; if the URL fails to load we fall
// straight back to the plate so the layout never breaks.
const VARIANTS = {
  card: {
    cap: { width: 26, height: 20, radius: '3px 3px 0 0' },
    body: { width: 106, height: 150, radius: 6, pad: '0 10px' },
    brandFont: 'var(--type-caption-tight)',
    brandTracking: '1px',
    brandLine: 1.25,
    concFont: 'var(--type-micro)',
    concGap: 16,
    concTracking: '1.6px',
  },
  modal: {
    cap: { width: 34, height: 26, radius: '4px 4px 0 0' },
    body: { width: 138, height: 196, radius: 8, pad: '0 14px' },
    brandFont: 'var(--type-label-sm)',
    brandTracking: '1.2px',
    brandLine: 1.3,
    concFont: 'var(--type-caption-tight)',
    concGap: 18,
    concTracking: '1.6px',
  },
  cart: { plain: { width: 44, height: 66, radius: 4 } },
  row: { plain: { width: 18, height: 28, radius: 3 } },
  rowMobile: { plain: { width: 20, height: 32, radius: 3 } },
};

export function ProductImage({ product, variant = 'card', alt }) {
  const v = VARIANTS[variant] || VARIANTS.card;
  const src = product?.image || '';
  // Remembering the URL that failed (rather than a flag) means a new URL gets
  // its own chance to load without an effect resetting state.
  const [failedSrc, setFailedSrc] = useState('');

  if (src && failedSrc !== src) {
    return (
      <img
        src={src}
        alt={alt || `${product.brand} ${product.name}`}
        loading="lazy"
        decoding="async"
        onError={() => setFailedSrc(src)}
        style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover' }}
      />
    );
  }

  if (v.plain) {
    return (
      <span
        style={{
          width: v.plain.width,
          height: v.plain.height,
          borderRadius: v.plain.radius,
          background: variant === 'cart' ? 'rgba(0,0,0,0.07)' : 'rgba(0,0,0,0.1)',
        }}
      />
    );
  }

  return (
    <span
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 0,
      }}
    >
      <span
        style={{ width: v.cap.width, height: v.cap.height, borderRadius: v.cap.radius, background: 'rgba(0,0,0,0.09)' }}
      />
      <span
        style={{
          width: v.body.width,
          height: v.body.height,
          borderRadius: v.body.radius,
          background: 'rgba(0,0,0,0.07)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: v.body.pad,
          boxSizing: 'border-box',
        }}
      >
        <span
          style={{
            font: v.brandFont,
            fontFamily: 'var(--font-display)',
            textTransform: 'uppercase',
            letterSpacing: v.brandTracking,
            color: 'rgba(0,0,0,0.42)',
            textAlign: 'center',
            lineHeight: v.brandLine,
          }}
        >
          {product?.brand}
        </span>
      </span>
      <span
        style={{
          marginTop: v.concGap,
          font: v.concFont,
          color: 'var(--ink-500)',
          textTransform: 'uppercase',
          letterSpacing: v.concTracking,
        }}
      >
        {product?.conc}
      </span>
    </span>
  );
}
