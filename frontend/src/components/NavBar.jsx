import { Link, NavLink, useNavigate } from 'react-router-dom';
import { FiShoppingBag } from 'react-icons/fi';
import { useCart } from '../context/useCart';

export default function Navbar({ user, onSignOut }) {
  const navigate = useNavigate();
  const { cartCount, fetchCartCount } = useCart();

  function signOut() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    onSignOut();
    fetchCartCount();
    navigate('/login', { replace: true });
  }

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
