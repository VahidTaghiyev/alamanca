import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { StoreProvider } from './store/StoreContext.jsx';
import { UiProvider } from './store/UiContext.jsx';
import { AuthProvider } from './auth/AuthContext.jsx';
import { Header } from './components/Header.jsx';
import { Footer } from './components/Footer.jsx';
import { MobileMenu } from './components/MobileMenu.jsx';
import { FiltersSheet } from './components/FiltersSheet.jsx';
import { ProductModal } from './components/ProductModal.jsx';
import { Toast } from './components/Toast.jsx';
import { RequireAuth } from './components/RequireAuth.jsx';
import { Home } from './pages/Home.jsx';
import { Shop } from './pages/Shop.jsx';
import { Cart } from './pages/Cart.jsx';
import { Checkout } from './pages/Checkout.jsx';
import { Confirmation } from './pages/Confirmation.jsx';
import { Track } from './pages/Track.jsx';
import { Login } from './pages/Login.jsx';
import { Signup } from './pages/Signup.jsx';
import { Profile } from './pages/Profile.jsx';
import { Admin } from './pages/Admin.jsx';
import { PerfumeDetail } from './pages/PerfumeDetail.jsx';
import { PaymentReturn } from './pages/PaymentReturn.jsx';
import { LegalPage } from './pages/LegalPage.jsx';
import { WhatsAppButton } from './components/WhatsAppButton.jsx';
import { ScrollTrigger } from './anim/motion.js';

// Honours /#how style links, including when the homepage has to load first.
function HashScroll() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) return undefined;
    const id = hash.slice(1);
    const timer = setTimeout(() => {
      const el = document.getElementById(id);
      if (el) window.scrollTo({ top: Math.max(el.offsetTop - 20, 0), behavior: 'smooth' });
    }, 80);
    return () => clearTimeout(timer);
  }, [pathname, hash]);
  return null;
}

// Scroll-triggered reveals need a recalculation once a new route has painted.
function RefreshTriggers() {
  const { pathname } = useLocation();
  useEffect(() => {
    const timer = setTimeout(() => ScrollTrigger.refresh(), 120);
    return () => clearTimeout(timer);
  }, [pathname]);
  return null;
}

function Shell() {
  const { pathname } = useLocation();
  const showFooter = pathname !== '/admin';

  return (
    <div
      style={{
        fontFamily: 'Satoshi, -apple-system, sans-serif',
        color: 'var(--ink)',
        background: 'var(--white)',
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        overflowX: 'hidden',
      }}
    >
      <Header />
      <MobileMenu />

      <main style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/perfumes" element={<Shop />} />
          <Route path="/perfumes/:slug" element={<PerfumeDetail />} />
          <Route path="/shop" element={<Navigate to="/perfumes" replace />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/order-confirmed" element={<Confirmation />} />
          <Route path="/payment/return" element={<PaymentReturn />} />
          <Route path="/terms" element={<LegalPage slug="terms" />} />
          <Route path="/privacy" element={<LegalPage slug="privacy" />} />
          <Route path="/delivery-customs" element={<LegalPage slug="delivery" />} />
          <Route path="/payment" element={<LegalPage slug="payment" />} />
          <Route path="/track" element={<Track />} />
          <Route path="/login" element={<Login />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/profile"
            element={
              <RequireAuth adminOnly={false}>
                <Profile />
              </RequireAuth>
            }
          />
          <Route
            path="/admin"
            element={
              <RequireAuth>
                <Admin />
              </RequireAuth>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>

      {showFooter ? <Footer /> : null}
      {pathname !== '/admin' ? <WhatsAppButton /> : null}

      <FiltersSheet />
      <ProductModal />
      <Toast />
      <HashScroll />
      <RefreshTriggers />
    </div>
  );
}

export function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <UiProvider>
          <Shell />
        </UiProvider>
      </StoreProvider>
    </AuthProvider>
  );
}
