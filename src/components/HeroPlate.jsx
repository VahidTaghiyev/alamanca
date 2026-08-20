// The hero's product visual. Follows the same plate language the design uses
// wherever a bottle has no photograph.
export function HeroPlate() {
  return (
    <span
      style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <span style={{ width: 44, height: 34, borderRadius: '5px 5px 0 0', background: 'rgba(0,0,0,0.09)' }} />
      <span
        style={{
          width: 182,
          height: 258,
          borderRadius: 10,
          background: 'rgba(0,0,0,0.07)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '0 18px',
          boxSizing: 'border-box',
        }}
      >
        <span
          style={{
            font: 'var(--type-heading-20)',
            fontFamily: 'var(--font-display)',
            textTransform: 'uppercase',
            letterSpacing: '1.4px',
            color: 'rgba(0,0,0,0.42)',
            textAlign: 'center',
            lineHeight: 1.3,
          }}
        >
          alamanca
        </span>
      </span>
      <span
        style={{
          marginTop: 20,
          font: 'var(--type-caption-tight)',
          color: 'var(--ink-500)',
          textTransform: 'uppercase',
          letterSpacing: '1.6px',
        }}
      >
        Jomashop → Baku
      </span>
    </span>
  );
}
