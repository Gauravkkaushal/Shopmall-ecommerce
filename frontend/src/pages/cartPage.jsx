import { useCallback, useEffect, useState } from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { API } from '../api';
import { useCart } from '../context/useCart';
import { formatPrice } from '../formatPrice';

export default function CartPage() {
  const [items, setItems] = useState([]);
  const [cartStatus, setCartStatus] = useState('loading');
  const { fetchCartCount } = useCart();

  const loadCart = useCallback(async (signal) => {
    const token = localStorage.getItem('token');
    if (!token) {
      setCartStatus('ready');
      return;
    }
    setCartStatus('loading');
    try {
      const { data } = await axios.get(`${API}/api/cart`, {
        headers: { Authorization: `Bearer ${token}` },
        signal,
      });
      if (signal?.aborted) return;
      setItems((data.items || []).filter((item) => item.productId));
      setCartStatus('ready');
    } catch {
      if (!signal?.aborted) setCartStatus('error');
    }
  }, []);

  useEffect(() => {
    const request = new AbortController();
    loadCart(request.signal);
    return () => request.abort();
  }, [loadCart]);

  async function removeProduct(productId) {
    const token = localStorage.getItem('token');
    try {
      await axios.delete(`${API}/api/cart/remove/${productId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setItems((current) => current.filter((item) => item.productId._id !== productId));
      fetchCartCount();
      toast.success('Removed from cart', { id: 'cart-status' });
    } catch (error) {
      if (error.response?.status !== 401) toast.error('Could not remove this product. Try again.', { id: 'cart-status' });
    }
  }

  const subtotal = items.reduce((total, item) => total + item.productId.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.18);

  return (
    <section className="page-width page-section">
      <h1 className="section-title">Your cart</h1>
      {cartStatus === 'loading' && <p role="status">Loading cart…</p>}
      {cartStatus === 'error' && (
        <div className="empty-panel">
          <p role="alert">Could not load your cart.</p>
          <button type="button" className="button button-outline" onClick={() => loadCart()}>Try again</button>
        </div>
      )}
      {cartStatus === 'ready' && (items.length === 0 ? (
        <div className="empty-panel">
          <p>Your cart is empty.</p>
          <Link className="button button-primary" to="/#products">Browse products</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <ul className="cart-list">
            {items.map(({ _id, productId: product, quantity }) => (
              <li className="cart-row" key={_id}>
                <div className="cart-image"><img src={product.imageUrl} alt={product.name} loading="lazy" /></div>
                <div className="cart-item">
                  <h2>{product.name}</h2>
                  <p>{formatPrice(product.price)}</p>
                  <p className="muted">Quantity {quantity}</p>
                </div>
                <button
                  type="button"
                  className="button button-outline button-compact"
                  aria-label={`Remove ${product.name} from cart`}
                  onClick={() => removeProduct(product._id)}
                >
                  Remove
                </button>
              </li>
            ))}
          </ul>
          <aside className="order-summary" aria-labelledby="summary-title">
            <h2 id="summary-title">Order summary</h2>
            <dl>
              <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
              <div><dt>GST (18%)</dt><dd>{formatPrice(tax)}</dd></div>
              <div><dt>Shipping</dt><dd>Free</dd></div>
              <div className="summary-total"><dt>Total</dt><dd>{formatPrice(subtotal + tax)}</dd></div>
            </dl>
            <button className="button button-primary" type="button" disabled>Checkout</button>
            <p className="muted">Checkout is currently unavailable.</p>
          </aside>
        </div>
      ))}
    </section>
  );
}
