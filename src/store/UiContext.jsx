import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const UiContext = createContext(null);

// Catalog filters, overlays and the product modal live here so the header
// search, the footer category links and the shop page all drive the same state
// — exactly as they did in the design prototype.
export function UiProvider({ children }) {
  const [q, setQ] = useState('');
  const [gender, setGender] = useState('all');
  const [brand, setBrand] = useState('all');
  const [sort, setSort] = useState('featured');
  const [loading, setLoading] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [modalId, setModalId] = useState(null);
  const [modalQty, setModalQty] = useState(1);
  const loadTimer = useRef(null);

  useEffect(() => () => clearTimeout(loadTimer.current), []);

  const beginShopLoad = useCallback(() => {
    setLoading(true);
    clearTimeout(loadTimer.current);
    loadTimer.current = setTimeout(() => setLoading(false), 520);
  }, []);

  const openProduct = useCallback((id) => {
    setModalId(id);
    setModalQty(1);
  }, []);

  const closeProduct = useCallback(() => setModalId(null), []);

  const resetFilters = useCallback(() => {
    setQ('');
    setGender('all');
    setBrand('all');
    setSort('featured');
    setFiltersOpen(false);
  }, []);

  const value = useMemo(
    () => ({
      q, setQ, gender, setGender, brand, setBrand, sort, setSort,
      loading, beginShopLoad,
      menuOpen, setMenuOpen,
      filtersOpen, setFiltersOpen,
      modalId, modalQty, setModalQty, openProduct, closeProduct,
      resetFilters,
    }),
    [q, gender, brand, sort, loading, beginShopLoad, menuOpen, filtersOpen, modalId, modalQty, openProduct, closeProduct, resetFilters],
  );

  return <UiContext.Provider value={value}>{children}</UiContext.Provider>;
}

export function useUi() {
  const ctx = useContext(UiContext);
  if (!ctx) throw new Error('useUi must be used inside <UiProvider>');
  return ctx;
}

// Navigating to the catalog always runs the short skeleton pass the design
// specifies, and closes any open overlay first.
export function useGoShop() {
  const navigate = useNavigate();
  const { beginShopLoad, setMenuOpen, closeProduct, setGender } = useUi();
  return useCallback(
    (nextGender) => {
      if (nextGender) setGender(nextGender);
      setMenuOpen(false);
      closeProduct();
      beginShopLoad();
      navigate('/perfumes');
      window.scrollTo(0, 0);
    },
    [navigate, beginShopLoad, setMenuOpen, closeProduct, setGender],
  );
}

// Sends the user to a homepage anchor from anywhere in the app.
export function useGoSection() {
  const navigate = useNavigate();
  const { setMenuOpen, closeProduct } = useUi();
  return useCallback(
    (id) => {
      setMenuOpen(false);
      closeProduct();
      navigate(`/#${id}`);
      setTimeout(() => {
        const el = document.getElementById(id);
        if (el) window.scrollTo({ top: Math.max(el.offsetTop - 20, 0), behavior: 'smooth' });
      }, 60);
    },
    [navigate, setMenuOpen, closeProduct],
  );
}
