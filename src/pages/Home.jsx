import { useMemo, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { PillButton } from '../ds/components.jsx';
import { ProductImage } from '../components/ProductImage.jsx';
import { HeroPlate } from '../components/HeroPlate.jsx';
import { useStore } from '../store/StoreContext.jsx';
import { useGoShop, useGoSection } from '../store/UiContext.jsx';
import { isActivePerfume } from '../lib/perfumes.js';
import { useEnterStagger, useScrollReveal, useScrollStagger } from '../anim/motion.js';

export function Home() {
  const { t, L, products, cardOf, money, rate, fee } = useStore();
  const goShop = useGoShop();
  const goSection = useGoSection();
  const navigate = useNavigate();

  const heroRef = useRef(null);
  const pageRef = useRef(null);
  const featuredGridRef = useRef(null);
  const stepsGridRef = useRef(null);

  // Archived products are kept in the admin table but never shown in the store.
  const featured = useMemo(() => products.filter((p) => p.featured && isActivePerfume(p)), [products]);

  useEnterStagger(heroRef, '[data-hero-item]', []);
  useScrollReveal(pageRef, '[data-reveal]', [featured.length]);
  useScrollStagger(featuredGridRef, '[data-featured-card]', [featured.length]);
  useScrollStagger(stepsGridRef, '[data-step-card]', []);

  const stats = [
    { n: '1,200+', l: t.statA },
    { n: '10–14', l: t.statB },
    { n: '100%', l: t.statC },
  ];
  const trust = [t.trustA, t.trustB, t.trustC, t.trustD];

  const steps = [1, 2, 3, 4, 5].map((n, i) => ({
    n: `0${n}`,
    t: [t.st1, t.st2, t.st3, t.trTitle, t.st6][i],
    d: [
      L(['Browse the catalog and pick the bottle you want. Prices are already converted to AZN.', 'Kataloqa baxın və istədiyiniz flakonu seçin. Qiymətlər artıq AZN-ə çevrilib.']),
      L(['We confirm your order by phone, then buy it from Jomashop the same day.', 'Sifarişi telefonla təsdiqləyirik, sonra həmin gün Jomashop-dan alırıq.']),
      L(['The parcel flies to Baku, and we clear customs and pay the duty for you.', 'Bağlama Bakıya gəlir, gümrükdən keçiririk və rüsumu sizin üçün ödəyirik.']),
      L(['Every step appears on your tracking page with the carrier number.', 'Hər addım daşıyıcı nömrəsi ilə izləmə səhifənizdə görünür.']),
      L(['A courier hands you the sealed bottle. Pay on confirmation, not before.', 'Kuryer bağlı flakonu sizə təslim edir. Ödəniş təsdiqdən sonra olur.']),
    ][i],
  }));

  const discFacts = [
    { l: t.dfRate, v: `$1 = ${Number(rate).toFixed(2)} ₼` },
    { l: t.dfFee, v: money(fee) },
    { l: t.dfEta, v: t.etaWindow },
  ];

  return (
    <div ref={pageRef}>
      <section style={{ background: 'var(--surface-hero)', overflow: 'hidden' }}>
        <div style={{ maxWidth: 1440, margin: '0 auto', display: 'flex', flexWrap: 'wrap', alignItems: 'stretch' }}>
          <div
            ref={heroRef}
            style={{
              flex: '1 1 460px',
              minWidth: 300,
              padding: 'clamp(32px, 5vw, 80px) clamp(16px, 6.9vw, 100px) clamp(40px, 5vw, 72px)',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
            }}
          >
            <h1
              data-hero-item
              style={{
                margin: 0,
                font: 'var(--type-hero)',
                fontSize: 'clamp(34px, 4.6vw, 60px)',
                lineHeight: 1.02,
                textTransform: 'uppercase',
                letterSpacing: '-0.01em',
                textWrap: 'balance',
              }}
            >
              {t.heroTitle}
            </h1>
            <p
              data-hero-item
              style={{
                margin: '26px 0 0',
                maxWidth: 545,
                font: 'var(--type-body)',
                color: 'var(--ink-700)',
                textWrap: 'pretty',
              }}
            >
              {t.heroSub}
            </p>
            <div data-hero-item style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 32 }}>
              <PillButton onClick={() => goShop()}>{t.ctaShop}</PillButton>
              <PillButton tone="secondary" onClick={() => goSection('how')}>
                {t.ctaHow}
              </PillButton>
            </div>
            <div
              data-hero-item
              style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 28, marginTop: 44 }}
            >
              {stats.map((s) => (
                <div key={s.l} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <span style={{ font: 'var(--type-stat)', fontSize: 'clamp(24px, 2.6vw, 40px)' }}>{s.n}</span>
                  <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)' }}>{s.l}</span>
                </div>
              ))}
            </div>
          </div>
          <div style={{ flex: '1 1 420px', minWidth: 300, position: 'relative', minHeight: 380 }}>
            <HeroPlate />
          </div>
        </div>
      </section>

      <section id="authenticity" style={{ background: 'var(--surface-invert)', color: 'var(--white)', scrollMarginTop: 80 }}>
        <div
          style={{
            maxWidth: 1240,
            margin: '0 auto',
            padding: '26px clamp(16px, 6.9vw, 100px)',
            boxSizing: 'content-box',
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '20px 40px',
          }}
        >
          {trust.map((x) => (
            <span
              key={x}
              style={{
                font: 'var(--type-label-sm)',
                textTransform: 'uppercase',
                letterSpacing: '1.5px',
                color: 'rgba(255,255,255,0.9)',
              }}
            >
              {x}
            </span>
          ))}
        </div>
      </section>

      <section style={{ padding: 'clamp(48px, 6vw, 80px) 0 0' }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 clamp(16px, 6.9vw, 100px)', boxSizing: 'content-box' }}>
          <h2
            data-reveal
            style={{
              margin: 0,
              textAlign: 'center',
              textTransform: 'uppercase',
              font: 'var(--type-section)',
              fontSize: 'clamp(28px, 3.6vw, 48px)',
            }}
          >
            {t.featTitle}
          </h2>
          <div
            ref={featuredGridRef}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(238px, 1fr))',
              gap: 20,
              marginTop: 43,
            }}
          >
            {featured.map((p) => {
              const card = cardOf(p);
              return (
                <div key={p.id} data-featured-card style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                  <button
                    type="button"
                    onClick={() => navigate(`/perfumes/${p.slug}`)}
                    style={{
                      position: 'relative',
                      width: '100%',
                      height: 298,
                      border: 0,
                      padding: 0,
                      cursor: 'pointer',
                      borderRadius: 'var(--radius-card)',
                      overflow: 'hidden',
                      background: 'var(--surface-product)',
                      display: 'block',
                    }}
                  >
                    <ProductImage product={p} variant="card" />
                  </button>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                    <span
                      style={{
                        font: 'var(--type-caption-tight)',
                        color: 'var(--ink-500)',
                        textTransform: 'uppercase',
                        letterSpacing: '1.4px',
                      }}
                    >
                      {card.brand}
                    </span>
                    <span style={{ font: 'var(--type-name-20)' }}>{card.name}</span>
                    <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{card.sizeLine}</span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      <span style={{ font: 'var(--type-price)' }}>{card.priceLabel}</span>
                      <span style={{ font: 'var(--type-caption-tight)', color: card.stockColor }}>{card.stockLabel}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigate(`/perfumes/${p.slug}`)}
                      style={{
                        marginTop: 4,
                        alignSelf: 'flex-start',
                        background: 'none',
                        border: 0,
                        padding: 0,
                        cursor: 'pointer',
                        font: 'var(--type-label-sm)',
                        color: 'var(--ink)',
                        borderBottom: '1px solid var(--ink)',
                      }}
                    >
                      {t.viewDetails}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <div data-reveal style={{ display: 'flex', justifyContent: 'center', marginTop: 36 }}>
            <PillButton tone="secondary" onClick={() => goShop()}>
              {t.viewAll}
            </PillButton>
          </div>
        </div>
      </section>

      <section id="pricing" style={{ padding: 'clamp(48px, 6vw, 80px) 0 clamp(48px, 6vw, 80px)', scrollMarginTop: 80 }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 clamp(16px, 6.9vw, 100px)', boxSizing: 'content-box' }}>
          <div data-reveal style={{ background: 'var(--surface-subtle)', borderRadius: 'var(--radius-card)', padding: 'clamp(24px, 3vw, 40px)' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '24px 40px', alignItems: 'flex-start', justifyContent: 'space-between' }}>
              <div style={{ flex: '1 1 380px', minWidth: 260 }}>
                <h3 style={{ margin: 0, font: 'var(--type-heading-24)', textTransform: 'uppercase', fontFamily: 'var(--font-display)' }}>
                  {t.discTitle}
                </h3>
                <p style={{ margin: '14px 0 0', maxWidth: 620, font: 'var(--type-meta)', color: 'var(--ink-700)', textWrap: 'pretty' }}>
                  {t.discBody}
                </p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, minWidth: 220 }}>
                {discFacts.map((f) => (
                  <div
                    key={f.l}
                    style={{
                      display: 'flex',
                      alignItems: 'baseline',
                      justifyContent: 'space-between',
                      gap: 20,
                      paddingBottom: 10,
                      borderBottom: '1px solid var(--line)',
                    }}
                  >
                    <span style={{ font: 'var(--type-meta-tight)', color: 'var(--ink-700)' }}>{f.l}</span>
                    <span style={{ font: 'var(--type-label-sm)' }}>{f.v}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* "How it works" closes the homepage: it sits after the pricing and
          delivery block and directly above the footer. */}
      <section id="how" style={{ padding: 'clamp(48px, 6vw, 80px) 0 clamp(48px, 6vw, 80px)', scrollMarginTop: 80 }}>
        <div style={{ maxWidth: 1240, margin: '0 auto', padding: '0 clamp(16px, 6.9vw, 100px)', boxSizing: 'content-box' }}>
          <h2
            data-reveal
            style={{
              margin: 0,
              textAlign: 'center',
              textTransform: 'uppercase',
              font: 'var(--type-section)',
              fontSize: 'clamp(28px, 3.6vw, 48px)',
            }}
          >
            {t.howTitle}
          </h2>
          <p
            data-reveal
            style={{
              margin: '18px auto 0',
              maxWidth: 620,
              textAlign: 'center',
              font: 'var(--type-body)',
              color: 'var(--ink-700)',
              textWrap: 'pretty',
            }}
          >
            {t.howSub}
          </p>
          <div
            ref={stepsGridRef}
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(196px, 1fr))',
              gap: 20,
              marginTop: 43,
            }}
          >
            {steps.map((s) => (
              <div
                key={s.n}
                data-step-card
                style={{
                  borderRadius: 'var(--radius-card)',
                  boxShadow: 'var(--ring-card)',
                  padding: '24px 22px 26px',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 12,
                }}
              >
                <span style={{ font: 'var(--type-heading-24)', fontFamily: 'var(--font-display)', color: 'var(--ink-300)' }}>
                  {s.n}
                </span>
                <span style={{ font: 'var(--type-name-20)' }}>{s.t}</span>
                <span style={{ font: 'var(--type-meta)', color: 'var(--ink-700)', textWrap: 'pretty' }}>{s.d}</span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
