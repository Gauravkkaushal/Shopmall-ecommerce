import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/NavBar';
import Footer from './components/Footer';
import { CartProvider } from './context/CartContext';
import HomePage from './pages/homePage';

const LoginPage = lazy(() => import('./pages/loginPage'));
const RegisterPage = lazy(() => import('./pages/registerPage'));
const CartPage = lazy(() => import('./pages/cartPage'));
const AdminPage = lazy(() => import('./pages/adminPage'));

function readUser() {
  try {
    return localStorage.getItem('token') ? JSON.parse(localStorage.getItem('user')) : null;
  } catch {
    return null;
  }
}

function RouteScroll() {
  const { pathname, hash, key } = useLocation();

  useEffect(() => {
    if (pathname === '/' && hash === '#products') {
      document.getElementById('products')?.scrollIntoView();
    } else if (!hash) {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash, key]);

  return null;
}

export default function App() {
  const [user, setUser] = useState(readUser);

  return (
    <CartProvider>
      <BrowserRouter>
        <RouteScroll />
        <Toaster
          position="bottom-center"
          toastOptions={{
            duration: 2800,
            style: {
              background: 'var(--surface)',
              color: 'var(--ink)',
              border: '1px solid var(--line)',
              boxShadow: '0 1px 2px #262a240c',
            },
          }}
        />
        <a className="skip-link" href="#main-content">Skip to content</a>
        <Navbar user={user} onSignOut={() => setUser(null)} />
        <main id="main-content" tabIndex={-1}>
          <Suspense fallback={<p className="page-width page-section" role="status">Loading page…</p>}>
            <Routes>
              <Route path="/" element={<HomePage isAdmin={user?.role === 'ADMIN'} />} />
              <Route path="/login" element={<LoginPage onSignIn={setUser} />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="/cart" element={<CartPage />} />
              <Route path="/admin" element={user?.role === 'ADMIN' ? <AdminPage /> : <Navigate to="/" replace />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </main>
        <Footer />
      </BrowserRouter>
    </CartProvider>
  );
}
