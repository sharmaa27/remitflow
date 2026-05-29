import React, { useState } from 'react';
import { transactionAPI, ratesAPI } from '../services/api';

const CURRENCIES = ['INR', 'USD', 'GBP', 'EUR', 'AED', 'SGD', 'CAD', 'AUD', 'JPY'];
const ROUTES = ['SWIFT', 'UPI', 'SEPA', 'WIRE'];

export default function SendMoneyForm({ onSuccess }) {
  const [form, setForm] = useState({
    recipientName: '',
    recipientAccount: '',
    fromCurrency: 'INR',
    toCurrency: 'USD',
    amount: '',
    route: 'SWIFT'
  });
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handlePreview = async () => {
    if (!form.amount || form.amount <= 0) return;
    try {
      const res = await ratesAPI.convert(form.fromCurrency, form.toCurrency, form.amount);
      setPreview(res.data);
    } catch (e) {
      setError('Could not fetch rate');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess('');
    try {
      const res = await transactionAPI.create({ ...form, amount: parseFloat(form.amount) });
      const txn = res.data;
      if (txn.fraudFlagged) {
        setSuccess(`⚠ Transaction submitted but flagged for review (fraud score: ${(txn.fraudScore * 100).toFixed(0)}%)`);
      } else {
        setSuccess(`✓ Transfer initiated! ${txn.convertedAmount} ${txn.toCurrency} to ${txn.recipientName}`);
      }
      setForm({ ...form, recipientName: '', recipientAccount: '', amount: '' });
      setPreview(null);
      if (onSuccess) onSuccess(txn);
    } catch (err) {
      setError(err.response?.data?.message || 'Transfer failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={card}>
      <div style={cardTitle}>Send Money</div>

      {error && <div style={errBox}>{error}</div>}
      {success && <div style={successBox}>{success}</div>}

      <form onSubmit={handleSubmit}>
        <div style={row}>
          <div style={{ flex: 1 }}>
            <label style={label}>Recipient Name</label>
            <input style={input} placeholder="John Smith" value={form.recipientName}
              onChange={e => setForm({ ...form, recipientName: e.target.value })} required />
          </div>
          <div style={{ flex: 1 }}>
            <label style={label}>Account / IBAN</label>
            <input style={input} placeholder="GB29NWBK60161331926819" value={form.recipientAccount}
              onChange={e => setForm({ ...form, recipientAccount: e.target.value })} required />
          </div>
        </div>

        <div style={row}>
          <div style={{ flex: 1 }}>
            <label style={label}>From Currency</label>
            <select style={input} value={form.fromCurrency}
              onChange={e => setForm({ ...form, fromCurrency: e.target.value })}>
              {CURRENCIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={label}>To Currency</label>
            <select style={input} value={form.toCurrency}
              onChange={e => setForm({ ...form, toCurrency: e.target.value })}>
              {CURRENCIES.map(c => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={label}>Route</label>
            <select style={input} value={form.route}
              onChange={e => setForm({ ...form, route: e.target.value })}>
              {ROUTES.map(r => <option key={r}>{r}</option>)}
            </select>
          </div>
        </div>

        <div style={row}>
          <div style={{ flex: 1 }}>
            <label style={label}>Amount ({form.fromCurrency})</label>
            <input style={input} type="number" min="1" placeholder="10000"
              value={form.amount}
              onChange={e => { setForm({ ...form, amount: e.target.value }); setPreview(null); }}
              onBlur={handlePreview}
              required />
          </div>
          {preview && (
            <div style={{ flex: 1, paddingTop: '22px' }}>
              <div style={previewBox}>
                <span style={{ color: '#718096', fontSize: '12px' }}>You send</span>
                <strong style={{ color: '#10b981' }}> {preview.converted?.toFixed(2)} {form.toCurrency}</strong>
                <span style={{ color: '#718096', fontSize: '11px' }}> @ {preview.rate?.toFixed(4)}</span>
              </div>
            </div>
          )}
        </div>

        <button style={btn} type="submit" disabled={loading}>
          {loading ? 'Processing...' : 'Send Transfer'}
        </button>
      </form>
    </div>
  );
}

const card = { background: '#1a1d27', border: '1px solid #2d3748', borderRadius: '10px', padding: '20px' };
const cardTitle = { fontSize: '12px', color: '#718096', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px', fontWeight: '500' };
const label = { display: 'block', fontSize: '12px', color: '#a0aec0', marginBottom: '5px' };
const input = { width: '100%', padding: '9px 12px', background: '#0f1117', border: '1px solid #2d3748', borderRadius: '7px', color: '#e2e8f0', fontSize: '13px', outline: 'none', marginBottom: '0' };
const row = { display: 'flex', gap: '12px', marginBottom: '14px' };
const btn = { width: '100%', padding: '11px', background: '#10b981', border: 'none', borderRadius: '8px', color: '#fff', fontSize: '14px', fontWeight: '500', marginTop: '8px' };
const errBox = { background: '#2d1515', border: '1px solid #e53e3e', borderRadius: '7px', padding: '9px 12px', color: '#fc8181', fontSize: '13px', marginBottom: '14px' };
const successBox = { background: '#0d2e1f', border: '1px solid #10b981', borderRadius: '7px', padding: '9px 12px', color: '#10b981', fontSize: '13px', marginBottom: '14px' };
const previewBox = { background: '#0d2e1f', border: '1px solid #10b981', borderRadius: '7px', padding: '9px 12px', fontSize: '13px' };
