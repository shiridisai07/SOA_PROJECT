import React from 'react';
import { Zap, ShieldCheck, Activity, Leaf, Clock, Headphones } from 'lucide-react';
import { CountUp } from './ui/CountUp';
import { Badge } from './ui/Badge';
import { TiltCard } from './ui/TiltCard';
import { useReveal } from '../utils/useReveal';

export const NetworkMetricsBar = () => {
  const [ref, visible] = useReveal();

  return (
    <div ref={ref} className={`reveal cf-bento-grid perspective-stage ${visible ? 'is-visible' : ''}`}>
      {/* Bento Card 1 — Wide Hero Stat */}
      <TiltCard
        maxTilt={4}
        className="cf-bento-span-6"
        style={{
          padding: '26px',
          background: 'linear-gradient(135deg, var(--primary) 0%, var(--primary-deep) 100%)',
          color: '#ffffff',
          border: 'none',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div style={{ width: '44px', height: '44px', borderRadius: '12px', background: 'rgba(255,255,255,0.18)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Zap size={22} color="#ffffff" />
          </div>
          <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '5px 12px', borderRadius: '9999px', background: 'rgba(255,255,255,0.18)', color: '#ffffff', letterSpacing: '0.05em', textTransform: 'uppercase' }}>
            Nationwide Access
          </span>
        </div>

        <div style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2rem, 3vw, 2.5rem)', fontWeight: 800, lineHeight: 1.08, marginBottom: '6px' }}>
          <CountUp end={100000} suffix="+" />
        </div>
        <div style={{ fontSize: '1.05rem', fontWeight: 700, marginBottom: '4px' }}>
          Fast Charging Points Ready
        </div>
        <div style={{ fontSize: '0.86rem', color: 'rgba(255,255,255,0.86)' }}>
          Connected across 2,200+ cities, malls, apartments, and national highways in India.
        </div>
      </TiltCard>

      {/* Bento Card 2 — Clean Energy */}
      <TiltCard maxTilt={5} className="cf-bento-span-6" style={{ padding: '26px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px' }}>
          <div className="surface-inset" style={{ width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Leaf size={21} color="var(--success)" />
          </div>
          <Badge variant="amber">100% Clean Power</Badge>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '16px' }}>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.1 }}>
              <CountUp end={2.4} decimals={1} suffix="M+ kWh" />
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '4px' }}>Clean Energy Delivered</div>
          </div>
          <div>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 800, color: 'var(--success-text)', lineHeight: 1.1 }}>
              <CountUp end={5400} suffix="t" />
            </div>
            <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '4px' }}>CO2 Emissions Saved</div>
          </div>
        </div>
      </TiltCard>

      {/* Bento Card 3 */}
      <TiltCard maxTilt={5} className="cf-bento-span-4" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div className="surface-inset" style={{ width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Clock size={18} color="var(--secondary)" />
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Quick Top-Up</span>
        </div>
        <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          18 Mins Avg
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          Fast DC charge from 20% to 80% battery
        </div>
      </TiltCard>

      {/* Bento Card 4 */}
      <TiltCard maxTilt={5} className="cf-bento-span-4" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div className="surface-inset" style={{ width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <ShieldCheck size={18} color="var(--primary)" />
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Reliability</span>
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          <CountUp end={99.98} decimals={2} suffix="%" />
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          Verified charger uptime with live health checks
        </div>
      </TiltCard>

      {/* Bento Card 5 */}
      <TiltCard maxTilt={5} className="cf-bento-span-4" style={{ padding: '22px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
          <div className="surface-inset" style={{ width: '38px', height: '38px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Headphones size={18} color="var(--info)" />
          </div>
          <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase' }}>Driver Care</span>
        </div>
        <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.65rem', fontWeight: 800, color: 'var(--text-primary)' }}>
          24/7 Support
        </div>
        <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: '4px' }}>
          Instant help & automatic refund if a bay disconnects
        </div>
      </TiltCard>
    </div>
  );
};
