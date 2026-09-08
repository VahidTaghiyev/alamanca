import { useState } from 'react';
import { PillButton } from '../../ds/components.jsx';
import { useStore } from '../../store/StoreContext.jsx';
import { triggerPerfumeRevalidation } from '../../lib/perfumes.js';

export function Settings() {
  const { t, rate, fee, money, toastKey, saveSettings, eraseProducts } = useStore();
  const [rateDraft, setRateDraft] = useState(Number(rate).toFixed(2));
  const [feeDraft, setFeeDraft] = useState(String(fee));
  const [isErasing, setIsErasing] = useState(false);

  const save = async () => {
    const nextRate = Number(rateDraft) || rate;
    const nextFee = Number(feeDraft) || 0;
    await saveSettings(nextRate, nextFee);
    setRateDraft(nextRate.toFixed(2));
    setFeeDraft(String(nextFee));
    toastKey('toastSettings');
  };

  const handleErase = async () => {
    const confirmMsg =
      t.apEraseDbConfirm ||
      'Are you sure you want to completely erase the fragrance database? All fragrances will be permanently deleted.';
    if (!window.confirm(confirmMsg)) return;
    setIsErasing(true);
    try {
      const res = await eraseProducts();
      triggerPerfumeRevalidation(['/perfumes']);
      toastKey('toastDatabaseErased');
      alert(`Fragrance database erased! (${res?.count ?? 0} fragrances deleted)`);
    } catch (err) {
      alert('Failed to erase database: ' + (err.message || 'Unknown error'));
    } finally {
      setIsErasing(false);
    }
  };

  const bigField = {
    height: 48,
    padding: '0 16px',
    boxSizing: 'border-box',
    border: 0,
    borderRadius: 'var(--radius-pill)',
    background: 'var(--surface-subtle)',
    font: 'var(--type-heading-20)',
    color: 'var(--ink)',
  };
  const card = {
    flex: '1 1 340px',
    minWidth: 280,
    borderRadius: 'var(--radius-card)',
    boxShadow: 'var(--ring-card)',
    padding: '22px 24px 24px',
    display: 'flex',
    flexDirection: 'column',
    gap: 18,
  };

  return (
    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 20, alignItems: 'flex-start' }}>
      <div style={card}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ font: 'var(--type-heading-20)' }}>{t.asCurrency}</span>
          <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{t.asRateNote}</span>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{t.asRateLabel}</span>
          <input value={rateDraft} onChange={(e) => setRateDraft(e.target.value)} style={bigField} />
        </label>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 4,
            borderTop: '1px solid var(--line)',
          }}
        >
          <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)', paddingTop: 12 }}>{t.asExample}</span>
          <span style={{ font: 'var(--type-label-sm)', paddingTop: 12 }}>
            {`$100 = ${money(100 * (Number(rateDraft) || Number(rate)))}`}
          </span>
        </div>
      </div>

      <div style={card}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ font: 'var(--type-heading-20)' }}>{t.asShip}</span>
          <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>{t.asFeeNote}</span>
        </div>
        <label style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <span style={{ font: 'var(--type-label-sm)', color: 'var(--ink-700)' }}>{t.asFeeLabel}</span>
          <input value={feeDraft} onChange={(e) => setFeeDraft(e.target.value)} style={bigField} />
        </label>
        <div
          style={{
            display: 'flex',
            alignItems: 'baseline',
            justifyContent: 'space-between',
            gap: 12,
            paddingTop: 4,
            borderTop: '1px solid var(--line)',
          }}
        >
          <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)', paddingTop: 12 }}>{t.asStorefront}</span>
          <span style={{ font: 'var(--type-label-sm)', paddingTop: 12 }}>{money(Number(feeDraft) || 0)}</span>
        </div>
      </div>

      <div style={{ ...card, border: '1px solid var(--sale-tint)' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <span style={{ font: 'var(--type-heading-20)', color: 'var(--sale)' }}>{t.asDangerZone || 'Fragrance Database'}</span>
          <span style={{ font: 'var(--type-caption)', color: 'var(--ink-500)' }}>
            {t.asEraseNote || 'Completely erase all fragrance entries from the database. Useful for resetting when importing from JSON.'}
          </span>
        </div>
        <div style={{ marginTop: 'auto', paddingTop: 16 }}>
          <PillButton
            size="md"
            onClick={handleErase}
            disabled={isErasing}
            style={{
              color: 'var(--sale)',
              boxShadow: 'inset 0 0 0 1px var(--sale)',
              background: 'transparent',
            }}
          >
            {isErasing ? 'Erasing...' : (t.apEraseDb || 'Erase Database')}
          </PillButton>
        </div>
      </div>

      <div
        style={{
          flex: '1 1 100%',
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          background: 'var(--surface-subtle)',
          borderRadius: 'var(--radius-card)',
          padding: '20px 24px',
        }}
      >
        <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', maxWidth: 620, textWrap: 'pretty' }}>
          {t.asFooter}
        </span>
        <PillButton size="md" onClick={save}>
          {t.asSave}
        </PillButton>
      </div>
    </div>
  );
}
