import React, { useState } from 'react';
import { Zap, Activity, Gauge, TrendingUp, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './ui/Badge';
import { TiltCard } from './ui/TiltCard';
import { useReveal } from '../utils/useReveal';

const CHARGER_FEATURES = [
  {
    id: 1,
    title: 'Fast & Reliable Chargers',
    subtitle: 'DC Superchargers & AC Wallboxes',
    desc: 'Built for city plazas, residential apartments, and highway stops with speeds up to 250 kW.',
    badge: 'CHARGERS',
    badgeVariant: 'green',
    icon: Zap,
    color: 'var(--primary)',
    route: '/stations',
    stat: '22 kW – 250 kW Output',
  },
  {
    id: 2,
    title: 'Live Charge Tracking',
    subtitle: 'Real-Time Battery Level & Speed',
    desc: 'Watch your battery percentage, delivered kWh, and estimated completion time live from your phone.',
    badge: 'LIVE TRACKING',
    badgeVariant: 'cyan',
    icon: Activity,
    color: 'var(--info)',
    route: '/cockpit',
    stat: 'Live Battery Updates',
  },
  {
    id: 3,
    title: 'Smart Power Sharing',
    subtitle: 'Safe Load Control Across Bays',
    desc: 'Automatically balances power across active bays so stations stay fast without overloading local lines.',
    badge: 'SMART POWER',
    badgeVariant: 'purple',
    icon: Gauge,
    color: 'var(--secondary)',
    route: '/admin/grid',
    stat: '24/7 Safe Monitoring',
  },
  {
    id: 4,
    title: 'Clear Digital Billing',
    subtitle: 'Instant Receipts & Transparent Rates',
    desc: 'See exact energy cost before you start and pay cleanly after your session with Card, UPI, or Wallet.',
    badge: 'PAYMENTS',
    badgeVariant: 'amber',
    icon: TrendingUp,
    color: 'var(--warning)',
    route: '/billing',
    stat: 'GST Receipts Included',
  },
];

export const HardwareSlider = () => {
  const [activeItem, setActiveItem] = useState(0);
  const [ref, visible] = useReveal();

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''}`}>
      <div style={{ textAlign: 'center', marginBottom: '28px' }}>
        <Badge variant="cyan" style={{ marginBottom: '10px' }}>Built for Everyday Drivers</Badge>
        <h2 style={{ marginBottom: '8px' }}>
          Everything You Need to <span className="text-gradient-primary">Charge With Confidence</span>
        </h2>
        <p style={{ maxWidth: '640px', margin: '0 auto' }}>
          From neighborhood AC chargers to 250 kW expressway stations, every step is designed to be simple and predictable.
        </p>
      </div>

      <div className="perspective-stage stagger-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '20px' }}>
        {CHARGER_FEATURES.map((item, idx) => {
          const Icon = item.icon;
          const isSelected = activeItem === idx;
          return (
            <TiltCard
              key={item.id}
              maxTilt={5}
              onClick={() => setActiveItem(idx)}
              style={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                minHeight: '290px',
                cursor: 'pointer',
                borderColor: isSelected ? item.color : undefined,
              }}
            >
              <div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <div className="surface-inset" style={{ width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <Icon size={21} color={item.color} />
                  </div>
                  <Badge variant={item.badgeVariant}>{item.badge}</Badge>
                </div>

                <h3 style={{ fontSize: '1.16rem', marginBottom: '6px' }}>{item.title}</h3>
                <div style={{ fontSize: '0.84rem', fontWeight: 700, color: item.color, marginBottom: '10px' }}>
                  {item.subtitle}
                </div>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>
                  {item.desc}
                </p>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
                <span className="tabular-nums" style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  {item.stat}
                </span>
                <Link to={item.route} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', color: item.color, fontWeight: 700, fontSize: '0.86rem' }}>
                  <span>View</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </div>
  );
};
