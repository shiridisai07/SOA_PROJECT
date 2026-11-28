import React, { useState } from 'react';
import { Zap, Activity, Navigation, CheckCircle2, MapPin, ArrowRight, CalendarClock, LifeBuoy, MessageSquareHeart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './ui/Badge';
import { TiltCard } from './ui/TiltCard';

const SHOWCASE_VIEWS = [
  {
    key: 'hubs',
    label: 'Fast Stations',
    image: '/images/hero-hub-3d.jpg',
    topBadge: '150 kW Fast DC Ready',
    cardTitle: 'Indiranagar Fast Plaza',
    cardSub: '100ft Road, Bengaluru • 3 of 4 Bays Free',
    metricLabel: 'Charging Rate',
    metricVal: '₹12.50 / kWh',
    ctaTo: '/stations',
  },
  {
    key: 'live',
    label: 'Live Battery',
    image: '/images/cockpit-core-3d.jpg',
    topBadge: 'Live Tracking Active',
    cardTitle: 'Tata Nexon EV Max',
    cardSub: 'Battery Level: 82% • 14 mins left',
    metricLabel: 'Current Speed',
    metricVal: '124.5 kW',
    ctaTo: '/cockpit',
  },
  {
    key: 'routes',
    label: 'Highway Trips',
    image: '/images/grid-mesh-3d.jpg',
    topBadge: '40+ Highway Corridors',
    cardTitle: 'Vellore Highway Stop',
    cardSub: 'NH 48 Expressway • 6 Bays Available',
    metricLabel: 'Quick Stop',
    metricVal: '~20 mins',
    ctaTo: '/stations',
  },
];

export const HeroCarousel = () => {
  const [activeIdx, setActiveIdx] = useState(0);
  const view = SHOWCASE_VIEWS[activeIdx];

  return (
    <section className="cf-hero-section" aria-label="ChargeFlow Introduction">
      {/* Left Editorial Column */}
      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '18px' }}>
          <Badge variant="green" pulse>
            <Zap size={12} />
            <span>Now Live Across 2,200+ Cities</span>
          </Badge>
          <Badge variant="amber">Zero Waiting Queues</Badge>
        </div>

        <h1 className="cf-hero-title">
          Charge Your EV{' '}
          <span className="text-gradient-primary">Faster, Smarter, Anywhere.</span>
        </h1>

        <p className="cf-hero-sub">
          Find nearby fast chargers, reserve your bay before you arrive, watch your battery level live, and pay cleanly in seconds with UPI or card.
        </p>

        <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
          <Link to="/reservations" className="btn btn-primary btn-lg">
            <CalendarClock size={17} />
            <span>Reserve a Bay</span>
          </Link>

          <Link to="/feedback" className="btn btn-outline btn-lg">
            <MessageSquareHeart size={17} />
            <span>Driver Feedback</span>
          </Link>

          <Link to="/support" className="btn btn-ghost">
            <LifeBuoy size={15} />
            <span>24/7 Support</span>
          </Link>
        </div>

        <div className="cf-hero-trust">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={15} color="var(--success)" />
            Instant Bay Reservation
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={15} color="var(--success)" />
            Up to 250 kW Fast DC
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <CheckCircle2 size={15} color="var(--success)" />
            Transparent ₹/kWh Rates
          </span>
        </div>
      </div>

      {/* Right 3D Visual Showcase */}
      <div className="cf-hero-visual-stage">
        <div style={{ display: 'flex', gap: '6px', marginBottom: '12px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
          {SHOWCASE_VIEWS.map((item, idx) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`filter-pill-btn ${activeIdx === idx ? 'active' : ''}`}
              style={{
                border: activeIdx === idx ? 'none' : '1px solid var(--border)',
                background: activeIdx === idx ? 'var(--primary)' : 'var(--card-solid)',
              }}
            >
              {item.label}
            </button>
          ))}
        </div>

        <TiltCard maxTilt={5} className="cf-hero-frame" style={{ padding: 0 }}>
          <img src={view.image} alt={view.cardTitle} />
          <div className="cf-hero-top-pill">{view.topBadge}</div>
        </TiltCard>

        <div className="cf-hero-float-card float-3d">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--primary)' }}>
              Featured Live View
            </span>
            <span className="live-dot" />
          </div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.05rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {view.cardTitle}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '2px', marginBottom: '10px' }}>
            {view.cardSub}
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '10px', borderTop: '1px solid var(--border)' }}>
            <div>
              <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 600 }}>{view.metricLabel}</div>
              <div className="tabular-nums" style={{ fontSize: '0.98rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                {view.metricVal}
              </div>
            </div>
            <Link to={view.ctaTo} className="btn btn-primary btn-sm">
              <span>Open</span>
              <ArrowRight size={13} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
