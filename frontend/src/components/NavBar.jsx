import { useEffect } from 'react';
import axios from 'axios';
import { toast } from 'react-hot-toast';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiShoppingBag } from 'react-icons/fi';
import { useCart } from '../context/useCart';

export default function Navbar({ user, onSignOut }) {
  const navigate = useNavigate();
  const { cartCount, fetchCartCount } = useCart();

  function clearSession() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onSignOut();
    fetchCartCount();
  }

  function signOut() {
    clearSession();
    navigate('/login', { replace: true });
  }

  // Sessions last an hour. No dependency list: it always holds this render's functions.
  useEffect(() => {
    const interceptor = axios.interceptors.response.use(null, (error) => {
      const token = localStorage.getItem('token');
      const sent = error.config?.headers.Authorization;
      // Another request may have cleared the session already; a newer session must survive an old request
      if (error.response?.status === 401 && sent && (!token || sent === `Bearer ${token}`)) {
        // The cart badge loads by itself, so it must not pull a visitor off the page
        const inBackground = error.config.params?.summary;
        if (inBackground) clearSession();
        else {
          signOut();
          toast.error('Your session expired. Sign in again.', { id: 'session' });
        }
      }
      return Promise.reject(error);
    });
    return () => axios.interceptors.response.eject(interceptor);
  });

  return (
    <header className="site-header">
      <div className="page-width header-row">
        <Link className="wordmark" to="/" aria-label="ShopMall home">ShopMall</Link>
        <nav className="header-nav" aria-label="Main navigation">
          <NavLink to="/#products" end>Shop</NavLink>
          <NavLink to="/cart" className="cart-link">
            <FiShoppingBag aria-hidden="true" /> Cart
            {cartCount > 0 && <span className="cart-count">{cartCount}</span>}
          </NavLink>
          {user?.role === 'ADMIN' && <NavLink to="/admin">Add product</NavLink>}
          {user ? (
            <button type="button" className="button button-outline account-button" onClick={signOut}>Sign out</button>
          ) : (
            <Link to="/login" className="button button-outline account-button">Sign in</Link>
          )}
        </nav>
      </div>
    </header>
  );
}
