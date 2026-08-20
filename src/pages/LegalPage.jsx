import { useStore } from '../store/StoreContext.jsx';
import { pick } from '../i18n/strings.js';

const SECTIONS = {
  terms: {
    title: ['Terms of service', 'Xidmət şərtləri'],
    body: [
      [
        'alamanca is a proxy-buy service. We purchase perfumes from Jomashop on your behalf and deliver sealed bottles across Azerbaijan. We are not affiliated with Jomashop.',
        'Prices shown on the site are estimates based on the last Jomashop USD price, our exchange rate, markup, and a flat customs & shipping fee. If the Jomashop price moved by more than 5% since the catalog was last updated, we will contact you before purchasing.',
        'Once payment is confirmed, we aim to purchase from Jomashop within 24 hours. Delivery typically takes 14–18 days but is not guaranteed — customs delays can occur.',
        'Sealed fragrance bottles cannot be returned once purchased from Jomashop, except if we delivered the wrong product or a bottle that was not factory sealed.',
        'By placing an order you consent to us storing your contact details for fulfillment and notifications.',
      ],
      [
        'alamanca vasitəçi alış xidmətidir. Ətirləri sizin adınıza Jomashop-dan alır və bağlı flakonlar olaraq Azərbaycana çatdırırıq. Jomashop ilə əlaqəmiz yoxdur.',
        'Saytdakı qiymətlər Jomashop-un son USD qiyməti, məzənnə, markup və sabit gümrük/çatdırılma haqqına əsaslanan təxminidir. Kataloq yeniləndikdən sonra Jomashop qiyməti 5%-dən çox dəyişibsə, alışdan əvvəl sizinlə əlaqə saxlayırıq.',
        'Ödəniş təsdiqləndikdən sonra 24 saat ərzində Jomashop-dan almağa çalışırıq. Çatdırılma adətən 14–18 gün çəkir, lakin zəmanət deyil — gümrük gecikmələri ola bilər.',
        'Jomashop-dan alınmış bağlı flakonlar geri qaytarıla bilməz, yalnız səhv məhsul və ya zavod möhürü pozulmuş flakon halında istisna edilir.',
        'Sifariş verməklə əlaqə məlumatlarınızın icra və bildirişlər üçün saxlanmasına razılıq verirsiniz.',
      ],
    ],
  },
  privacy: {
    title: ['Privacy policy', 'Məxfilik siyasəti'],
    body: [
      [
        'We collect name, phone, email, and delivery address to fulfill your order and send status updates via SMS or WhatsApp.',
        'Payment processing is handled by our licensed payment gateway. We do not store card numbers on our servers.',
        'Order data is retained for accounting and customer support. You may request deletion of personal data after your order is delivered by contacting us.',
      ],
      [
        'Sifarişinizi yerinə yetirmək və SMS/WhatsApp ilə status yeniləmələri göndərmək üçün ad, telefon, e-poçt və çatdırılma ünvanını toplayırıq.',
        'Ödəniş lisenziyalı ödəniş gateway-i vasitəsilə həyata keçirilir. Kart məlumatlarını serverlərimizdə saxlamırıq.',
        'Sifariş məlumatları uçot və dəstək üçün saxlanılır. Çatdırıldıqdan sonra şəxsi məlumatların silinməsini bizimlə əlaqə saxlayaraq tələb edə bilərsiniz.',
      ],
    ],
  },
  delivery: {
    title: ['Delivery & customs', 'Çatdırılma və gümrük'],
    body: [
      [
        'We ship from the United States via international courier. Your parcel enters Azerbaijan through customs in Baku.',
        'The flat customs & shipping fee shown at checkout is an estimate. For MVP orders we absorb small variances; significant changes will be communicated before purchase.',
        'We pay import duty on your behalf. Once cleared, a local courier delivers to your address. Remote cities may take an extra 1–2 days.',
        'Typical timeline: payment → Jomashop purchase (24h) → US shipping (3–5 days) → international transit (5–7 days) → customs (2–4 days) → local delivery (1–2 days).',
      ],
      [
        'ABŞ-dan beynəlxalq kuryer ilə göndəririk. Bağlama Bakı gümrüyündən keçir.',
        'Checkout-da göstərilən sabit gümrük və çatdırılma haqqı təxminidir. Kiçik fərqləri ödəyirik; əhəmiyyətli dəyişikliklər alışdan əvvəl bildirilir.',
        'İdxal rüsumunu sizin adınıza ödəyirik. Buraxıldıqdan sonra yerli kuryer ünvanınıza çatdırır. Uzaq şəhərlərdə 1–2 gün əlavə vaxt ola bilər.',
        'Adi müddət: ödəniş → Jomashop alışı (24s) → ABŞ göndərmə (3–5 gün) → beynəlxalq tranzit (5–7 gün) → gümrük (2–4 gün) → yerli çatdırılma (1–2 gün).',
      ],
    ],
  },
  payment: {
    title: ['Payment', 'Ödəniş'],
    body: [
      [
        'Pay securely online at checkout via our payment gateway (ePoint / Kapital Pay compatible).',
        'Your order is created as pending until payment succeeds. Abandoned payments expire after 60 minutes.',
        'We do not charge your card until you complete the gateway redirect. Refunds for cancelled orders before Jomashop purchase are processed within 5 business days.',
      ],
      [
        'Checkout-da ödəniş gateway-i (ePoint / Kapital Pay uyğun) vasitəsilə təhlükəsiz onlayn ödəyin.',
        'Sifariş ödəniş uğurla tamamlanana qədər gözləmədə qalır. Yarımçıq ödənişlər 60 dəqiqə sonra ləğv olunur.',
        'Gateway yönləndirməsini tamamlayana qədər kartınızdan məbləğ çıxılmır. Jomashop alışından əvvəl ləğv olunan sifarişlərin geri qaytarılması 5 iş günü ərzində həyata keçirilir.',
      ],
    ],
  },
};

export function LegalPage({ slug }) {
  const { lang } = useStore();
  const section = SECTIONS[slug];
  if (!section) return null;

  const title = pick(lang, section.title);
  const paragraphs = pick(lang, section.body);

  return (
    <div
      style={{
        maxWidth: 760,
        margin: '0 auto',
        padding: 'clamp(32px, 5vw, 56px) clamp(16px, 6.9vw, 100px) clamp(48px, 6vw, 80px)',
        boxSizing: 'content-box',
        display: 'flex',
        flexDirection: 'column',
        gap: 24,
      }}
    >
      <h1 style={{ margin: 0, font: 'var(--type-product-title)', fontSize: 'clamp(28px, 3.4vw, 40px)', textTransform: 'uppercase' }}>
        {title}
      </h1>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
        {paragraphs.map((para, i) => (
          <p key={i} style={{ margin: 0, font: 'var(--type-body)', color: 'var(--ink-700)', textWrap: 'pretty', lineHeight: 1.55 }}>
            {para}
          </p>
        ))}
      </div>
    </div>
  );
}
