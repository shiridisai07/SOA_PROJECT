import React, { useState } from 'react';
import { Zap, ArrowRight, Globe, Share2, Mail, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { useToast } from '../context/ToastContext';

export const Footer = () => {
  const toast = useToast();
  const [email, setEmail] = useState('');

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email.trim() || !email.includes('@')) {
      toast.error('Please enter a valid email address.');
      return;
    }
    toast.success(`Subscribed ${email} to ChargeFlow India station alerts!`, 'Subscribed');
    setEmail('');
  };

  return (
    <footer className="vg-footer">
      <div className="vg-container">
        <div className="vg-footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
              <div className="vg-brand-mark">
                <Zap size={19} color="#ffffff" fill="#ffffff" />
              </div>
              <div className="vg-brand-wordmark">
                <span style={{ color: 'var(--text-primary)' }}>Charge</span>
                <span style={{ color: 'var(--primary)' }}>Flow</span>
              </div>
            </div>
            <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)', marginBottom: '16px', maxWidth: '340px' }}>
              Simple, fast, and reliable EV charging across India — book a slot in seconds, track your charge live, and pay effortlessly.
            </p>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
              <Badge variant="green">100% Clean Power</Badge>
              <Badge variant="cyan">24/7 Support</Badge>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <a href="/#trip-planner" className="btn-icon" aria-label="Trip Estimator">
                <Globe size={15} />
              </a>
              <a href="/#calculator" className="btn-icon" aria-label="Cost Calculator">
                <Share2 size={15} />
              </a>
              <a href="mailto:support@chargeflow.in" className="btn-icon" aria-label="Email Support">
                <Mail size={15} />
              </a>
            </div>
          </div>

          <div>
            <h4 className="vg-footer-heading">For Drivers</h4>
            <ul className="vg-footer-links">
              <li><Link to="/stations">Find a Charger</Link></li>
              <li><Link to="/reservations">Bay Reservations</Link></li>
              <li><Link to="/cockpit">Live Charge Tracker</Link></li>
              <li><Link to="/sessions">My Bookings</Link></li>
              <li><Link to="/billing">Bills & Receipts</Link></li>
              <li><Link to="/feedback">Station Feedback</Link></li>
              <li><Link to="/support">Customer Support</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="vg-footer-heading">Management</h4>
            <ul className="vg-footer-links">
              <li><Link to="/admin/grid">Power Overview</Link></li>
              <li><Link to="/admin/stations">Manage Stations</Link></li>
              <li><Link to="/admin/users">Customers & Staff</Link></li>
              <li><Link to="/profile">My Profile</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="vg-footer-heading">New Station Alerts</h4>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '12px' }}>
              Get updates when new fast chargers open on your regular city or highway routes.
            </p>
            <form onSubmit={handleSubscribe} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <input
                type="email"
                className="form-input"
                placeholder="you@example.com"
                aria-label="Newsletter email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ padding: '10px 12px', fontSize: '0.84rem' }}
              />
              <Button type="submit" variant="primary" size="sm" style={{ width: '100%', padding: '10px 14px' }}>
                <span>Subscribe</span>
                <ArrowRight size={14} />
              </Button>
            </form>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginTop: '12px', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
              <ShieldCheck size={13} color="var(--primary)" />
              <span>Safe & Verified EV Charging</span>
            </div>
          </div>
        </div>

        <div className="vg-footer-bottom">
          <div>© {new Date().getFullYear()} ChargeFlow Mobility India. All rights reserved.</div>
          <div style={{ display: 'flex', gap: '18px', flexWrap: 'wrap' }}>
            <Link to="/stations">Stations</Link>
            <Link to="/billing">Pricing</Link>
            <Link to="/settings">Preferences</Link>
          </div>
        </div>
      </div>
    </footer>
  );
};
