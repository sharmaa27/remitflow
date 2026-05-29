import React from 'react';

const FLAG_MAP = {
  INR: '🇮🇳', USD: '🇺🇸', GBP: '🇬🇧', EUR: '🇪🇺',
  AED: '🇦🇪', SGD: '🇸🇬', CAD: '🇨🇦', AUD: '🇦🇺', JPY: '🇯🇵'
};

const STATUS_STYLE = {
  COMPLETED: { background: '#0d2e1f', color: '#10b981' },
  PENDING:   { background: '#2d2410', color: '#f6ad55' },
  PROCESSING:{ background: '#1a2540', color: '#63b3ed' },
  FLAGGED:   { background: '#2d1515', color: '#fc8181' },
  FAILED:    { background: '#2d1515', color: '#fc8181' },
};

export default function TransactionList({ transactions, title = 'Live Transactions' }) {
  if (!transactions || transactions.length === 0) {
    return (
      <div style={card}>
        <div style={cardTitle}>{title}</div>
        <div style={{ color: '#718096', fontSize: '13px', padding: '20px 0', textAlign: 'center' }}>
          No transactions yet
        </div>
      </div>
    );
  }

  return (
    <div style={card}>
      <div style={cardTitle}>{title}</div>
      {transactions.map((txn, i) => (
        <div key={txn.id || i} style={row}>
          <div style={flag}>{FLAG_MAP[txn.fromCurrency] || '🌐'}</div>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '13px', fontWeight: '500', color: '#e2e8f0' }}>
              {txn.recipientName}
            </div>
            <div style={{ fontSize: '11px', color: '#718096' }}>
              {txn.fromCurrency} → {txn.toCurrency} · {txn.route} · {formatTime(txn.createdAt)}
            </div>
            {txn.fraudFlagged && (
              <div style={{ fontSize: '11px', color: '#fc8181', marginTop: '2px' }}>
                ⚠ {txn.fraudReason}
              </div>
            )}
          </div>
          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '13px', fontWeight: '500', color: '#e2e8f0' }}>
              {txn.convertedAmount?.toFixed(2)} {txn.toCurrency}
            </div>
            <span style={{ ...badge, ...(STATUS_STYLE[txn.status] || STATUS_STYLE.PENDING) }}>
              {txn.status}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}

function formatTime(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

const card = {
  background: '#1a1d27',
  border: '1px solid #2d3748',
  borderRadius: '10px',
  padding: '16px 20px'
};

const cardTitle = {
  fontSize: '12px',
  color: '#718096',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
  marginBottom: '16px',
  fontWeight: '500'
};

const row = {
  display: 'flex',
  alignItems: 'center',
  gap: '12px',
  padding: '10px 0',
  borderBottom: '1px solid #2d3748'
};

const flag = {
  width: '34px',
  height: '34px',
  background: '#0f1117',
  borderRadius: '50%',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '16px',
  flexShrink: 0
};

const badge = {
  fontSize: '10px',
  padding: '2px 8px',
  borderRadius: '20px',
  display: 'inline-block',
  marginTop: '3px'
};
