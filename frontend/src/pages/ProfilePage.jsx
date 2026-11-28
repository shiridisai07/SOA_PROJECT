import React, { useState } from 'react';
import { User, Mail, Phone, Car, Shield, Award, Save } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { TiltCard } from '../components/ui/TiltCard';
import { CleanEnergyCertificateModal } from '../components/CleanEnergyCertificateModal';

export const ProfilePage = () => {
  const { user, isAdmin, setUser } = useAuth();
  const toast = useToast();
  const [showCert, setShowCert] = useState(false);

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [vehicle, setVehicle] = useState(user?.vehicle || 'Tata Nexon EV Max');

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Name cannot be empty.');
      return;
    }
    setUser((prev) => ({ ...prev, name: name.trim(), phone, vehicle }));
    toast.success('Profile preferences updated.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="page-header">
        <div>
          <Badge variant={isAdmin ? 'purple' : 'green'} style={{ marginBottom: '10px' }}>
            <User size={12} />
            <span>Account Identity</span>
          </Badge>
          <h1>Account Profile</h1>
          <p className="page-header-subtitle">
            Manage your personal details, linked electric vehicle, and clean energy certificate.
          </p>
        </div>

        <Button variant="gradient" onClick={() => setShowCert(true)}>
          <Award size={16} />
          <span>View Clean Energy Certificate</span>
        </Button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '24px' }}>
        <TiltCard style={{ padding: '28px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '22px' }}>
            <div
              style={{
                width: '64px',
                height: '64px',
                borderRadius: '18px',
                background: isAdmin
                  ? 'linear-gradient(135deg, var(--secondary-bright), var(--secondary))'
                  : 'linear-gradient(135deg, var(--primary-bright), var(--primary))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '1.6rem',
                fontWeight: 800,
                color: isAdmin ? '#ffffff' : '#041917',
                boxShadow: isAdmin ? 'var(--glow-secondary)' : 'var(--glow-primary)',
              }}
            >
              {user?.name ? user.name.charAt(0).toUpperCase() : 'V'}
            </div>
            <div>
              <h2 style={{ fontSize: '1.35rem' }}>{user?.name || 'Driver'}</h2>
              <div style={{ marginTop: '6px' }}>
                <Badge variant={isAdmin ? 'purple' : 'green'}>
                  <Shield size={11} />
                  <span>{isAdmin ? 'Station Manager' : 'EV Driver'}</span>
                </Badge>
              </div>
            </div>
          </div>

          <div className="surface-inset" style={{ padding: '16px', display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.88rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Mail size={16} color="var(--text-muted)" />
              <span style={{ color: 'var(--text-secondary)' }}>{user?.email}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Phone size={16} color="var(--text-muted)" />
              <span className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>{phone || '+91-98765-01990'}</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <Car size={16} color="var(--text-muted)" />
              <span style={{ color: 'var(--text-secondary)' }}>{vehicle}</span>
            </div>
          </div>
        </TiltCard>

        <div className="card-static" style={{ padding: '28px' }}>
          <h3 style={{ marginBottom: '16px' }}>Update Profile Details</h3>
          <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div className="floating-field">
              <input
                id="profile-name"
                type="text"
                className="floating-field-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder=" "
                required
              />
              <label htmlFor="profile-name" className="floating-field-label">Full Name</label>
            </div>

            <div className="floating-field">
              <input
                id="profile-phone"
                type="tel"
                className="floating-field-input"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder=" "
              />
              <label htmlFor="profile-phone" className="floating-field-label">Phone Number</label>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="profile-vehicle" className="form-label">Primary EV Vehicle</label>
              <select
                id="profile-vehicle"
                className="form-select"
                value={vehicle}
                onChange={(e) => setVehicle(e.target.value)}
              >
                <option value="Tata Nexon EV Max">Tata Nexon EV Max (CCS2 / 50kW)</option>
                <option value="MG ZS EV">MG ZS EV (CCS2 / 50kW)</option>
                <option value="Hyundai Ioniq 5">Hyundai Ioniq 5 (800V Ultra Fast)</option>
                <option value="Tesla Model 3">Tesla Model 3 (CCS2 / 150kW)</option>
                <option value="Audi e-tron GT">Audi e-tron GT (High Power)</option>
                <option value="Grid Control Station Hub">ChargeFlow Fleet Operations EV</option>
              </select>
            </div>

            <Button type="submit" variant="primary" style={{ alignSelf: 'flex-start', marginTop: '4px' }}>
              <Save size={15} />
              <span>Save Changes</span>
            </Button>
          </form>
        </div>
      </div>

      {showCert && <CleanEnergyCertificateModal onClose={() => setShowCert(false)} />}
    </div>
  );
};
