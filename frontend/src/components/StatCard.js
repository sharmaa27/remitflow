import React from 'react';

export default function StatCard({ label, value, sub, subUp }) {
  return (
    <div style={{
      background: '#1a1d27',
      border: '1px solid #2d3748',
      borderRadius: '10px',
      padding: '16px 20px'
    }}>
      <div style={{ fontSize: '12px', color: '#718096', marginBottom: '6px', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
        {label}
      </div>
      <div style={{ fontSize: '24px', fontWeight: '600', color: '#e2e8f0' }}>
        {value}
      </div>
      {sub && (
        <div style={{ fontSize: '12px', marginTop: '4px', color: subUp ? '#10b981' : '#fc8181' }}>
          {sub}
        </div>
      )}
    </div>
  );
}
