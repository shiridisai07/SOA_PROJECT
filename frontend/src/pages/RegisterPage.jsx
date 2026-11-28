import React, { useState } from 'react';
import {
  UserPlus,
  User,
  Shield,
  Zap,
  Sparkles,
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

const getPasswordStrength = (pw) => {
  if (!pw) return { score: 0, label: 'Enter password', color: 'var(--track-bg)' };
  let score = 0;
  if (pw.length >= 6) score += 1;
  if (pw.length >= 10) score += 1;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score += 1;
  if (/[^A-Za-z0-9]/.test(pw)) score += 1;
  if (score <= 1) return { score: 1, label: 'Weak', color: 'var(--danger)' };
  if (score === 2) return { score: 2, label: 'Fair', color: 'var(--warning)' };
  if (score === 3) return { score: 3, label: 'Strong', color: 'var(--primary-bright)' };
  return { score: 4, label: 'Very Strong', color: 'var(--success)' };
};

export const RegisterPage = () => {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    role: 'ROLE_CUSTOMER',
    vehicle: 'Tata Nexon EV Max',
  });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({});
  const [errorMsg, setErrorMsg] = useState('');

  const nameValid = formData.name.trim().length >= 2;
  const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email);
  const passwordValid = formData.password.length >= 6;
  const strength = getPasswordStrength(formData.password);

  const handleChange = (e) => {
    setErrorMsg('');
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, email: true, password: true });
    setErrorMsg('');

    if (!nameValid || !emailValid) {
      setErrorMsg('Please complete your full name and a valid email address.');
      return;
    }
    if (!passwordValid) {
      setErrorMsg('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await register(formData);
      toast.success(
        `Welcome to ChargeFlow, ${res.user.name}!`,
        res.user.role === 'ROLE_ADMIN' ? 'Manager Account Ready' : 'Driver Account Created'
      );
      if (res.user.role === 'ROLE_ADMIN') {
        navigate('/admin/grid');
      } else {
        navigate('/stations');
      }
    } catch (err) {
      const msg = err.message || 'Registration error';
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = (roleType) => {
    setErrorMsg('');
    setTouched({ name: true, email: true, password: true });
    if (roleType === 'ROLE_ADMIN') {
      setFormData({
        name: 'Ananya Sharma',
        email: 'sarah.admin@voltgrid.com',
        password: 'adminpassword123',
        phone: '+91-98765-01880',
        role: 'ROLE_ADMIN',
        vehicle: 'ChargeFlow Operations EV',
      });
    } else {
      setFormData({
        name: 'Rohan Mehta',
        email: 'alex.driver@voltgrid.com',
        password: 'password123',
        phone: '+91-98765-01990',
        role: 'ROLE_CUSTOMER',
        vehicle: 'Tata Nexon EV Max',
      });
    }
  };

  return (
    <div className="auth-wrapper">
      <div className="auth-register-grid">
        <div className="auth-banner-side">
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'linear-gradient(160deg, rgba(9,11,26,0.8) 0%, rgba(16,22,48,0.52) 50%, rgba(7,10,21,0.92) 100%), url(/images/auth-ev-3d.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              pointerEvents: 'none',
            }}
          />

          <div
            className="orbit-reverse"
            aria-hidden="true"
            style={{
              position: 'absolute',
              bottom: '-80px',
              left: '-80px',
              width: '240px',
              height: '240px',
              borderRadius: '50%',
              border: '1px dashed rgba(129, 140, 248, 0.32)',
              pointerEvents: 'none',
            }}
          />

          <div style={{ position: 'relative', zIndex: 2 }}>
            <Badge variant="purple" style={{ marginBottom: '18px' }}>
              <Zap size={12} />
              <span>Join Clean Mobility</span>
            </Badge>

            <h2 style={{ fontSize: '1.9rem', color: '#ffffff', marginBottom: '10px' }}>
              Charge Smarter. Drive Further.
            </h2>
            <p style={{ color: '#e2e8f0', fontSize: '0.9rem' }}>
              Create your ChargeFlow driver or station manager account in seconds for instant booking and live charging updates.
            </p>
          </div>

          <div
            className="float-3d"
            style={{
              position: 'relative',
              zIndex: 2,
              background: 'rgba(10, 15, 30, 0.72)',
              backdropFilter: 'blur(16px)',
              border: '1px solid rgba(129, 140, 248, 0.32)',
              borderRadius: 'var(--radius-lg)',
              padding: '18px',
              margin: '24px 0',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px',
            }}
          >
            {[
              'Reserve fast charging bays ahead of time',
              'Live battery percentage and charging speed updates',
              'Free cancellations & clean digital GST receipts',
            ].map((text, i) => (
              <div key={i} style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '0.86rem', color: i === 1 ? '#60a5fa' : '#f1f5f9' }}>
                <CheckCircle2 size={15} color="#60a5fa" style={{ flexShrink: 0 }} />
                <span>{text}</span>
              </div>
            ))}
          </div>

          <div style={{ position: 'relative', zIndex: 2, fontSize: '0.76rem', color: '#cbd5e1' }}>
            ChargeFlow India • Safe & Verified EV Charging
          </div>
        </div>

        <div className="auth-form-side">
          <div style={{ marginBottom: '20px' }}>
            <h1 style={{ fontSize: '1.7rem', marginBottom: '4px' }}>Create Your Account</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.88rem' }}>
              Join India's intelligent electric vehicle charging network
            </p>
          </div>

          <div className="surface-inset" style={{ padding: '12px 14px', marginBottom: '18px' }}>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '5px', letterSpacing: '0.06em' }}>
              <Sparkles size={11} color="var(--primary-bright)" />
              <span>1-Click Demo Autofill</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
              <Button variant="outline" size="sm" onClick={() => handleQuickFill('ROLE_CUSTOMER')}>
                <User size={13} color="var(--primary-bright)" />
                <span>Fill Driver Profile</span>
              </Button>
              <Button variant="outline" size="sm" onClick={() => handleQuickFill('ROLE_ADMIN')}>
                <Shield size={13} color="var(--secondary-bright)" />
                <span>Fill Admin Profile</span>
              </Button>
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
                marginBottom: '14px',
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <span className="form-label">Account Role *</span>
              <div role="radiogroup" aria-label="Account role" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <button
                  type="button"
                  role="radio"
                  aria-checked={formData.role === 'ROLE_CUSTOMER'}
                  onClick={() => setFormData((p) => ({ ...p, role: 'ROLE_CUSTOMER' }))}
                  className={`auth-role-card ${formData.role === 'ROLE_CUSTOMER' ? 'active-volt' : ''}`}
                >
                  <User size={18} color={formData.role === 'ROLE_CUSTOMER' ? 'var(--primary-bright)' : 'var(--text-muted)'} style={{ margin: '0 auto 4px' }} />
                  <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>EV Driver</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Reserve & Charge EV</div>
                </button>

                <button
                  type="button"
                  role="radio"
                  aria-checked={formData.role === 'ROLE_ADMIN'}
                  onClick={() => setFormData((p) => ({ ...p, role: 'ROLE_ADMIN' }))}
                  className={`auth-role-card ${formData.role === 'ROLE_ADMIN' ? 'active-purple' : ''}`}
                >
                  <Shield size={18} color={formData.role === 'ROLE_ADMIN' ? 'var(--secondary)' : 'var(--text-muted)'} style={{ margin: '0 auto 4px' }} />
                  <div style={{ fontWeight: 700, fontSize: '0.84rem' }}>Station Manager</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Manage Stations & Power</div>
                </button>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
              <div>
                <div className="floating-field">
                  <input
                    id="reg-name"
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    onBlur={() => setTouched((p) => ({ ...p, name: true }))}
                    placeholder=" "
                    required
                    className={`floating-field-input ${touched.name && !nameValid ? 'is-error' : ''}`}
                  />
                  <label htmlFor="reg-name" className="floating-field-label">Full Name *</label>
                </div>
                {touched.name && !nameValid && <div className="field-helper error">Enter your full name.</div>}
              </div>

              <div>
                <div className="floating-field">
                  <input
                    id="reg-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={() => setTouched((p) => ({ ...p, email: true }))}
                    placeholder=" "
                    required
                    className={`floating-field-input ${touched.email && !emailValid ? 'is-error' : ''}`}
                  />
                  <label htmlFor="reg-email" className="floating-field-label">Email Address *</label>
                </div>
                {touched.email && !emailValid && <div className="field-helper error">Valid email required.</div>}
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '12px' }}>
              <div>
                <div className="floating-field">
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={() => setTouched((p) => ({ ...p, password: true }))}
                    placeholder=" "
                    required
                    className={`floating-field-input has-icon-right ${touched.password && !passwordValid ? 'is-error' : ''}`}
                  />
                  <label htmlFor="reg-password" className="floating-field-label">Password (6+ chars) *</label>
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="floating-field-action"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>

                {/* Password Strength Meter */}
                {formData.password && (
                  <div style={{ marginTop: '6px' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '4px', marginBottom: '4px' }}>
                      {[1, 2, 3, 4].map((lvl) => (
                        <div
                          key={lvl}
                          style={{
                            height: '4px',
                            borderRadius: '9999px',
                            background: strength.score >= lvl ? strength.color : 'var(--track-bg)',
                            transition: 'background-color 0.2s',
                          }}
                        />
                      ))}
                    </div>
                    <div style={{ fontSize: '0.72rem', color: strength.color, fontWeight: 600 }}>
                      Strength: {strength.label}
                    </div>
                  </div>
                )}

                {touched.password && !passwordValid && (
                  <div className="field-helper error">Minimum 6 characters required.</div>
                )}
              </div>

              <div className="floating-field">
                <input
                  id="reg-phone"
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  placeholder=" "
                  className="floating-field-input"
                />
                <label htmlFor="reg-phone" className="floating-field-label">Phone (+91)</label>
              </div>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="reg-vehicle" className="form-label">Primary EV Vehicle Model</label>
              <select
                id="reg-vehicle"
                name="vehicle"
                value={formData.vehicle}
                onChange={handleChange}
                className="form-select"
              >
                <option value="Tata Nexon EV Max">Tata Nexon EV Max (CCS2 / 50kW)</option>
                <option value="MG ZS EV">MG ZS EV (CCS2 / 50kW)</option>
                <option value="Hyundai Ioniq 5">Hyundai Ioniq 5 (800V Ultra Fast)</option>
                <option value="Tesla Model 3">Tesla Model 3 (CCS2 / 150kW)</option>
                <option value="Audi e-tron GT">Audi e-tron GT (High Power)</option>
                <option value="Grid Fleet Vehicle">ChargeFlow Operations EV</option>
              </select>
            </div>

            <Button
              type="submit"
              variant={formData.role === 'ROLE_ADMIN' ? 'gradient' : 'primary'}
              size="lg"
              loading={loading}
              style={{ width: '100%', marginTop: '4px' }}
            >
              <UserPlus size={17} />
              <span>{loading ? 'Creating Account...' : 'Create Account & Continue'}</span>
            </Button>
          </form>

          <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '0.87rem', color: 'var(--text-muted)' }}>
            Already have an account?{' '}
            <Link to="/login" style={{ color: 'var(--primary-bright)', fontWeight: 700 }}>
              Sign In Here →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
