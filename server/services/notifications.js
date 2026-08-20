const TWILIO_SID = process.env.TWILIO_ACCOUNT_SID || '';
const TWILIO_TOKEN = process.env.TWILIO_AUTH_TOKEN || '';
const TWILIO_SMS_FROM = process.env.TWILIO_SMS_FROM || '';
const TWILIO_WA_FROM = process.env.TWILIO_WHATSAPP_FROM || '';
const ADMIN_WHATSAPP = process.env.NOTIFY_WHATSAPP_NUMBER || '';

const STATUS_MESSAGES = {
  paid: {
    en: (o) => `alamanca: Payment received for order ${o.id}. We will purchase your perfume from Jomashop within 24 hours. Track: ${process.env.FRONTEND_URL || ''}/track?order=${o.id}`,
    az: (o) => `alamanca: ${o.id} sifarişi üçün ödəniş alındı. Ətirinizi 24 saat ərzində Jomashop-dan alacağıq. İzlə: ${process.env.FRONTEND_URL || ''}/track?order=${o.id}`,
  },
  purchased: {
    en: (o) => `alamanca: Your order ${o.id} was purchased from Jomashop. Tracking updates coming soon.`,
    az: (o) => `alamanca: ${o.id} sifarişi Jomashop-dan alındı. Tezliklə izləmə məlumatı əlavə olunacaq.`,
  },
  shipped: {
    en: (o) => `alamanca: Order ${o.id} shipped${o.carrier ? ` — ${o.carrier}` : ''}.`,
    az: (o) => `alamanca: ${o.id} sifarişi göndərildi${o.carrier ? ` — ${o.carrier}` : ''}.`,
  },
  customs: {
    en: (o) => `alamanca: Order ${o.id} is in customs. We pay the duty on your behalf.`,
    az: (o) => `alamanca: ${o.id} sifarişi gümrükdədir. Rüsumu sizin adınıza ödəyirik.`,
  },
  delivery: {
    en: (o) => `alamanca: Order ${o.id} is out for delivery. Keep your phone nearby.`,
    az: (o) => `alamanca: ${o.id} sifarişi çatdırılır. Telefonunuz yanınızda olsun.`,
  },
  delivered: {
    en: (o) => `alamanca: Order ${o.id} delivered. Thank you for shopping with alamanca.`,
    az: (o) => `alamanca: ${o.id} sifarişi təslim edildi. alamanca-dan sifariş etdiyiniz üçün təşəkkür edirik.`,
  },
};

async function twilioRequest(path, body) {
  const auth = Buffer.from(`${TWILIO_SID}:${TWILIO_TOKEN}`).toString('base64');
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${TWILIO_SID}${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams(body).toString(),
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Twilio error ${res.status}: ${text}`);
  }
  return res.json();
}

function normalizePhone(phone) {
  const digits = String(phone).replace(/\D/g, '');
  if (digits.startsWith('994')) return `+${digits}`;
  if (digits.startsWith('0')) return `+994${digits.slice(1)}`;
  return `+${digits}`;
}

export async function notifyCustomer(order, event, lang = 'az') {
  const templates = STATUS_MESSAGES[event];
  if (!templates) return { sent: false, reason: 'unknown_event' };

  const message = (lang === 'en' ? templates.en : templates.az)(order);
  const to = normalizePhone(order.phone);

  if (!TWILIO_SID || !TWILIO_TOKEN) {
    console.log(`[notify:${event}] ${to}: ${message}`);
    return { sent: false, mode: 'log', message };
  }

  try {
    if (TWILIO_SMS_FROM) {
      await twilioRequest('/Messages.json', { To: to, From: TWILIO_SMS_FROM, Body: message });
      return { sent: true, mode: 'sms' };
    }
    if (TWILIO_WA_FROM) {
      await twilioRequest('/Messages.json', { To: `whatsapp:${to.replace('+', '')}`, From: TWILIO_WA_FROM, Body: message });
      return { sent: true, mode: 'whatsapp' };
    }
  } catch (err) {
    console.error('[notify]', err.message);
    return { sent: false, error: err.message };
  }

  console.log(`[notify:${event}] ${to}: ${message}`);
  return { sent: false, mode: 'log', message };
}

export async function notifyAdmin(message) {
  if (!ADMIN_WHATSAPP || !TWILIO_SID || !TWILIO_TOKEN || !TWILIO_WA_FROM) {
    console.log(`[admin-notify] ${message}`);
    return { sent: false, mode: 'log' };
  }

  try {
    const to = ADMIN_WHATSAPP.startsWith('whatsapp:') ? ADMIN_WHATSAPP : `whatsapp:${normalizePhone(ADMIN_WHATSAPP)}`;
    await twilioRequest('/Messages.json', { To: to, From: TWILIO_WA_FROM, Body: message });
    return { sent: true };
  } catch (err) {
    console.error('[admin-notify]', err.message);
    return { sent: false, error: err.message };
  }
}
