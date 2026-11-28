import React, { useState, useEffect } from 'react';
import { Mail, Phone, ShieldCheck, Zap, Car, Calendar } from 'lucide-react';
import { authApi } from '../api/authApi';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export const UserDetailModal = ({ userId, user: initialUser, onClose }) => {
  const [user, setUser] = useState(initialUser || null);

  const fetchUserDetails = async () => {
    if (!userId && !initialUser?.id) return;
    const targetId = userId || initialUser.id;
    try {
      const data = await authApi.getUserById(targetId);
      setUser(data);
    } catch (err) {
      console.warn('Using local user data', err);
    }
  };

  useEffect(() => {
    fetchUserDetails();
  }, [userId]);

  if (!user) return null;

  const isAdmin = user.role === 'ROLE_ADMIN';

  return (
    <Modal
      isOpen={Boolean(user)}
      onClose={onClose}
      size="sm"
      headerVariant="hero"
      icon={
        <div
          style={{
            width: '48px',
            height: '48px',
            borderRadius: '50%',
            background: isAdmin ? 'var(--secondary)' : 'var(--primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '1.25rem',
            fontWeight: 800,
            color: isAdmin ? '#ffffff' : '#041b10',
          }}
        >
          {user.name ? user.name.charAt(0).toUpperCase() : 'U'}
        </div>
      }
      badge={<Badge variant={isAdmin ? 'purple' : 'green'}>ID #{user.id}</Badge>}
      title={user.name}
      subtitle={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
          {isAdmin ? <ShieldCheck size={13} /> : <Zap size={13} />}
          <span>{isAdmin ? 'Grid Operations Administrator' : 'Registered EV Driver'}</span>
        </span>
      }
      footer={
        <Button variant="primary" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        <div className="surface-inset" style={{ padding: '18px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Mail size={17} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>EMAIL ADDRESS</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>{user.email}</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Phone size={17} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>PHONE NUMBER</div>
              <div className="tabular-nums" style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {user.phone || '+91-98765-01990'}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Car size={17} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>
                {isAdmin ? 'ASSIGNED GRID UNIT' : 'REGISTERED EV VEHICLE'}
              </div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {user.vehicle || (isAdmin ? 'Grid Balancer Station Unit' : 'Tata Nexon EV / Model 3')}
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <Calendar size={17} color="var(--text-muted)" />
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>ACCOUNT CREATION</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-primary)' }}>
                {user.createdAt ? new Date(user.createdAt).toLocaleString() : 'Active Member'}
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            background: 'var(--info-bg)',
            border: '1px solid var(--info-border)',
            borderRadius: 'var(--radius-md)',
            padding: '14px 18px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-primary)' }}>Account Permissions</div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-secondary)' }}>
              {isAdmin ? 'Full manager access to stations, pricing, and power controls' : 'Driver access for station bookings, live charging, and payments'}
            </div>
          </div>
          <Badge variant={isAdmin ? 'purple' : 'cyan'}>
            {user.role || (isAdmin ? 'ROLE_ADMIN' : 'ROLE_CUSTOMER')}
          </Badge>
        </div>
      </div>
    </Modal>
  );
};
