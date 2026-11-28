import React, { useState } from 'react';
import { Calculator, Leaf, Zap, Sparkles, Gauge } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from './ui/Badge';

const VEHICLE_CONFIGS = {
  SEDAN: {
    label: 'Hatchback / Sedan EV',
    efficiencyKwhPer100Km: 13.5,
    petrolKmPerLiter: 16,
    batteryKwh: 40.5,
    fastChargeMin: 24,
  },
  SUV: {
    label: 'Electric SUV',
    efficiencyKwhPer100Km: 15.8,
    petrolKmPerLiter: 13,
    batteryKwh: 50.3,
    fastChargeMin: 28,
  },
  PREMIUM: {
    label: 'Long-Range Tourer',
    efficiencyKwhPer100Km: 19.5,
    petrolKmPerLiter: 9.5,
    batteryKwh: 85.0,
    fastChargeMin: 18,
  },
};

export const RangeSavingsCalculator = () => {
  const [dailyKm, setDailyKm] = useState(45);
  const [vehicleType, setVehicleType] = useState('SUV');

  const currentConfig = VEHICLE_CONFIGS[vehicleType] || VEHICLE_CONFIGS.SUV;
  const annualKm = dailyKm * 365;
  const petrolAnnualCost = Math.round((annualKm / currentConfig.petrolKmPerLiter) * 104);
  const evAnnualCost = Math.round(annualKm * (currentConfig.efficiencyKwhPer100Km / 100) * 10.5);
  const annualSavings = Math.max(0, petrolAnnualCost - evAnnualCost);
  const savingsPercent = Math.round((annualSavings / petrolAnnualCost) * 100);
  const co2SavedKg = Math.round(annualKm * 0.142);
  const treesEquivalent = Math.max(1, Math.round(co2SavedKg / 21));

  const formatInr = (val) => new Intl.NumberFormat('en-IN').format(val);

  return (
    <div className="cf-studio-panel">
      <div style={{ marginBottom: '26px' }}>
        <Badge variant="amber" style={{ marginBottom: '10px' }}>
          <Calculator size={12} />
          <span>Petrol vs EV Cost Calculator</span>
        </Badge>
        <h2 style={{ marginBottom: '6px' }}>See Your Annual Fuel Savings</h2>
        <p style={{ color: 'var(--text-muted)', maxWidth: '600px' }}>
          Adjust your daily commute and car type to compare yearly petrol expenses against ChargeFlow EV charging.
        </p>
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 310px), 1fr))',
          gap: '26px',
          alignItems: 'center',
        }}
      >
        <div className="surface-inset" style={{ padding: '24px' }}>
          <div style={{ marginBottom: '22px' }}>
            <span className="form-label">1. Choose Car Type</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {[
                { key: 'SEDAN', label: 'Sedan EV' },
                { key: 'SUV', label: 'SUV EV' },
                { key: 'PREMIUM', label: 'Long Range' },
              ].map(({ key, label }) => {
                const active = vehicleType === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setVehicleType(key)}
                    className={`filter-pill-btn ${active ? 'active' : ''}`}
                    style={{
                      border: active ? 'none' : '1px solid var(--border)',
                      background: active ? 'var(--primary)' : 'var(--card-solid)',
                      padding: '12px 8px',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div style={{ marginBottom: '22px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', gap: '8px' }}>
              <label htmlFor="savings-distance" className="form-label" style={{ margin: 0 }}>2. Daily Driving Distance</label>
              <span className="tabular-nums" style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)' }}>
                {dailyKm} km <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 500 }}>({formatInr(annualKm)} km/yr)</span>
              </span>
            </div>

            <input
              id="savings-distance"
              type="range"
              min="10"
              max="200"
              step="5"
              value={dailyKm}
              onChange={(e) => setDailyKm(Number(e.target.value))}
              className="volt-range-slider"
            />

            <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '8px' }}>
              <span>10 km (City)</span>
              <span>100 km (Highway)</span>
              <span>200 km (Fleet)</span>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '12px', background: 'var(--card-solid)', padding: '14px', borderRadius: '12px', border: '1px solid var(--border)' }}>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>BATTERY SIZE</div>
              <div className="tabular-nums" style={{ fontSize: '1.05rem', fontWeight: 700, marginTop: '2px' }}>
                {currentConfig.batteryKwh} kWh
              </div>
            </div>
            <div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700 }}>FAST CHARGE (10–80%)</div>
              <div className="tabular-nums" style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--primary)', marginTop: '2px' }}>
                ~{currentConfig.fastChargeMin} mins
              </div>
            </div>
          </div>
        </div>

        <div
          style={{
            background: 'var(--primary-soft)',
            border: '1.5px solid var(--primary-border)',
            borderRadius: 'var(--radius-xl)',
            padding: '28px 24px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <Sparkles size={15} color="var(--primary)" />
            <span style={{ fontSize: '0.74rem', fontWeight: 700, color: 'var(--primary)', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
              Estimated Yearly Savings
            </span>
          </div>

          <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(2.1rem, 3.5vw, 2.9rem)', fontWeight: 800, color: 'var(--text-primary)', lineHeight: 1.06, marginBottom: '8px' }}>
            ₹{formatInr(annualSavings)}
            <span style={{ fontSize: '1rem', color: 'var(--primary)', fontWeight: 600, marginLeft: '6px' }}>/ year</span>
          </div>

          <p style={{ fontSize: '0.86rem', color: 'var(--text-secondary)', marginBottom: '20px' }}>
            You spend about <strong style={{ color: 'var(--primary)' }}>{savingsPercent}% less</strong> on energy compared to a petrol car.
          </p>

          <div style={{ marginBottom: '20px' }}>
            <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', marginBottom: '6px', fontWeight: 700 }}>
              <span style={{ color: 'var(--danger-text)' }}>Petrol: ₹{formatInr(petrolAnnualCost)}</span>
              <span style={{ color: 'var(--success-text)' }}>EV Charging: ₹{formatInr(evAnnualCost)}</span>
            </div>
            <div style={{ height: '12px', background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
              <div
                style={{
                  height: '100%',
                  width: `${100 - savingsPercent}%`,
                  background: 'linear-gradient(90deg, var(--primary), var(--success))',
                  borderRadius: 'var(--radius-pill)',
                  transition: 'width 0.35s var(--ease-out)',
                }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '14px', marginBottom: '22px', borderTop: '1px solid var(--primary-border)', paddingTop: '16px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--success-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Leaf size={17} color="var(--success-text)" />
              </div>
              <div>
                <div className="tabular-nums" style={{ fontSize: '1.1rem', fontWeight: 700 }}>{formatInr(co2SavedKg)} kg</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>CO2 Avoided</div>
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--info-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Gauge size={17} color="var(--info-text)" />
              </div>
              <div>
                <div className="tabular-nums" style={{ fontSize: '1.1rem', fontWeight: 700 }}>~{treesEquivalent} Trees</div>
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>Clean Air Equivalent</div>
              </div>
            </div>
          </div>

          <Link to="/stations" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
            <Zap size={17} />
            <span>Find Stations & Start Saving</span>
          </Link>
        </div>
      </div>
    </div>
  );
};
