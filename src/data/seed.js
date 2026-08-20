// Catalog + order seed data, ported verbatim from the alamanca design canvas.
// `image` is new: admins can set a product photo URL from the admin panel; when
// it is empty the storefront falls back to the typographic plate the design
// specifies for products without photography.
export const SEED = {
  products: [
    { id: 'p1', brand: 'Creed', name: 'Aventus', size: '100 ml', conc: 'EDP', gender: 'men', usd: 319, mType: 'percent', mVal: 18, stock: 'in', image: '', listed: true, featured: true,
      desc: ['The bottle that started the modern niche era. Smoky pineapple over birch and musk, and it lasts all day on skin.', 'Modern niş dövrünü başladan flakon. Tüstülü ananas, ağcaqayın və müşk — dəridə bütün günü qalır.'] },
    { id: 'p2', brand: 'Parfums de Marly', name: 'Layton', size: '125 ml', conc: 'EDP', gender: 'unisex', usd: 305, mType: 'percent', mVal: 18, stock: 'in', image: '', listed: true, featured: true,
      desc: ['Apple and lavender over a warm vanilla base. A cold-weather signature that reads expensive without shouting.', 'Alma və lavanda, isti vanil bazası üzərində. Bağırmayan, bahalı görünən soyuq hava imzası.'] },
    { id: 'p3', brand: 'Tom Ford', name: 'Oud Wood', size: '50 ml', conc: 'EDP', gender: 'unisex', usd: 249, mType: 'percent', mVal: 20, stock: 'in', image: '', listed: true, featured: true,
      desc: ['Smooth oud with sandalwood and a peppery opening. The most wearable oud in the private blend line.', 'Sandal ağacı və istiotlu açılışla yumşaq ud. Private Blend seriyasında ən rahat geyinilən ud.'] },
    { id: 'p4', brand: 'Dior', name: 'Sauvage Elixir', size: '60 ml', conc: 'Parfum', gender: 'men', usd: 128, mType: 'percent', mVal: 22, stock: 'low', image: '', listed: true, featured: true,
      desc: ['A dense, spicy concentration of Sauvage — cinnamon, lavender and liquorice. Two sprays are enough.', 'Sauvage-ın sıx, ədviyyatlı konsentrasiyası — darçın, lavanda və biyan. İki püskürtmə kifayətdir.'] },
    { id: 'p5', brand: 'Xerjoff', name: 'Naxos', size: '100 ml', conc: 'EDP', gender: 'unisex', usd: 329, mType: 'percent', mVal: 18, stock: 'in', image: '', listed: true,
      desc: ['Honey, tobacco and lavender. Sicilian sweetness handled with a light touch.', 'Bal, tütün və lavanda. Siciliya şirinliyi yüngül toxunuşla.'] },
    { id: 'p6', brand: 'Initio', name: 'Oud for Greatness', size: '90 ml', conc: 'EDP', gender: 'unisex', usd: 299, mType: 'percent', mVal: 18, stock: 'in', image: '', listed: true,
      desc: ['Saffron and nutmeg over a huge oud accord. Projects across a room, so go easy.', 'Zəfəran və muskat qoz, güclü ud akkordu üzərində. Otağı bürüyür, ölçülü istifadə edin.'] },
    { id: 'p7', brand: 'Maison Margiela', name: 'Replica Jazz Club', size: '100 ml', conc: 'EDT', gender: 'unisex', usd: 98, mType: 'percent', mVal: 24, stock: 'in', image: '', listed: true,
      desc: ['Rum, tobacco leaf and vanilla — a warm bar at closing time. Easy in cold weather.', 'Rom, tütün yarpağı və vanil — bağlanan bar ab-havası. Soyuq havada rahat.'] },
    { id: 'p8', brand: 'Yves Saint Laurent', name: 'Libre', size: '90 ml', conc: 'EDP', gender: 'women', usd: 109, mType: 'percent', mVal: 24, stock: 'in', image: '', listed: true,
      desc: ['Lavender and orange blossom cut with vanilla. Sharp, modern and long-wearing.', 'Lavanda və portağal çiçəyi, vanil ilə. Kəskin, modern və uzun davamlı.'] },
    { id: 'p9', brand: 'Lancôme', name: 'La Vie Est Belle', size: '100 ml', conc: 'EDP', gender: 'women', usd: 87, mType: 'percent', mVal: 26, stock: 'in', image: '', listed: true,
      desc: ['Iris, praline and patchouli. Sweet but grounded, and one of the safest gifts on the list.', 'İris, pralin və paçuli. Şirin, amma balanslı — siyahıda ən etibarlı hədiyyələrdən biri.'] },
    { id: 'p10', brand: 'Montale', name: 'Intense Cafe', size: '100 ml', conc: 'EDP', gender: 'unisex', usd: 79, mType: 'percent', mVal: 26, stock: 'in', image: '', listed: true,
      desc: ['Coffee and rose, thick and sweet. A small amount goes a long way.', 'Qəhvə və qızılgül — sıx və şirin. Az miqdar uzun müddət qalır.'] },
    { id: 'p11', brand: 'Mancera', name: 'Cedrat Boise', size: '120 ml', conc: 'EDP', gender: 'men', usd: 89, mType: 'percent', mVal: 26, stock: 'low', image: '', listed: true,
      desc: ['Lemon and pineapple over woods. The value pick for anyone chasing an Aventus feel.', 'Limon və ananas, ağac notları üzərində. Aventus hissi axtaranlar üçün sərfəli seçim.'] },
    { id: 'p12', brand: 'Versace', name: 'Eros', size: '100 ml', conc: 'EDT', gender: 'men', usd: 52, mType: 'flat', mVal: 30, stock: 'in', image: '', listed: true,
      desc: ['Mint, green apple and tonka. Loud, cheerful and instantly recognisable.', 'Nanə, yaşıl alma və tonka. Səsli, şən və dərhal tanınan.'] },
    { id: 'p13', brand: 'Paco Rabanne', name: '1 Million', size: '100 ml', conc: 'EDT', gender: 'men', usd: 58, mType: 'flat', mVal: 30, stock: 'in', image: '', listed: true,
      desc: ['Cinnamon, leather and blood mandarin. A night-out classic that has not aged.', 'Darçın, dəri və qan mandarini. Köhnəlməyən gecə klassikası.'] },
    { id: 'p14', brand: 'Carolina Herrera', name: 'Good Girl', size: '80 ml', conc: 'EDP', gender: 'women', usd: 92, mType: 'percent', mVal: 24, stock: 'in', image: '', listed: true,
      desc: ['Tuberose and cocoa with a jasmine top. Rich, dark and built for evenings.', 'Tuberoza və kakao, jasmin açılışı ilə. Zəngin, tünd və axşam üçün.'] },
    { id: 'p15', brand: 'Byredo', name: 'Gypsy Water', size: '100 ml', conc: 'EDP', gender: 'unisex', usd: 196, mType: 'percent', mVal: 20, stock: 'in', image: '', listed: true,
      desc: ['Pine needle, incense and vanilla. Clean and quiet — closer to a skin scent.', 'Şam iynəsi, kündür və vanil. Təmiz və sakit — dəri ətrinə yaxın.'] },
    { id: 'p16', brand: 'Amouage', name: 'Reflection Man', size: '100 ml', conc: 'EDP', gender: 'men', usd: 270, mType: 'percent', mVal: 18, stock: 'out', image: '', listed: true,
      desc: ['Neroli, jasmine and iris. Formal, polished, and the most complimented bottle we source.', 'Neroli, jasmin və iris. Rəsmi, cilalanmış — ən çox tərif alan flakon.'] },
  ],
  orders: [
    { id: 'ALM-2841', customer: 'Leyla Məmmədova', phone: '+994 50 123 45 67', city: 'Bakı', address: 'Nizami küç. 42, mən. 18, Bakı AZ1000', items: [['p1', 1]], status: 'customs', date: '12 Aug 2026', carrier: 'DHL 7734 8821 09', eta: '20–22 Aug 2026',
      note: ['Your parcel has landed in Baku and is with customs clearance. We pay the duty on your behalf and hand it to the courier as soon as it is released.', 'Bağlamanız Bakıya çatdı və gümrük prosesindədir. Rüsumu sizin adınıza ödəyirik və buraxılan kimi kuryerə veririk.'] },
    { id: 'ALM-2837', customer: 'Rəşad Əliyev', phone: '+994 55 987 65 43', city: 'Gəncə', address: 'Atatürk pr. 7, Gəncə AZ2000', items: [['p7', 1], ['p12', 1]], status: 'delivery', date: '9 Aug 2026', carrier: 'Azerpost AZ99 2210 4', eta: '19 Aug 2026',
      note: ['Out for delivery with the local courier today. Keep your phone nearby — they call before arriving.', 'Bu gün yerli kuryerlə çatdırılır. Telefonunuz yanınızda olsun — gəlməzdən əvvəl zəng edirlər.'] },
    { id: 'ALM-2844', customer: 'Kamran Hüseynov', phone: '+994 51 444 22 11', city: 'Sumqayıt', address: '28 May küç. 3, Sumqayıt AZ5000', items: [['p3', 1]], status: 'ordered', date: '18 Aug 2026', carrier: '', eta: '1–3 Sep 2026',
      note: ['Order received. We are confirming payment with you before purchasing from Jomashop.', 'Sifariş alındı. Jomashop-dan almadan əvvəl ödənişi sizinlə təsdiqləyirik.'] },
    { id: 'ALM-2829', customer: 'Nurlan Quliyev', phone: '+994 70 333 11 22', city: 'Bakı', address: 'Xocalı pr. 55, Bakı AZ1025', items: [['p9', 1]], status: 'delivered', date: '28 Jul 2026', carrier: 'DHL 7712 4409 71', eta: 'Delivered 8 Aug 2026',
      note: ['Delivered and signed for on 8 August. Thanks for ordering with alamanca.', '8 Avqustda təslim edildi və imzalandı. alamanca-dan sifariş etdiyiniz üçün təşəkkür edirik.'] },
  ],
};

// The order lifecycle, in order. Index position drives the tracking timeline.
export const STATUSES = ['ordered', 'purchased', 'shipped', 'customs', 'delivery', 'delivered'];
