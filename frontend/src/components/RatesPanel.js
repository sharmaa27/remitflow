import React from 'react';

const DISPLAY_PAIRS = [
  { pair: 'USD/INR', key: 'USD' },
  { pair: 'GBP/INR', key: 'GBP' },
  { pair: 'EUR/INR', key: 'EUR' },
  { pair: 'AED/INR', key: 'AED' },
  { pair: 'SGD/INR', key: 'SGD' },
];

export default function RatesPanel({ rates }) {
  return (
    <div style={card}>
      <div style={cardTitle}>Live Rates (Base: INR)</div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {DISPLAY_PAIRS.map(({ pair, key }) => {
          const rate = rates?.[key];
          return (
            <div key={key} style={rateRow}>
              <span style={{ fontSize: '13px', fontWeight: '500', color: '#e2e8f0' }}>{pair}</span>
              <span style={{ fontSize: '13px', color: '#e2e8f0' }}>
                {rate ? (1 / rate).toFixed(4) : '—'}
                <span style={{ fontSize: '11px', color: '#10b981', marginLeft: '6px' }}>● live</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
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

const rateRow = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '8px 12px',
  background: '#0f1117',
  borderRadius: '8px'
};
