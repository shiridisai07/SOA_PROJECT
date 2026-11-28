import React, { useState } from 'react';
import { HeroCarousel } from '../components/HeroCarousel';
import { NetworkMetricsBar } from '../components/NetworkMetricsBar';
import { RangeSavingsCalculator } from '../components/RangeSavingsCalculator';
import { TripRoutePlanner } from '../components/TripRoutePlanner';
import { HardwareSlider } from '../components/HardwareSlider';
import { LifestyleGallery } from '../components/LifestyleGallery';
import { StationCard } from '../components/StationCard';
import { TiltCard } from '../components/ui/TiltCard';
import { MapPin, Zap, Activity, CreditCard, ArrowRight, Navigation, Calculator, CalendarClock, LifeBuoy, Star, MessageSquareHeart } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';
import { useReveal } from '../utils/useReveal';

const HOW_IT_WORKS = [
  { icon: MapPin, label: '1. Pick a Station', desc: 'Browse nearby chargers and check live bay availability.' },
  { icon: Zap, label: '2. Reserve Your Bay', desc: 'Lock your charging slot and speed before you arrive.' },
  { icon: Activity, label: '3. Track Live Charge', desc: 'Watch battery percentage, speed, and cost in real time.' },
  { icon: CreditCard, label: '4. Pay & Drive Off', desc: 'Settle your bill cleanly with UPI, card, or wallet.' },
];

export const HomePage = ({ stations, onReserve }) => {
  const [activeTool, setActiveTool] = useState('trip');
  const [stepsRef, stepsVisible] = useReveal();
  const [featuredRef, featuredVisible] = useReveal();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '56px' }}>
      {/* 1. Asymmetric Split Editorial Hero */}
      <HeroCarousel />

      {/* 2. Bento Grid Network Snapshot */}
      <section aria-label="Network Highlights">
        <NetworkMetricsBar />
      </section>

      {/* 3. Unified Tabbed Planning Studio (Trip Estimator + Cost Calculator) */}
      <section id="trip-planner">
        <div id="calculator" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '14px', marginBottom: '18px' }}>
          <div>
            <h2 style={{ marginBottom: '4px' }}>Interactive Trip & Cost Tools</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.94rem' }}>
              Switch between highway stop planning and yearly fuel savings.
            </p>
          </div>

          <div className="filter-pills">
            <button
              type="button"
              onClick={() => setActiveTool('trip')}
              className={`filter-pill-btn ${activeTool === 'trip' ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Navigation size={14} />
              <span>Highway Trip Estimator</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTool('savings')}
              className={`filter-pill-btn ${activeTool === 'savings' ? 'active' : ''}`}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Calculator size={14} />
              <span>Fuel Savings Calculator</span>
            </button>
          </div>
        </div>

        {activeTool === 'trip' ? (
          <TripRoutePlanner stations={stations} onReserveStation={onReserve} />
        ) : (
          <RangeSavingsCalculator />
        )}
      </section>

      {/* 4. Featured Charging Stations */}
      {stations && stations.length > 0 && (
        <section ref={featuredRef} className={`reveal ${featuredVisible ? 'is-visible' : ''}`}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '22px', flexWrap: 'wrap', gap: '16px' }}>
            <div>
              <Badge variant="green" style={{ marginBottom: '10px' }}>
                <MapPin size={12} />
                <span>Popular Nearby</span>
              </Badge>
              <h2>Available Charging Stations</h2>
              <p className="page-header-subtitle">Live port availability and transparent per-kWh pricing</p>
            </div>

            <Link to="/stations" className="btn btn-primary">
              <span>See All Stations ({stations.length})</span>
              <ArrowRight size={15} />
            </Link>
          </div>

          <div className="stations-grid perspective-stage stagger-grid">
            {stations.slice(0, 3).map((st) => (
              <StationCard key={st.id} station={st} onReserve={onReserve} />
            ))}
          </div>
        </section>
      )}

      {/* 5. 4-Step Simple Charging Flow */}
      <section
        id="process"
        ref={stepsRef}
        className={`reveal ${stepsVisible ? 'is-visible' : ''}`}
      >
        <div style={{ textAlign: 'center', marginBottom: '28px' }}>
          <Badge variant="amber" style={{ marginBottom: '10px' }}>Simple 4-Step Flow</Badge>
          <h2 style={{ marginBottom: '6px' }}>How ChargeFlow Works</h2>
          <p style={{ maxWidth: '580px', margin: '0 auto', color: 'var(--text-muted)' }}>
            Go from finding a charger to paying your receipt in four quick steps.
          </p>
        </div>

        <div className="perspective-stage stagger-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '18px' }}>
          {HOW_IT_WORKS.map(({ icon: Icon, label, desc }, i) => (
            <TiltCard key={i} maxTilt={5} style={{ padding: '24px 20px' }}>
              <div
                style={{
                  width: '44px',
                  height: '44px',
                  borderRadius: '12px',
                  background: 'var(--primary-soft)',
                  border: '1px solid var(--primary-border)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: '14px',
                }}
              >
                <Icon size={20} color="var(--primary)" />
              </div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '6px' }}>{label}</div>
              <div style={{ fontSize: '0.84rem', color: 'var(--text-muted)', lineHeight: 1.55 }}>{desc}</div>
            </TiltCard>
          ))}
        </div>
      </section>

      {/* 6. Visible Spotlight: Reservations, Feedback & Support */}
      <section aria-label="Reservations, Feedback, and Support" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 300px), 1fr))', gap: '20px' }}>
        <TiltCard maxTilt={5} style={{ padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '18px' }}>
          <div>
            <Badge variant="cyan" style={{ marginBottom: '12px' }}>
              <CalendarClock size={12} />
              <span>Zero-Wait Booking</span>
            </Badge>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Bay Reservations</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Pick your station, date, arrival time, and charger bay in advance so a fast plug is ready when you arrive.
            </p>
          </div>
          <Link to="/reservations" className="btn btn-primary" style={{ alignSelf: 'flex-start' }}>
            <CalendarClock size={15} />
            <span>Book Time Slot</span>
            <ArrowRight size={15} />
          </Link>
        </TiltCard>

        <TiltCard maxTilt={5} style={{ padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '18px' }}>
          <div>
            <Badge variant="amber" style={{ marginBottom: '12px' }}>
              <Star size={12} />
              <span>Community Ratings</span>
            </Badge>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>Station Feedback</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Rate charger speed, bay cleanliness, and read verified reviews shared by fellow EV drivers across stations.
            </p>
          </div>
          <Link to="/feedback" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>
            <MessageSquareHeart size={15} />
            <span>Write Feedback</span>
            <ArrowRight size={15} />
          </Link>
        </TiltCard>

        <TiltCard maxTilt={5} style={{ padding: '26px', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '18px' }}>
          <div>
            <Badge variant="purple" style={{ marginBottom: '12px' }}>
              <LifeBuoy size={12} />
              <span>Help Desk</span>
            </Badge>
            <h2 style={{ fontSize: '1.4rem', marginBottom: '8px' }}>24/7 Support</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              Need help with a charger connector, reservation, or payment receipt? Raise a support ticket in seconds.
            </p>
          </div>
          <Link to="/support" className="btn btn-outline" style={{ alignSelf: 'flex-start' }}>
            <LifeBuoy size={15} />
            <span>Open Support Ticket</span>
            <ArrowRight size={15} />
          </Link>
        </TiltCard>
      </section>

      {/* 7. Charger Features */}
      <section id="solutions">
        <HardwareSlider />
      </section>

      {/* 8. Everyday Use Cases */}
      <section id="lifestyle">
        <LifestyleGallery />
      </section>
    </div>
  );
};
