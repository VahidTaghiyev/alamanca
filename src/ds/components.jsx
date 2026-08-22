// SHOP.CO design system components, ported 1:1 from the design-system bundle
// (_ds/shop-co-design-system-1da77695.../_ds_bundle.js). Styles are unchanged —
// every value here comes straight from the Figma-derived source.
import { Fragment } from 'react';
import { ICONS } from './icon-data.js';

// components/media/Icon.jsx
// Every glyph is an SVG exported from the source .fig, unretouched. Colour
// comes from `color`.
export function Icon({ name, size = 24, color = 'currentColor', className, style, ...rest }) {
  const g = ICONS[name];
  if (!g) return null;
  return (
    <span
      className={className}
      aria-hidden="true"
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        width: size,
        height: size,
        color,
        flexShrink: 0,
        ...style,
      }}
      {...rest}
    >
      <svg
        width={(g.w / 24) * size}
        height={(g.h / 24) * size}
        viewBox={g.viewBox}
        fill="currentColor"
        style={{ display: 'block', overflow: 'visible' }}
        dangerouslySetInnerHTML={{ __html: g.body }}
      />
    </span>
  );
}

// components/forms/PillButton.jsx
// The storefront's one and only button shape: a 62px-radius pill.
const PILL_TONES = {
  primary: { background: 'var(--ink)', color: 'var(--white)', boxShadow: 'none' },
  secondary: { background: 'transparent', color: 'var(--ink)', boxShadow: 'var(--ring-card)' },
  quiet: { background: 'var(--surface-subtle)', color: 'var(--ink)', boxShadow: 'none' },
  invert: { background: 'var(--white)', color: 'var(--ink)', boxShadow: 'none' },
};
const PILL_SIZES = {
  lg: { padding: '16px 54px', font: 'var(--type-label)', minHeight: 52 },
  md: { padding: '12px 16px', font: 'var(--type-label)', minHeight: 46 },
  sm: { padding: '16px 54px', font: 'var(--type-label-sm)', minHeight: 48 },
};
export function PillButton({
  tone = 'primary',
  size = 'lg',
  block = false,
  as = 'button',
  leading,
  trailing,
  children,
  className,
  style,
  ...rest
}) {
  const s = PILL_SIZES[size] ?? PILL_SIZES.lg;
  const t = PILL_TONES[tone] ?? PILL_TONES.primary;
  const Tag = as;
  return (
    <Tag
      className={className}
      type={as === 'button' ? rest.type || 'button' : undefined}
      style={{
        display: block ? 'flex' : 'inline-flex',
        width: block ? '100%' : undefined,
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: s.padding,
        minHeight: s.minHeight,
        font: s.font,
        border: 0,
        cursor: 'pointer',
        boxSizing: 'border-box',
        borderRadius: 'var(--radius-pill)',
        overflow: 'hidden',
        whiteSpace: 'nowrap',
        textDecoration: 'none',
        transition: 'opacity 150ms ease',
        ...t,
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.opacity = '0.85';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.opacity = '1';
      }}
      {...rest}
    >
      {leading}
      {children}
      {trailing}
    </Tag>
  );
}

// components/forms/SizeChip.jsx
const CHIP_SIZES = {
  sm: { padding: '10px 20px', font: 'var(--type-meta-tight)', minHeight: 39 },
  md: { padding: '12px 24px', font: 'var(--type-link)', minHeight: 46 },
};
export function SizeChip({ size = 'md', selected = false, as = 'button', children, className, style, ...rest }) {
  const s = CHIP_SIZES[size] ?? CHIP_SIZES.md;
  const Tag = as;
  return (
    <Tag
      className={className}
      type={as === 'button' ? 'button' : undefined}
      aria-pressed={selected}
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        padding: s.padding,
        minHeight: s.minHeight,
        font: s.font,
        border: 0,
        cursor: 'pointer',
        boxSizing: 'border-box',
        whiteSpace: 'nowrap',
        borderRadius: 'var(--radius-pill)',
        overflow: 'hidden',
        background: selected ? 'var(--ink)' : 'var(--surface-subtle)',
        color: selected ? 'var(--white)' : 'var(--ink-700)',
        transition: 'background 150ms ease, color 150ms ease',
        ...style,
      }}
      {...rest}
    >
      {children}
    </Tag>
  );
}

// components/forms/QuantityStepper.jsx
const STEPPER_SIZES = {
  lg: { width: 170, height: 52, padding: '16px 20px', glyph: 24, font: 'var(--type-label)' },
  sm: { width: 126, height: 44, padding: '12px 20px', glyph: 20, font: 'var(--type-label-sm)' },
};
export function QuantityStepper({ value = 1, min = 1, onChange, size = 'lg', className, style, ...rest }) {
  const s = STEPPER_SIZES[size] ?? STEPPER_SIZES.lg;
  const step = (d) => onChange && onChange(Math.max(min, value + d));
  const btn = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'none',
    border: 0,
    padding: 0,
    cursor: 'pointer',
    color: 'var(--ink)',
  };
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: s.width,
        height: s.height,
        padding: s.padding,
        boxSizing: 'border-box',
        borderRadius: 'var(--radius-pill)',
        background: 'var(--surface-subtle)',
        overflow: 'hidden',
        ...style,
      }}
      {...rest}
    >
      <button type="button" aria-label="Decrease quantity" onClick={() => step(-1)} style={btn}>
        <span
          style={{
            display: 'inline-flex',
            width: s.glyph,
            height: s.glyph,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <span style={{ width: s.glyph * 0.78, height: 2.25, borderRadius: 2, background: 'var(--ink)' }} />
        </span>
      </button>
      <span style={{ font: s.font, color: 'var(--ink)' }}>{value}</span>
      <button type="button" aria-label="Increase quantity" onClick={() => step(1)} style={btn}>
        <Icon name="plus" size={s.glyph} />
      </button>
    </div>
  );
}

// components/commerce/OrderSummaryRow.jsx
export function OrderSummaryRow({
  label = 'Subtotal',
  value = '$565',
  emphasis = false,
  negative = false,
  className,
  style,
  ...rest
}) {
  return (
    <div
      className={className}
      style={{
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        width: '100%',
        ...style,
      }}
      {...rest}
    >
      <span style={{ font: 'var(--type-row-20)', color: emphasis ? 'var(--ink)' : 'var(--ink-700)' }}>{label}</span>
      <span
        style={{
          font: emphasis ? 'var(--type-heading-24)' : 'var(--type-heading-20)',
          color: negative ? 'var(--sale)' : 'var(--ink)',
          textAlign: 'right',
        }}
      >
        {value}
      </span>
    </div>
  );
}

// components/navigation/Breadcrumb.jsx
export function Breadcrumb({ items = ['Home', 'Shop'], className, style, ...rest }) {
  return (
    <nav
      className={className}
      style={{ display: 'flex', flexDirection: 'row', alignItems: 'center', gap: 4, flexWrap: 'wrap', ...style }}
      {...rest}
    >
      {items.map((item, i) => {
        const label = typeof item === 'string' ? item : item.label;
        const onClick = typeof item === 'string' ? null : item.onClick;
        const last = i === items.length - 1;
        return (
          <Fragment key={label + i}>
            {onClick ? (
              <button
                type="button"
                onClick={onClick}
                style={{
                  font: 'var(--type-link)',
                  color: last ? 'var(--ink)' : 'var(--ink-700)',
                  whiteSpace: 'nowrap',
                  background: 'none',
                  border: 0,
                  padding: 0,
                  cursor: 'pointer',
                }}
              >
                {label}
              </button>
            ) : (
              <span
                style={{ font: 'var(--type-link)', color: last ? 'var(--ink)' : 'var(--ink-700)', whiteSpace: 'nowrap' }}
              >
                {label}
              </span>
            )}
            {!last ? (
              <Icon name="chevron-down" size={16} color="var(--ink-700)" style={{ transform: 'rotate(-90deg)' }} />
            ) : null}
          </Fragment>
        );
      })}
    </nav>
  );
}
