import { useState } from 'react';
import axios from 'axios';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import { API } from '../api';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError('');
    const values = Object.fromEntries(new FormData(event.currentTarget));
    try {
      await axios.post(`${API}/api/auth/register`, values);
      toast.success('Account created');
      navigate('/login', { replace: true });
    } catch (error) {
      const reasons = {
        'User already existed': 'An account already uses this email. Sign in below.',
        'Username already taken': 'That username is taken. Choose another.',
        'Password must fit within 72 UTF-8 bytes': 'That password is too long. Use a shorter one.',
      };
      setError(reasons[error.response?.data?.message] || 'Could not create your account. Try again.');
      setSaving(false);
    }
  }

  return (
    <section className="page-width page-section">
      <div className="form-panel">
        <h1 className="section-title">Create an account</h1>
        <form className="field-stack" onSubmit={handleSubmit}>
          <label className="field">
            Username
            <input name="username" autoComplete="nickname" required />
          </label>
          <label className="field">
            Email
            <input type="email" name="email" autoComplete="email" required />
          </label>
          <label className="field">
            Password
            <input type="password" name="password" autoComplete="new-password" required />
          </label>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary" type="submit" disabled={saving}>
            {saving ? 'Creating account…' : 'Create account'}
          </button>
        </form>
        <p className="form-alternative">Already have an account? <Link to="/login">Sign in</Link></p>
      </div>
    </section>
  );
}
