import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import { Lock, ShieldAlert, LogIn, UserPlus, Zap, ArrowLeft } from 'lucide-react';
import { Badge } from './ui/Badge';

export const ProtectedRoute = ({ children, requireAdmin = false, requireCustomer = false }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();

  if (!isAuthenticated) {
    return (
      <div style={{ maxWidth: '560px', margin: '48px auto', padding: '0 16px', textAlign: 'center' }}>
        <div className="card-static" style={{ padding: '44px 28px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'var(--primary-soft)',
              border: '1px solid var(--primary-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px',
            }}
          >
            <Lock size={28} color="var(--primary)" />
          </div>

          <Badge variant="green" style={{ marginBottom: '12px' }}>
            <Zap size={12} />
            <span>Sign In Required</span>
          </Badge>

          <h2 style={{ marginBottom: '10px' }}>Please Sign In to Continue</h2>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: '26px' }}>
            Log in with your EV Driver or Network Manager account to book chargers, track live charging, or view bills.
          </p>

          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/login" className="btn btn-outline">
              <LogIn size={16} />
              <span>Log In</span>
            </Link>
            <Link to="/register" className="btn btn-primary">
              <UserPlus size={16} />
              <span>Sign Up</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (requireAdmin && !isAdmin) {
    return (
      <div style={{ maxWidth: '560px', margin: '48px auto', padding: '0 16px', textAlign: 'center' }}>
        <div className="card-static" style={{ padding: '44px 28px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'var(--danger-bg)',
              border: '1px solid var(--danger-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px',
            }}
          >
            <ShieldAlert size={28} color="var(--danger-text)" />
          </div>

          <Badge variant="red" style={{ marginBottom: '12px' }}>
            <span>Manager Access Only</span>
          </Badge>

          <h2 style={{ marginBottom: '10px' }}>Restricted to Network Managers</h2>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: '26px' }}>
            You are signed in as <strong>{user.name}</strong> with a <strong>Driver</strong> account. Station management and power controls are available to managers only.
          </p>

          <Link to="/stations" className="btn btn-primary">
            <ArrowLeft size={16} />
            <span>Go to Stations</span>
          </Link>
        </div>
      </div>
    );
  }

  if (requireCustomer && isAdmin) {
    return (
      <div style={{ maxWidth: '560px', margin: '48px auto', padding: '0 16px', textAlign: 'center' }}>
        <div className="card-static" style={{ padding: '44px 28px' }}>
          <div
            style={{
              width: '64px',
              height: '64px',
              borderRadius: '20px',
              background: 'var(--secondary-soft)',
              border: '1px solid var(--secondary-border)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              margin: '0 auto 18px',
            }}
          >
            <ShieldAlert size={28} color="var(--secondary)" />
          </div>

          <Badge variant="purple" style={{ marginBottom: '12px' }}>
            <span>Driver Page</span>
          </Badge>

          <h2 style={{ marginBottom: '10px' }}>Signed In as Manager</h2>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.94rem', marginBottom: '26px' }}>
            You are signed in as <strong>{user.name}</strong> (Manager). Open the Power Overview to manage stations and loads.
          </p>

          <Link to="/admin/grid" className="btn btn-purple">
            <ArrowLeft size={16} />
            <span>Go to Power Overview</span>
          </Link>
        </div>
      </div>
    );
  }

  return children;
};
