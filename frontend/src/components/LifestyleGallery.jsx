import React from 'react';
import { Home, ShoppingBag, Truck, Briefcase, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './ui/Badge';
import { TiltCard } from './ui/TiltCard';
import { useReveal } from '../utils/useReveal';

const USE_CASES = [
  {
    id: 'rest',
    title: 'Overnight at Home',
    desc: 'Plug in at your apartment or home bay overnight and wake up to a 100% charged EV at low off-peak rates.',
    icon: Home,
    color: 'var(--info-text)',
    bg: 'var(--info-bg)',
    speed: '7.4 – 22 kW AC',
    perk: 'Lowest Night Rate',
  },
  {
    id: 'shop',
    title: 'While You Shop',
    desc: 'Top up at malls, cafes, and city centers in under 30 minutes while running errands.',
    icon: ShoppingBag,
    color: 'var(--warning-text)',
    bg: 'var(--warning-bg)',
    speed: '50 kW Fast DC',
    perk: '+150 km in 25 mins',
  },
  {
    id: 'road',
    title: 'On the Highway',
    desc: 'High-speed expressway plazas spaced cleanly along major intercity corridors for stress-free road trips.',
    icon: Truck,
    color: 'var(--success-text)',
    bg: 'var(--success-bg)',
    speed: '150 – 250 kW DC',
    perk: 'Zero Range Worry',
  },
  {
    id: 'work',
    title: 'At the Office',
    desc: 'Workplace parking chargers with easy monthly billing and automatic slot scheduling.',
    icon: Briefcase,
    color: 'var(--secondary-deep)',
    bg: 'var(--secondary-soft)',
    speed: '22 kW Dual AC',
    perk: 'Easy Expense Bills',
  },
];

export const LifestyleGallery = () => {
  const [ref, visible] = useReveal();

  return (
    <div ref={ref} className={`reveal ${visible ? 'is-visible' : ''}`}>
      <div className="cf-studio-header-banner" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
        <div style={{ maxWidth: '620px' }}>
          <Badge variant="amber" style={{ marginBottom: '10px' }}>
            <Zap size={12} />
            <span>Fits Your Routine</span>
          </Badge>
          <h2 style={{ marginBottom: '8px' }}>Charging That Works Around Your Day</h2>
          <p>
            Skip petrol pumps forever. Charge at home overnight, at the mall while shopping, or at fast highway stops.
          </p>
        </div>

        <Link to="/stations" className="btn btn-warning btn-lg">
          <Zap size={17} />
          <span>Explore Locations</span>
        </Link>
      </div>

      <div className="perspective-stage stagger-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px' }}>
        {USE_CASES.map((card) => {
          const Icon = card.icon;
          return (
            <TiltCard key={card.id} maxTilt={5} style={{ padding: '24px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
              <div>
                <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: card.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '14px' }}>
                  <Icon size={20} color={card.color} />
                </div>

                <h4 style={{ fontSize: '1.12rem', marginBottom: '8px' }}>{card.title}</h4>
                <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '18px' }}>{card.desc}</p>
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '0.8rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-muted)' }}>
                  <span>Charger Speed</span>
                  <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{card.speed}</span>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--success-text)', fontWeight: 700 }}>
                  <span>Highlight</span>
                  <span>{card.perk}</span>
                </div>
              </div>
            </TiltCard>
          );
        })}
      </div>
    </div>
  );
};
