import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { API } from '../api';

export default function AdminPage() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const product = Object.fromEntries(new FormData(event.currentTarget));
    const token = localStorage.getItem('token');

    try {
      await axios.post(`${API}/api/products/add`, product, {
        headers: { Authorization: `Bearer ${token}` },
      });
      toast.success('Product published');
      navigate('/#products', { replace: true });
    } catch (error) {
      const status = error.response?.status;
      setError(status === 401 || status === 403
        ? 'Sign in as an admin to publish products.'
        : 'Could not publish this product. Check the fields and try again.');
      setSaving(false);
    }
  }

  return (
    <section className="page-width page-section">
      <div className="form-panel admin-panel">
        <h1 className="section-title">Add product</h1>
        <form className="field-stack" onSubmit={handleSubmit}>
          <label className="field">
            Product name
            <input name="name" required />
          </label>
          <div className="field-row">
            <label className="field">
              Price (₹)
              <input type="number" name="price" min="0" step="0.01" required />
            </label>
            <label className="field">
              Stock
              <input type="number" name="stock" min="0" step="1" defaultValue="10" />
            </label>
          </div>
          <label className="field">
            Category
            <input name="category" required />
          </label>
          <label className="field">
            Description
            <textarea name="description" rows={4} required />
          </label>
          <label className="field">
            Image URL
            <input name="imageUrl" inputMode="url" required />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={saving}>
            {saving ? 'Publishing…' : 'Publish product'}
          </button>
        </form>
      </div>
    </section>
  );
}
