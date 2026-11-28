import React, { useState } from 'react';
import { LogIn, UserPlus, Shield, User, Sparkles, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

export const AuthModal = ({ isOpen, onClose }) => {
  const { login, register } = useAuth();
  const toast = useToast();

  const [mode, setMode] = useState('login');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [formError, setFormError] = useState('');

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '+91-98765-01990',
    role: 'ROLE_CUSTOMER',
  });

  if (!isOpen) return null;

  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const passwordValid = formData.password.length >= 6;
  const nameValid = formData.name.trim().length >= 2;

  const handleChange = (e) => {
    setFormError('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    if (!emailValid) {
      setFormError('Please enter a valid email address.');
      return;
    }
    if (!passwordValid) {
      setFormError('Password must be at least 6 characters.');
      return;
    }
    if (mode === 'register' && !nameValid) {
      setFormError('Please enter your full name.');
      return;
    }

    setLoading(true);
    try {
      if (mode === 'login') {
        const res = await login(formData.email, formData.password);
        toast.success(`Welcome back, ${res.user.name}!`, 'Authentication Success');
      } else {
        const res = await register(formData);
        toast.success(`Account created for ${res.user.name}!`, 'Registration Complete');
      }
      onClose();
    } catch (err) {
      const msg = err.message || 'Authentication error occurred';
      setFormError(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (type) => {
    setFormError('');
    if (type === 'driver') {
      setFormData({
        name: 'Rohan Mehta',
        email: 'alex.driver@voltgrid.com',
        password: 'password123',
        phone: '+91-98765-01990',
        role: 'ROLE_CUSTOMER',
      });
      setMode('login');
    } else {
      setFormData({
        name: 'Ananya Sharma',
        email: 'sarah.admin@voltgrid.com',
        password: 'adminpassword123',
        phone: '+91-98765-01880',
        role: 'ROLE_ADMIN',
      });
      setMode('login');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="sm"
      title={mode === 'login' ? 'Sign In to ChargeFlow' : 'Join ChargeFlow'}
      subtitle={
        mode === 'login'
          ? 'Access live charging sessions and transparent pricing'
          : 'Create your driver or station manager account'
      }
    >
      <div className="filter-pills" style={{ width: '100%', display: 'grid', gridTemplateColumns: '1fr 1fr', marginBottom: '18px' }}>
        <button
          type="button"
          onClick={() => {
            setMode('login');
            setFormError('');
          }}
          className={`filter-pill-btn ${mode === 'login' ? 'active' : ''}`}
        >
          Sign In
        </button>
        <button
          type="button"
          onClick={() => {
            setMode('register');
            setFormError('');
          }}
          className={`filter-pill-btn ${mode === 'register' ? 'active' : ''}`}
        >
          Create Account
        </button>
      </div>

      <div className="surface-inset" style={{ padding: '14px', marginBottom: '18px' }}>
        <div
          style={{
            fontSize: '0.72rem',
            color: 'var(--text-muted)',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.06em',
            marginBottom: '10px',
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
          }}
        >
          <Sparkles size={13} color="var(--primary)" />
          <span>Instant Demo Profiles</span>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
          <Button variant="outline" size="sm" onClick={() => handleQuickFill('driver')}>
            <User size={14} color="var(--primary)" />
            <span>EV Driver</span>
          </Button>
          <Button variant="outline" size="sm" onClick={() => handleQuickFill('admin')}>
            <Shield size={14} color="var(--secondary-bright)" />
            <span>Grid Admin</span>
          </Button>
        </div>
      </div>

      {formError && (
        <div
          role="alert"
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '10px 12px',
            borderRadius: 'var(--radius-sm)',
            background: 'var(--danger-bg)',
            border: '1px solid var(--danger-border)',
            color: 'var(--danger-text)',
            fontSize: '0.82rem',
            marginBottom: '14px',
          }}
        >
          <AlertCircle size={15} style={{ flexShrink: 0 }} />
          <span>{formError}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {mode === 'register' && (
          <div>
            <div className="floating-field">
              <input
                id="modal-auth-name"
                type="text"
                name="name"
                className={`floating-field-input ${touched.name && !nameValid ? 'is-error' : ''}`}
                value={formData.name}
                onChange={handleChange}
                onBlur={() => setTouched((p) => ({ ...p, name: true }))}
                placeholder=" "
                required
              />
              <label htmlFor="modal-auth-name" className="floating-field-label">Full Name</label>
            </div>
            {touched.name && !nameValid && (
              <div className="field-helper error">Please enter at least 2 characters.</div>
            )}
          </div>
        )}

        <div>
          <div className="floating-field">
            <input
              id="modal-auth-email"
              type="email"
              name="email"
              className={`floating-field-input ${touched.email && !emailValid ? 'is-error' : ''}`}
              value={formData.email}
              onChange={handleChange}
              onBlur={() => setTouched((p) => ({ ...p, email: true }))}
              placeholder=" "
              required
            />
            <label htmlFor="modal-auth-email" className="floating-field-label">Email Address</label>
          </div>
          {touched.email && !emailValid && (
            <div className="field-helper error">Enter a valid email address.</div>
          )}
        </div>

        <div>
          <div className="floating-field">
            <input
              id="modal-auth-password"
              type={showPassword ? 'text' : 'password'}
              name="password"
              className={`floating-field-input has-icon-right ${touched.password && !passwordValid ? 'is-error' : ''}`}
              value={formData.password}
              onChange={handleChange}
              onBlur={() => setTouched((p) => ({ ...p, password: true }))}
              placeholder=" "
              required
            />
            <label htmlFor="modal-auth-password" className="floating-field-label">Password</label>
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
            <div className="field-helper error">Minimum 6 characters required.</div>
          )}
        </div>

        {mode === 'register' && (
          <>
            <div className="floating-field">
              <input
                id="modal-auth-phone"
                type="tel"
                name="phone"
                className="floating-field-input"
                value={formData.phone}
                onChange={handleChange}
                placeholder=" "
              />
              <label htmlFor="modal-auth-phone" className="floating-field-label">Phone Number</label>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="modal-auth-role" className="form-label">Account Role</label>
              <select
                id="modal-auth-role"
                name="role"
                className="form-select"
                value={formData.role}
                onChange={handleChange}
              >
                <option value="ROLE_CUSTOMER">EV Driver</option>
                <option value="ROLE_ADMIN">Station Manager</option>
              </select>
            </div>
          </>
        )}

        <Button
          type="submit"
          variant="primary"
          size="lg"
          loading={loading}
          style={{ width: '100%', marginTop: '4px' }}
        >
          {mode === 'login' ? <LogIn size={17} /> : <UserPlus size={17} />}
          <span>{loading ? 'Authenticating...' : mode === 'login' ? 'Sign In' : 'Create Account'}</span>
        </Button>
      </form>
    </Modal>
  );
};
