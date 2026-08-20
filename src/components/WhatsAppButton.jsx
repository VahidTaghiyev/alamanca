const WA = import.meta.env.VITE_WHATSAPP_NUMBER || '994501234567';

export function WhatsAppButton() {
  const href = `https://wa.me/${WA.replace(/\D/g, '')}?text=${encodeURIComponent('Salam, alamanca haqqında sualım var.')}`;

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="WhatsApp"
      style={{
        position: 'fixed',
        right: 20,
        bottom: 20,
        zIndex: 90,
        width: 56,
        height: 56,
        borderRadius: '50%',
        background: '#25D366',
        color: '#fff',
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 8px 24px rgba(0,0,0,0.18)',
        textDecoration: 'none',
        fontWeight: 700,
        fontSize: 22,
      }}
    >
      W
    </a>
  );
}
