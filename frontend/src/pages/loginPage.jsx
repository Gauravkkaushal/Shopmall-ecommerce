import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { API } from '../api';
import { useCart } from '../context/useCart';

export default function LoginPage({ onSignIn }) {
  const navigate = useNavigate();
  const { fetchCartCount } = useCart();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setLoading(true);
    setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      const { data } = await axios.post(`${API}/api/auth/login`, values);
      localStorage.setItem('token', data.token);
      localStorage.setItem('user', JSON.stringify(data.user));
      onSignIn(data.user);
      fetchCartCount();
      toast.dismiss();
      navigate('/', { replace: true });
    } catch (error) {
      const status = error.response?.status;
      setError(status === 400 || status === 401
        ? 'Check your email and password.'
        : (status === 429 && error.response.data?.message) || 'Could not sign in. Try again.');
      setLoading(false);
    }
  }

  return (
    <section className="page-width page-section">
      <div className="form-panel">
        <h1 className="section-title">Sign in</h1>
        <form className="field-stack" onSubmit={handleSubmit}>
          <label className="field">
            Email
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label className="field">
            Password
            <input type="password" name="password" autoComplete="current-password" required />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={loading}>
            {loading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>
        <p className="form-alternative">New to ShopMall? <Link to="/register">Create an account</Link></p>
      </div>
    </section>
  );
}
