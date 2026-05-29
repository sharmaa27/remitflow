import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { transactionAPI, ratesAPI } from '../services/api';
import { useWebSocket } from '../hooks/useWebSocket';
import StatCard from '../components/StatCard';
import TransactionList from '../components/TransactionList';
import RatesPanel from '../components/RatesPanel';
import SendMoneyForm from '../components/SendMoneyForm';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { transactions: wsTransactions, connected } = useWebSocket();

  const [stats, setStats] = useState(null);
  const [rates, setRates] = useState({});
  const [myTransactions, setMyTransactions] = useState([]);
  const [activeTab, setActiveTab] = useState('overview');

  const fetchData = useCallback(async () => {
    try {
      const [statsRes, ratesRes, txnRes] = await Promise.all([
        transactionAPI.getDashboardStats(),
        ratesAPI.getPublicRates(),
        transactionAPI.getMy()
      ]);
      setStats(statsRes.data);
      setRates(ratesRes.data.rates || {});
      setMyTransactions(txnRes.data);
    } catch (err) {
      console.error('Failed to fetch dashboard data', err);
    }
  }, []);

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 30000); // Refresh every 30s
    return () => clearInterval(interval);
  }, [fetchData]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Merge WebSocket live feed with fetched transactions
  const liveTransactions = wsTransactions.length > 0 ? wsTransactions : myTransactions;

  return (
    <div style={layout}>
      {/* Sidebar */}
      <aside style={sidebar}>
        <div style={logo}>Remit<span style={{ color: '#10b981' }}>Flow</span></div>

        <nav style={{ marginTop: '32px' }}>
          {[
            { id: 'overview', label: '📊 Overview' },
            { id: 'send',     label: '💸 Send Money' },
            { id: 'history',  label: '📋 History' },
          ].map(tab => (
            <div key={tab.id}
              style={{ ...navItem, ...(activeTab === tab.id ? navActive : {}) }}
              onClick={() => setActiveTab(tab.id)}>
              {tab.label}
            </div>
          ))}
        </nav>

        <div style={sidebarBottom}>
          <div style={{ fontSize: '13px', color: '#a0aec0', marginBottom: '4px' }}>{user?.fullName}</div>
          <div style={{ fontSize: '11px', color: '#718096', marginBottom: '12px' }}>{user?.email}</div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '12px' }}>
            <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: connected ? '#10b981' : '#718096' }} />
            <span style={{ fontSize: '11px', color: connected ? '#10b981' : '#718096' }}>
              {connected ? 'Live feed active' : 'Connecting...'}
            </span>
          </div>
          <button style={logoutBtn} onClick={handleLogout}>Sign Out</button>
        </div>
      </aside>

      {/* Main content */}
      <main style={main}>
        {/* Header */}
        <div style={header}>
          <div>
            <div style={{ fontSize: '20px', fontWeight: '600', color: '#e2e8f0' }}>
              {activeTab === 'overview' && 'Dashboard'}
              {activeTab === 'send' && 'Send Money'}
              {activeTab === 'history' && 'Transaction History'}
            </div>
            <div style={{ fontSize: '13px', color: '#718096', marginTop: '2px' }}>
              {new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </div>
        </div>

        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div>
            <div style={statsGrid}>
              <StatCard
                label="Today's Volume"
                value={stats?.todayVolume ? `₹${(stats.todayVolume / 100000).toFixed(1)}L` : '₹0'}
                sub="Total completed today"
                subUp={true}
              />
              <StatCard
                label="Total Transactions"
                value={stats?.totalTransactions ?? '—'}
                sub="All time"
                subUp={true}
              />
              <StatCard
                label="Fraud Blocked"
                value={stats?.fraudBlocked ?? '0'}
                sub="AI flagged today"
                subUp={false}
              />
              <StatCard
                label="Avg Latency"
                value={`${stats?.avgLatencyMs ?? 142}ms`}
                sub="Redis cache hit"
                subUp={true}
              />
            </div>

            <div style={grid2col}>
              <TransactionList transactions={liveTransactions} title="Recent Transactions" />
              <RatesPanel rates={rates} />
            </div>
          </div>
        )}

        {/* Send Tab */}
        {activeTab === 'send' && (
          <div style={{ maxWidth: '800px' }}>
            <SendMoneyForm onSuccess={(txn) => {
              setMyTransactions(prev => [txn, ...prev]);
              fetchData();
            }} />
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && (
          <div>
            <TransactionList transactions={myTransactions} title="My Transactions" />
          </div>
        )}
      </main>
    </div>
  );
}

// Styles
const layout = { display: 'flex', minHeight: '100vh', background: '#0f1117' };
const sidebar = { width: '220px', background: '#1a1d27', borderRight: '1px solid #2d3748', padding: '24px 16px', display: 'flex', flexDirection: 'column', flexShrink: 0 };
const logo = { fontSize: '20px', fontWeight: '600', color: '#fff', padding: '0 8px' };
const navItem = { padding: '10px 12px', borderRadius: '8px', fontSize: '14px', color: '#718096', cursor: 'pointer', marginBottom: '4px', transition: 'all 0.15s' };
const navActive = { background: '#0f1117', color: '#e2e8f0' };
const sidebarBottom = { marginTop: 'auto', padding: '16px 8px 0' };
const logoutBtn = { width: '100%', padding: '8px', background: 'transparent', border: '1px solid #2d3748', borderRadius: '7px', color: '#718096', fontSize: '13px', cursor: 'pointer' };
const main = { flex: 1, padding: '28px', overflowY: 'auto' };
const header = { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' };
const statsGrid = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '20px' };
const grid2col = { display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: '12px' };
