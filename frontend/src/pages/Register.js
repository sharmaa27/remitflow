import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const styles = {
  page: { minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#0f1117' },
  card: { background: '#1a1d27', border: '1px solid #2d3748', borderRadius: '12px', padding: '40px', width: '100%', maxWidth: '420px' },
  logo: { fontSize: '24px', fontWeight: '600', color: '#fff', marginBottom: '8px' },
  logoSpan: { color: '#10b981' },
  subtitle: { color: '#718096', fontSize: '14px', marginBottom: '32px' },
  label: { display: 'block', fontSize: '13px', color: '#a0aec0', marginBottom: '6px' },
  input: { width: '100%', padding: '10px 14px', background: '#0f1117', border: '1px solid #2d3748', borderRadius: '8px', color: '#e2e8f0', fontSize: '14px', outline: 'none', marginBottom: '16px' },
  btn: { width: '100%', padding: '12px', background: '#10b981', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '14px', fontWeight: '500', cursor: 'pointer', marginTop: '8px' },
  error: { background: '#2d1515', border: '1px solid #e53e3e', borderRadius: '8px', padding: '10px 14px', color: '#fc8181', fontSize: '13px', marginBottom: '16px' },
  link: { color: '#718096', fontSize: '13px', textAlign: 'center', marginTop: '20px' },
  linkA: { color: '#10b981' }
};

export default function Register() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '', phone: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await authAPI.register(form);
      login(res.data);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.logo}>Remit<span style={styles.logoSpan}>Flow</span></div>
        <div style={styles.subtitle}>Create your account</div>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <label style={styles.label}>Full Name</label>
          <input
            style={styles.input}
            type="text"
            placeholder="Rahul Sharma"
            value={form.fullName}
            onChange={e => setForm({ ...form, fullName: e.target.value })}
            required
          />
          <label style={styles.label}>Email</label>
          <input
            style={styles.input}
            type="email"
            placeholder="you@example.com"
            value={form.email}
            onChange={e => setForm({ ...form, email: e.target.value })}
            required
          />
          <label style={styles.label}>Phone (optional)</label>
          <input
            style={styles.input}
            type="tel"
            placeholder="+91 98765 43210"
            value={form.phone}
            onChange={e => setForm({ ...form, phone: e.target.value })}
          />
          <label style={styles.label}>Password</label>
          <input
            style={styles.input}
            type="password"
            placeholder="Min 8 characters"
            value={form.password}
            onChange={e => setForm({ ...form, password: e.target.value })}
            required
          />
          <button style={styles.btn} type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <div style={styles.link}>
          Already have an account? <Link to="/login" style={styles.linkA}>Sign in</Link>
        </div>
      </div>
    </div>
  );
}
