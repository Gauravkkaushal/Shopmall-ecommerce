import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="page-width footer-row">
        <small>© {new Date().getFullYear()} ShopMall</small>
        <nav aria-label="Footer navigation">
          <Link to="/#products">Shop</Link>
          <Link to="/cart">Cart</Link>
        </nav>
      </div>
    </footer>
  );
}
