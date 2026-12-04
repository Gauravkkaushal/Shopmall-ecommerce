import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { API } from '../api';
import { useCart } from '../context/useCart';
import { formatPrice } from '../formatPrice';

export default function HomePage() {
  const [products, setProducts] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [catalogStatus, setCatalogStatus] = useState('loading');
  const navigate = useNavigate();
  const { fetchCartCount } = useCart();

  const loadProducts = useCallback(async (before, signal) => {
    setCatalogStatus('loading');
    try {
      const { data } = await axios.get(`${API}/api/products/catalog`, {
        params: { before },
        signal,
        timeout: 15000,
      });
      if (signal?.aborted) return;
      if (!Array.isArray(data?.products)) throw new Error('Invalid catalog response');
      setProducts((current) => before ? [...current, ...data.products] : data.products);
      setNextCursor(data.nextCursor);
      setCatalogStatus('ready');
    } catch {
      if (!signal?.aborted) setCatalogStatus('error');
    }
  }, []);

  useEffect(() => {
    const request = new AbortController();
    loadProducts(null, request.signal);
    return () => request.abort();
  }, [loadProducts]);

  async function addToCart(productId) {
    const token = localStorage.getItem('token');
    if (!token) {
      toast.error('Sign in to add products to your cart.', { id: 'cart-status' });
      navigate('/login');
      return;
    }
    try {
      await axios.post(`${API}/api/cart/add`, { productId, quantity: 1 }, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Added to cart', { id: 'cart-status' });
      fetchCartCount();
    } catch {
      toast.error('Could not add this product. Try again.', { id: 'cart-status' });
    }
  }

  return (
    <div className="page-width">
      <section className="store-hero" aria-labelledby="store-title">
        <div className="hero-copy">
          <h1 id="store-title">Everyday<br className="hero-line-break" /> goods</h1>
          <p>Electronics, fashion and home decor.</p>
          <a className="button button-primary" href="#products">Browse products</a>
        </div>
        <img
          className="hero-photo"
          src="/shopmall-hero.webp"
          srcSet="/shopmall-hero-small.webp 640w, /shopmall-hero.webp 1200w"
          sizes="(min-width: 80rem) 690px, (min-width: 48rem) 55vw, calc(100vw - 32px)"
          width="1200"
          height="800"
          alt=""
          fetchPriority="high"
        />
      </section>

      <section id="products" aria-labelledby="products-title" className="page-section">
        <h2 id="products-title" className="section-title">Products</h2>
        {products.length > 0 && (
          <ul className="product-grid">
            {products.map((product) => (
              <li key={product._id} className="product-card">
                <div className="product-image">
                  <img src={product.imageUrl} alt={product.name} loading="lazy" decoding="async" />
                </div>
                <div className="product-body">
                  <h3>{product.name}</h3>
                  {product.category && <p className="product-category">{product.category}</p>}
                </div>
                <div className="product-actions">
                  <span className="product-price">{formatPrice(product.price)}</span>
                  <button
                    type="button"
                    className="button button-outline button-compact"
                    onClick={() => addToCart(product._id)}
                    aria-label={`Add ${product.name} to cart`}
                  >
                    Add to cart
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {catalogStatus === 'loading' && <p role="status" className="catalog-feedback">Loading products…</p>}
        {catalogStatus === 'error' && (
          <div className="catalog-feedback">
            <p role="alert">Could not load products.</p>
            <button type="button" className="button button-outline" onClick={() => loadProducts(nextCursor)}>Try again</button>
          </div>
        )}
        {catalogStatus === 'ready' && products.length === 0 && (
          <p className="catalog-feedback">No products are available yet.</p>
        )}
        {catalogStatus === 'ready' && nextCursor && (
          <div className="catalog-feedback">
            <button type="button" className="button button-outline" onClick={() => loadProducts(nextCursor)}>Load more products</button>
          </div>
        )}
      </section>
    </div>
  );
}
