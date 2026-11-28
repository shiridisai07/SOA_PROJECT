import React, { useState } from 'react';
import {
  LogIn,
  User,
  Shield,
  Sparkles,
  Zap,
  CheckCircle2,
  Eye,
  EyeOff,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Link, useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const LoginPage = () => {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [errorMsg, setErrorMsg] = useState('');

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const passwordValid = password.length >= 6;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setErrorMsg('');

    if (!emailValid) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }
    if (!password) {
      setErrorMsg('Please enter your password.');
      return;
    }

    setLoading(true);
    try {
      const res = await login(email, password);
      toast.success(
        `Welcome back, ${res.user.name}!`,
        res.user.role === 'ROLE_ADMIN' ? 'Grid Operator Access' : 'EV Driver Cloud'
      );
      if (res.user.role === 'ROLE_ADMIN') {
        navigate('/admin/grid');
      } else {
        navigate('/stations');
      }
    } catch (err) {
      const msg = err.message || 'Authentication error occurred';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickDemo = (userProfile) => {
    setErrorMsg('');
    setEmail(userProfile.email);
    setPassword(userProfile.password || 'password123');
    setTouched({ email: true, password: true });
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-split-grid">
        {/* Left 3D Visual Showcase */}
        <div className="auth-banner-side">
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'linear-gradient(180deg, rgba(7,10,21,0.72) 0%, rgba(7,10,21,0.45) 48%, rgba(7,10,21,0.92) 100%), url(/images/auth-ev-3d.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              pointerEvents: 'none',
            }}
          />

          {/* Animated Orbital Decorative Ring */}
          <div
            className="orbit-slow"
            aria-hidden="true"
            style={{
              position: 'absolute',
              top: '-90px',
              right: '-90px',
              width: '260px',
              height: '260px',
              borderRadius: '50%',
              border: '1px dashed rgba(45, 212, 191, 0.28)',
              pointerEvents: 'none',
            }}
          />

          <div style={{ position: 'relative', zIndex: 2 }}>
            <Badge variant="green" style={{ marginBottom: '18px' }}>
              <Zap size={12} />
              <span>ChargeFlow EV Network</span>
            </Badge>

            <h2 style={{ fontSize: '1.95rem', color: '#ffffff', marginBottom: '10px' }}>
              Fast Charging, Simplified.
            </h2>
            <p style={{ color: '#e2e8f0', fontSize: '0.92rem' }}>
              Sign in to reserve fast chargers near you, track your battery level live, and manage charging bills effortlessly.
            </p>
          </div>

          <div
            className="float-3d"
            style={{
              position: 'relative',
              zIndex: 2,
              background: 'rgba(10, 15, 30, 0.72)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(96, 165, 250, 0.35)',
              borderRadius: 'var(--radius-lg)',
              padding: '18px',
              margin: '24px 0',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {[
              { text: 'Book 150 kW+ fast charging bays in advance', accent: false },
              { text: 'Live battery level and charging speed updates', accent: false },
              { text: '100% clean power with instant digital receipts', accent: true },
            ].map((item, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.86rem', color: item.accent ? '#60a5fa' : '#f1f5f9' }}>
                <CheckCircle2 size={15} color="#60a5fa" style={{ flexShrink: 0 }} />
                <span>{item.text}</span>
              </div>
            ))}
          </div>

          <div style={{ position: 'relative', zIndex: 2, fontSize: '0.76rem', color: '#cbd5e1' }}>
            ChargeFlow India • Safe & Verified EV Charging
          </div>
        </div>

        {/* Right Sign In Form */}
        <div className="auth-form-side">
          <div style={{ marginBottom: '22px' }}>
            <h1 style={{ fontSize: '1.8rem', marginBottom: '6px' }}>Welcome Back</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.92rem' }}>
              Sign in to continue to your ChargeFlow account
            </p>
          </div>

          <div className="surface-inset" style={{ padding: '14px', marginBottom: '20px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px', letterSpacing: '0.06em' }}>
              <Sparkles size={12} color="var(--primary)" />
              <span>Quick Demo Accounts</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <button
                type="button"
                onClick={() => handleQuickDemo({ email: 'alex.driver@voltgrid.com', password: 'password123' })}
                className="auth-role-card active-volt"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left', padding: '10px 12px' }}
              >
                <User size={15} color="var(--primary)" />
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)' }}>Rohan (Driver)</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>EV Driver Account</div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => handleQuickDemo({ email: 'sarah.admin@voltgrid.com', password: 'adminpassword123' })}
                className="auth-role-card active-purple"
                style={{ display: 'flex', alignItems: 'center', gap: '8px', textAlign: 'left', padding: '10px 12px' }}
              >
                <Shield size={15} color="var(--secondary)" />
                <div style={{ lineHeight: 1.2 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.82rem', color: 'var(--text-primary)' }}>Ananya (Manager)</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>Station Manager</div>
                </div>
              </button>
            </div>
          </div>

          {errorMsg && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '10px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'var(--danger-bg)',
                border: '1px solid var(--danger-border)',
                color: 'var(--danger-text)',
                fontSize: '0.84rem',
                marginBottom: '16px',
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            <div>
              <div className="floating-field">
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setErrorMsg('');
                    setEmail(e.target.value);
                  }}
                  onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                  placeholder=" "
                  required
                  className={`floating-field-input ${touched.email && !emailValid ? 'is-error' : ''}`}
                />
                <label htmlFor="login-email" className="floating-field-label">Email Address</label>
              </div>
              {touched.email && !emailValid && (
                <div className="field-helper error">Please enter a valid email address.</div>
              )}
            </div>

            <div>
              <div className="floating-field">
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => {
                    setErrorMsg('');
                    setPassword(e.target.value);
                  }}
                  onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                  placeholder=" "
                  required
                  className={`floating-field-input has-icon-right ${touched.password && !passwordValid ? 'is-error' : ''}`}
                />
                <label htmlFor="login-password" className="floating-field-label">Password</label>
                <button
                  type="button"
                  onClick={() => setShowPassword((s) => !s)}
                  className="floating-field-action"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
              {touched.password && !passwordValid && (
                <div className="field-helper error">Password must be at least 6 characters.</div>
              )}
            </div>

            <Button type="submit" variant="primary" size="lg" loading={loading} style={{ width: '100%', marginTop: '4px' }}>
              <LogIn size={17} />
              <span>{loading ? 'Signing In...' : 'Sign In'}</span>
            </Button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '22px', fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            New to ChargeFlow?{' '}
            <Link to="/register" style={{ color: 'var(--primary)', fontWeight: 700 }}>
              Create an account →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
