import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { STATUSES } from '../data/seed.js';
import { STRINGS, translate, pick } from '../i18n/strings.js';
import { isActivePerfume, normalizePerfumes, formatBrand } from '../lib/perfumes.js';
import { api, jomashopUrl } from '../lib/api.js';

const StoreContext = createContext(null);

const CART_KEY = 'alamanca.cart.v1';
const LANG_KEY = 'alamanca.lang.v1';

function loadCart() {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function loadLang() {
  if (typeof window === 'undefined') return 'en';
  try {
    return window.localStorage.getItem(LANG_KEY) || 'en';
  } catch {
    return 'en';
  }
}

export function StoreProvider({ children }) {
  const [lang, setLangState] = useState(loadLang);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState(loadCart);
  const [rate, setRate] = useState(1.7);
  const [fee, setFee] = useState(18);
  const [lastRateUpdate, setLastRateUpdate] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiOnline, setApiOnline] = useState(true);
  const [toast, setToastText] = useState('');
  const [width, setWidth] = useState(typeof window === 'undefined' ? 1440 : window.innerWidth);
  const toastTimer = useRef(null);

  const setLang = useCallback((next) => {
    setLangState(next);
    try {
      window.localStorage.setItem(LANG_KEY, next);
    } catch {
      /* ignore */
    }
  }, []);

  const refreshCatalog = useCallback(async () => {
    const [productList, settings] = await Promise.all([api.getProducts(), api.getSettings()]);
    setProducts(normalizePerfumes(productList));
    setRate(settings.rate);
    setFee(settings.fee);
    setLastRateUpdate(settings.lastRateUpdate);
    setApiOnline(true);
  }, []);

  const refreshOrders = useCallback(async () => {
    try {
      const list = await api.getOrders();
      setOrders(list);
    } catch (err) {
      if (err.status !== 401) throw err;
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await refreshCatalog();
      } catch {
        if (!cancelled) setApiOnline(false);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [refreshCatalog]);

  useEffect(() => {
    const onResize = () => setWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => () => clearTimeout(toastTimer.current), []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    } catch {
      /* ignore */
    }
  }, [cart]);

  const isMobile = width < 1080;

  const t = useMemo(() => {
    const map = {};
    Object.keys(STRINGS).forEach((k) => {
      map[k] = translate(lang, k);
    });
    return map;
  }, [lang]);

  const tx = useCallback((k) => translate(lang, k), [lang]);
  const L = useCallback((pair) => pick(lang, pair), [lang]);

  const money = useCallback((n) => `${Math.round(n).toLocaleString('en-US')} ₼`, []);

  const finalPrice = useCallback(
    (p) => {
      const base = Number(p.usd ?? p.price ?? 0) * rate;
      return p.mType === 'flat' ? base + Number(p.mVal) : base * (1 + Number(p.mVal) / 100);
    },
    [rate],
  );

  const toastKey = useCallback(
    (key) => {
      setToastText(translate(lang, key));
      clearTimeout(toastTimer.current);
      toastTimer.current = setTimeout(() => setToastText(''), 2200);
    },
    [lang],
  );

  const statusLabel = useCallback((s) => translate(lang, `st${STATUSES.indexOf(s) + 1}`), [lang]);

  const cartLines = useMemo(
    () =>
      cart
        .map((c) => {
          const p = products.find((x) => x.id === c.id && isActivePerfume(x));
          if (!p) return null;
          const unit = finalPrice(p);
          return { p, qty: c.qty, unit, total: unit * c.qty };
        })
        .filter(Boolean),
    [cart, products, finalPrice],
  );

  const subtotal = useMemo(() => cartLines.reduce((s, l) => s + l.total, 0), [cartLines]);
  const cartCount = useMemo(() => cartLines.reduce((s, c) => s + c.qty, 0), [cartLines]);

  const addToCart = useCallback(
    (id, qty) => {
      const product = products.find((p) => p.id === id);
      if (!isActivePerfume(product) || product.stock === 'out') return;
      setCart((prev) => {
        const next = prev.slice();
        const i = next.findIndex((c) => c.id === id);
        if (i >= 0) next[i] = { id, qty: next[i].qty + (qty || 1) };
        else next.push({ id, qty: qty || 1 });
        return next;
      });
      toastKey('toastAdded');
    },
    [products, toastKey],
  );

  const setQty = useCallback((id, qty) => {
    setCart((prev) => prev.map((c) => (c.id === id ? { id: c.id, qty } : c)));
  }, []);

  const removeFromCart = useCallback(
    (id) => {
      setCart((prev) => prev.filter((c) => c.id !== id));
      toastKey('toastRemoved');
    },
    [toastKey],
  );

  const [placed, setPlaced] = useState(null);

  const placeOrder = useCallback(
    async (co) => {
      const lines = cartLines;
      const sub = subtotal;
      const payload = {
        customer: co.name,
        phone: co.phone,
        email: co.email,
        city: co.city,
        address: co.address,
        items: cart.map((c) => [c.id, c.qty]),
        lang,
      };

      const result = await api.createOrder(payload);
      setPlaced({
        order: result.order,
        lines,
        sub,
        fee: Number(fee) || 0,
        email: co.email,
        paymentUrl: result.paymentUrl,
      });
      setCart([]);
      return result;
    },
    [cart, cartLines, subtotal, fee, lang],
  );

  const saveProduct = useCallback(
    async (rec, formId) => {
      if (formId) {
        const updated = await api.updateProduct(formId, rec);
        setProducts((prev) => prev.map((p) => (p.id === formId ? normalizePerfumes([updated])[0] : p)));
        return updated;
      }
      const created = await api.createProduct(rec);
      setProducts((prev) => normalizePerfumes([...prev, created]));
      return created;
    },
    [],
  );

  const archiveProduct = useCallback(async (id) => {
    const updated = await api.deleteProduct(id);
    setProducts((prev) => prev.map((p) => (p.id === id ? normalizePerfumes([updated])[0] : p)));
    setCart((prev) => prev.filter((c) => c.id !== id));
  }, []);

  const unarchiveProduct = useCallback(async (id) => {
    const updated = await api.updateProduct(id, { listed: true, status: 'active' });
    setProducts((prev) => prev.map((p) => (p.id === id ? normalizePerfumes([updated])[0] : p)));
  }, []);

  const syncCatalog = useCallback(async () => {
    const res = await api.syncCatalog();
    await refreshCatalog();
    return res;
  }, [refreshCatalog]);

  const eraseProducts = useCallback(async () => {
    const res = await api.eraseProducts();
    await refreshCatalog();
    setCart([]);
    return res;
  }, [refreshCatalog]);

  const saveSettings = useCallback(async (nextRate, nextFee) => {
    const settings = await api.updateSettings({ rate: nextRate, fee: nextFee });
    setRate(settings.rate);
    setFee(settings.fee);
    setLastRateUpdate(settings.lastRateUpdate);
  }, []);

  const updateOrder = useCallback(
    async (id, patch) => {
      const updated = await api.updateOrder(id, { ...patch, lang });
      setOrders((prev) => prev.map((o) => (o.id === id ? updated : o)));
      return updated;
    },
    [lang],
  );

  const loadAdminOrders = useCallback(async () => {
    await refreshOrders();
  }, [refreshOrders]);

  const orderTotal = useCallback(
    (o) => {
      if (o.totalAzn != null) return Number(o.totalAzn);
      const items = o.items.map(([id, q]) => {
        const p = products.find((x) => x.id === id && isActivePerfume(x));
        return p ? finalPrice(p) * q : 0;
      });
      return items.reduce((a, b) => a + b, 0) + Number(fee);
    },
    [products, finalPrice, fee],
  );

  const orderItemLines = useCallback(
    (o) =>
      o.items.map(([id, q]) => {
        const p = products.find((x) => x.id === id);
        const name = p ? `${p.brand} ${p.name}` : id;
        return {
          name,
          qtyLine: `${translate(lang, 'qtyLine')} ${q} · ${p ? p.size : ''}`,
          lineTotal: money(p ? finalPrice(p) * q : 0),
        };
      }),
    [products, lang, money, finalPrice],
  );

  const cardOf = useCallback(
    (p) => {
      const stockMap = {
        in: ['inStock', 'var(--verified)'],
        low: ['lowStock', 'var(--sale)'],
        out: ['outStock', 'var(--ink-500)'],
      };
      const [sk, sc] = stockMap[p.stock] || stockMap.in;
      const out = p.stock === 'out';
      const image = p.image || p.images?.[0] || '';
      return {
        id: p.id,
        brand: formatBrand(p.brand),
        name: p.name,
        conc: p.conc,
        size: p.size,
        image,
        sizeLine: `${p.size} · ${p.conc}`,
        genderLabel: translate(lang, p.gender === 'men' ? 'men' : p.gender === 'women' ? 'women' : 'unisex'),
        priceLabel: money(finalPrice(p)),
        stockLabel: translate(lang, sk),
        stockColor: sc,
        outOfStock: out,
        ctaLabel: out ? translate(lang, 'soldOut') : translate(lang, 'addToCart'),
        ctaTone: out ? 'quiet' : 'primary',
        ctaStyle: out ? { color: 'var(--ink-500)', cursor: 'not-allowed' } : null,
        desc: pick(lang, p.description || p.desc),
        jomashop: jomashopUrl(p),
        updatedAt: p.updatedAt,
      };
    },
    [lang, money, finalPrice],
  );

  const stepsFor = useCallback(
    (o) => {
      const idx = STATUSES.indexOf(o.status);
      const vert = isMobile;
      return STATUSES.map((s, i) => {
        const done = i < idx;
        const cur = i === idx;
        return {
          label: statusLabel(s),
          date: '',
          done,
          current: cur,
          dotBg: done ? 'var(--ink)' : cur ? 'var(--white)' : 'var(--ink-100)',
          dotRing: cur ? 'inset 0 0 0 2px var(--ink)' : 'none',
          labelFont: cur ? 'var(--type-label-sm)' : 'var(--type-meta-tight)',
          labelColor: i <= idx ? 'var(--ink)' : 'var(--ink-500)',
          hasLine: i < STATUSES.length - 1,
          lineBg: i < idx ? 'var(--ink)' : 'var(--ink-200)',
          lineW: vert ? '2px' : 'auto',
          lineH: vert ? 'auto' : '2px',
          lineMin: vert ? '12px' : '2px',
          padB: vert ? '20px' : '0px',
        };
      });
    },
    [isMobile, statusLabel],
  );

  const value = useMemo(
    () => ({
      lang,
      setLang,
      t,
      tx,
      L,
      width,
      isMobile,
      isDesktop: !isMobile,
      loading,
      apiOnline,
      products,
      setProducts,
      orders,
      setOrders,
      cart,
      setCart,
      cartLines,
      cartCount,
      subtotal,
      addToCart,
      setQty,
      removeFromCart,
      rate,
      setRate,
      fee,
      setFee,
      lastRateUpdate,
      money,
      finalPrice,
      cardOf,
      statusLabel,
      orderTotal,
      orderItemLines,
      stepsFor,
      placed,
      setPlaced,
      placeOrder,
      saveProduct,
      archiveProduct,
      unarchiveProduct,
      syncCatalog,
      eraseProducts,
      saveSettings,
      updateOrder,
      loadAdminOrders,
      refreshCatalog,
      toast,
      toastKey,
      setToastText,
    }),
    [
      lang,
      t,
      tx,
      L,
      width,
      isMobile,
      loading,
      apiOnline,
      products,
      orders,
      cart,
      cartLines,
      cartCount,
      subtotal,
      addToCart,
      setQty,
      removeFromCart,
      rate,
      fee,
      lastRateUpdate,
      money,
      finalPrice,
      cardOf,
      statusLabel,
      orderTotal,
      orderItemLines,
      stepsFor,
      placed,
      placeOrder,
      saveProduct,
      archiveProduct,
      unarchiveProduct,
      syncCatalog,
      eraseProducts,
      saveSettings,
      updateOrder,
      loadAdminOrders,
      refreshCatalog,
      toast,
      toastKey,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside <StoreProvider>');
  return ctx;
}
