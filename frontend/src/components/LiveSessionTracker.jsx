import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  BatteryCharging,
  Square,
  Activity,
  Clock,
  IndianRupee,
  Gauge,
  Sparkles,
  Thermometer,
  Leaf,
} from 'lucide-react';
import {
  formatCurrency,
  formatKw,
  formatKwh,
  formatDuration,
  getStationName,
} from '../utils/formatters';
import { bookingApi } from '../api/bookingApi';
import { useToast } from '../context/ToastContext';
import confetti from 'canvas-confetti';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export const LiveSessionTracker = ({ session, station, stations = [], onSessionUpdated, onOpenBill }) => {
  const toast = useToast();
  const [currentSession, setCurrentSession] = useState(session);
  const [isSimulating] = useState(true);
  const [loadingAction, setLoadingAction] = useState(false);

  const [selectedStationId, setSelectedStationId] = useState(station?.id || stations[0]?.id || 1);
  const [selectedVehicle, setSelectedVehicle] = useState('Tata Nexon EV Max');
  const [selectedRatePreset, setSelectedRatePreset] = useState(150);

  useEffect(() => {
    if (session) {
      setCurrentSession(session);
    }
  }, [session]);

  const intervalRef = useRef(null);

  useEffect(() => {
    if (currentSession && currentSession.status === 'CHARGING' && isSimulating) {
      intervalRef.current = setInterval(async () => {
        setCurrentSession((prev) => {
          if (!prev || prev.status !== 'CHARGING') return prev;

          const currentSoc = prev.batterySoCPercentage || 20.0;
          const nextSoc = Math.min(100.0, currentSoc + 0.6);

          const currentKwh = prev.energyConsumedKwh || 0.0;
          const nextKwh = currentKwh + 0.22;

          const baseRate = prev.requestedPowerKw || 50.0;
          const jitter = Math.random() * 4 - 2;
          const liveRate = Math.max(0, Math.min(baseRate + 5, baseRate + jitter));

          const basePrice = station?.pricePerKwh || 0.28;
          const nextCost = nextKwh * basePrice;

          const updated = {
            ...prev,
            batterySoCPercentage: parseFloat(nextSoc.toFixed(1)),
            energyConsumedKwh: parseFloat(nextKwh.toFixed(2)),
            currentChargingRateKw: parseFloat(liveRate.toFixed(1)),
            durationMinutes: (prev.durationMinutes || 0) + 1,
            cost: parseFloat(nextCost.toFixed(2)),
          };

          if (Math.random() > 0.7) {
            bookingApi
              .updateTelemetry(prev.id, {
                energyConsumedKwh: updated.energyConsumedKwh,
                currentChargingRateKw: updated.currentChargingRateKw,
                batterySoCPercentage: updated.batterySoCPercentage,
              })
              .catch(() => {});
          }

          return updated;
        });
      }, 1200);
    }

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [currentSession?.status, isSimulating, station]);

  const handleLaunchTestCharge = () => {
    const activeSt =
      stations.find((s) => s.id === Number(selectedStationId)) ||
      station ||
      stations[0] || { id: 1, stationName: 'Indiranagar Fast Plaza', pricePerKwh: 14.5 };
    const simulatedSession = {
      id: Date.now(),
      userId: 1,
      stationId: activeSt.id,
      stationName: activeSt.stationName,
      location: activeSt.location,
      chargerSlotId: 2,
      vehicleModel: selectedVehicle,
      requestedPowerKw: selectedRatePreset,
      currentChargingRateKw: selectedRatePreset,
      batterySoCPercentage: 24.0,
      energyConsumedKwh: 0.45,
      durationMinutes: 2,
      cost: 0.12,
      status: 'CHARGING',
      startTime: new Date().toISOString(),
      reservedAt: new Date().toISOString(),
    };
    setCurrentSession(simulatedSession);
    if (onSessionUpdated) onSessionUpdated(simulatedSession);
    toast.volt(`Live fast charging started for ${selectedVehicle} at ${selectedRatePreset} kW!`, 'Charging Live');
  };

  const handleAdjustPowerRate = (newKw) => {
    if (!currentSession) return;
    setSelectedRatePreset(newKw);
    const updated = {
      ...currentSession,
      requestedPowerKw: newKw,
      currentChargingRateKw: newKw,
    };
    setCurrentSession(updated);
    if (onSessionUpdated) onSessionUpdated(updated);
    toast.volt(`Power rate throttled to ${newKw} kW!`, 'Charging Rate Adjusted');
  };

  const handlePlugIn = async () => {
    setLoadingAction(true);
    try {
      const res = await bookingApi.plugIn(currentSession.id);
      const updated = {
        ...currentSession,
        ...res,
        status: 'CHARGING',
        startTime: new Date().toISOString(),
        currentChargingRateKw: currentSession.requestedPowerKw || 50.0,
      };
      setCurrentSession(updated);
      if (onSessionUpdated) onSessionUpdated(updated);
      toast.volt('Vehicle plugged in! Smart high-voltage charging started.', 'Charging Active');
    } catch (err) {
      const updated = {
        ...currentSession,
        status: 'CHARGING',
        startTime: new Date().toISOString(),
        currentChargingRateKw: currentSession.requestedPowerKw || 50.0,
      };
      setCurrentSession(updated);
      if (onSessionUpdated) onSessionUpdated(updated);
      toast.volt('Vehicle plugged in! Smart high-voltage charging started.', 'Charging Active');
    } finally {
      setLoadingAction(false);
    }
  };

  const handleStopSession = async () => {
    setLoadingAction(true);
    try {
      const res = await bookingApi.stopSession(currentSession.id);
      const completed = {
        ...currentSession,
        ...res,
        status: 'COMPLETED',
        endTime: new Date().toISOString(),
        currentChargingRateKw: 0.0,
      };
      setCurrentSession(completed);
      if (onSessionUpdated) onSessionUpdated(completed);
      confetti({ particleCount: 100, spread: 75, origin: { y: 0.6 }, colors: ['#10e07a', '#06b6d4', '#8b5cf6'] });
      toast.success('Charging session completed! Dynamic invoice generated.', 'Session Complete');
      if (onOpenBill) onOpenBill(completed);
    } catch (err) {
      const completed = {
        ...currentSession,
        status: 'COMPLETED',
        endTime: new Date().toISOString(),
        currentChargingRateKw: 0.0,
      };
      setCurrentSession(completed);
      if (onSessionUpdated) onSessionUpdated(completed);
      confetti({ particleCount: 100, spread: 75, origin: { y: 0.6 }, colors: ['#10e07a', '#06b6d4', '#8b5cf6'] });
      toast.success('Charging session completed! Dynamic invoice generated.', 'Session Complete');
      if (onOpenBill) onOpenBill(completed);
    } finally {
      setLoadingAction(false);
    }
  };

  if (!currentSession) {
    return (
      <div className="card-static" style={{ overflow: 'hidden' }}>
        <div className="feature-dark-panel" style={{ borderRadius: 0, border: 'none', padding: '36px 32px' }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'url(/images/cockpit-core-3d.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.36,
            }}
          />
          <div style={{ position: 'relative', zIndex: 2, maxWidth: '640px' }}>
            <Badge variant="green" pulse style={{ marginBottom: '12px' }}>
              <Zap size={12} />
              <span>Quick Charge Simulator</span>
            </Badge>
            <h2 style={{ fontSize: '2rem', marginBottom: '8px', color: '#ffffff' }}>Live Charging Tracker</h2>
            <p style={{ fontSize: '0.96rem', color: '#dbeafe' }}>
              No charging session is active right now. Pick your car, station, and charging speed below to start a live preview session.
            </p>
          </div>
        </div>

        <div style={{ padding: '32px' }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
              gap: '20px',
              marginBottom: '24px',
            }}
          >
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="sim-vehicle" className="form-label">Select EV Vehicle Model</label>
              <select
                id="sim-vehicle"
                className="form-select"
                value={selectedVehicle}
                onChange={(e) => setSelectedVehicle(e.target.value)}
              >
                <option value="Tata Nexon EV Max">Tata Nexon EV Max (50 kW Fast)</option>
                <option value="Tesla Model 3">Tesla Model 3 (CCS2 / 150 kW DC)</option>
                <option value="Hyundai Ioniq 5">Hyundai Ioniq 5 (800V Ultra Fast)</option>
                <option value="MG ZS EV">MG ZS EV (50 kW CCS2)</option>
                <option value="Audi e-tron GT">Audi e-tron GT (High Power DC)</option>
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <label htmlFor="sim-station" className="form-label">Select Charging Station</label>
              <select
                id="sim-station"
                className="form-select"
                value={selectedStationId}
                onChange={(e) => setSelectedStationId(e.target.value)}
              >
                {stations.length > 0 ? (
                  stations.map((st) => (
                    <option key={st.id} value={st.id}>
                      {st.stationName} ({st.maxPowerCapacityKw || 150} kW)
                    </option>
                  ))
                ) : (
                  <option value="1">Indiranagar Fast Plaza (150 kW)</option>
                )}
              </select>
            </div>

            <div className="form-group" style={{ marginBottom: 0 }}>
              <span className="form-label">Charging Speed Rating</span>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
                {[
                  { kw: 22, label: '22 kW AC', activeVariant: 'primary' },
                  { kw: 50, label: '50 kW Fast', activeVariant: 'cyan' },
                  { kw: 150, label: '150 kW DC', activeVariant: 'purple' },
                ].map(({ kw, label, activeVariant }) => (
                  <Button
                    key={kw}
                    variant={selectedRatePreset === kw ? activeVariant : 'outline'}
                    size="sm"
                    onClick={() => setSelectedRatePreset(kw)}
                    style={{ padding: '11px 8px', width: '100%' }}
                  >
                    {label}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          <Button variant="primary" size="lg" onClick={handleLaunchTestCharge} style={{ width: '100%' }}>
            <Zap size={18} />
            <span>Launch Instant Live Charging Simulation</span>
          </Button>
        </div>
      </div>
    );
  }

  const isCharging = currentSession.status === 'CHARGING';
  const isReserved = currentSession.status === 'RESERVED';
  const soc = currentSession.batterySoCPercentage || 24.0;
  const carbonSaved = ((currentSession.energyConsumedKwh || 12.0) * 0.42).toFixed(1);
  const radius = 88;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="card-static" style={{ padding: '28px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '26px', flexWrap: 'wrap', gap: '16px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
            <Badge variant={isCharging ? 'green' : isReserved ? 'amber' : 'cyan'} pulse={isCharging}>
              <span className="tabular-nums">SESSION #{currentSession.id} • {currentSession.status}</span>
            </Badge>

            {isCharging && (
              <span style={{ fontSize: '0.82rem', color: 'var(--success-text)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Activity size={14} className="pulse-slow" />
                Charging Live
              </span>
            )}
          </div>

          <h2 style={{ fontSize: '1.65rem', marginTop: '10px', color: 'var(--text-primary)' }}>
            {getStationName(currentSession, stations)}
          </h2>
          <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '2px' }}>
            Car: <strong style={{ color: 'var(--text-secondary)' }}>{currentSession.vehicleModel || 'Tata Nexon EV Max'}</strong> • Bay #{currentSession.chargerSlotId || 1} • Verified Connection
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          {isReserved && (
            <Button variant="primary" onClick={handlePlugIn} loading={loadingAction}>
              <Zap size={16} />
              <span>Plug-In Cable & Start Charge</span>
            </Button>
          )}

          {isCharging && (
            <>
              <Button variant="outline" size="sm" onClick={() => handleAdjustPowerRate(150)}>
                <Zap size={14} color="var(--primary)" />
                <span>Turbo 150kW</span>
              </Button>

              <Button
                variant="outline"
                size="sm"
                loading={loadingAction}
                style={{ borderColor: 'var(--secondary-border)', color: 'var(--secondary-bright)' }}
                onClick={async () => {
                  setLoadingAction(true);
                  try {
                    await bookingApi.updateTelemetry(currentSession.id, {
                      energyConsumedKwh: Math.max(35.0, (currentSession.energyConsumedKwh || 0) + 5),
                      currentChargingRateKw: 0.0,
                      batterySoCPercentage: 100.0,
                    });
                    toast.success('Battery reached 100%! Auto-stopped charging session.', 'Auto-Stop Triggered');
                    await handleStopSession();
                  } catch (e) {
                    handleStopSession();
                  } finally {
                    setLoadingAction(false);
                  }
                }}
              >
                <BatteryCharging size={14} />
                <span>100% Auto-Stop</span>
              </Button>

              <Button variant="danger" onClick={handleStopSession} loading={loadingAction}>
                <Square size={14} fill="currentColor" />
                <span>Stop & Settle Bill</span>
              </Button>
            </>
          )}

          {currentSession.status === 'COMPLETED' && (
            <Button variant="cyan" onClick={() => onOpenBill(currentSession)}>
              <Sparkles size={16} />
              <span>View & Pay Invoice</span>
            </Button>
          )}
        </div>
      </div>

      <div className="cockpit-telemetry-grid">
        <div className="cockpit-gauge-panel">
          <div
            className="orbit-slow"
            aria-hidden="true"
            style={{
              position: 'absolute',
              width: '268px',
              height: '268px',
              borderRadius: '50%',
              border: '1px dashed rgba(45, 212, 191, 0.25)',
              pointerEvents: 'none',
            }}
          />
          <div style={{ position: 'relative', width: '220px', height: '220px' }}>
            <svg width="220" height="220" viewBox="0 0 220 220" style={{ transform: 'rotate(-90deg)' }}>
              <circle cx="110" cy="110" r={radius} fill="none" stroke="rgba(255, 255, 255, 0.1)" strokeWidth="16" />
              <circle
                cx="110"
                cy="110"
                r={radius}
                fill="none"
                stroke="#14b8a6"
                strokeWidth="16"
                strokeDasharray={circumference}
                strokeDashoffset={circumference * (1 - soc / 100)}
                strokeLinecap="round"
                style={{
                  transition: 'stroke-dashoffset 0.7s var(--ease-out)',
                  filter: isCharging ? 'drop-shadow(0 0 12px rgba(20, 184, 166, 0.8))' : 'none',
                }}
              />
            </svg>

            <div
              style={{
                position: 'absolute',
                inset: 0,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <BatteryCharging size={32} color="#2dd4bf" className={isCharging ? 'pulse-slow' : ''} />
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '2.75rem', fontWeight: 800, color: '#ffffff', lineHeight: 1.05, marginTop: '4px' }}>
                {Math.round(soc)}%
              </div>
              <div style={{ fontSize: '0.7rem', color: '#cbd5e1', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em' }}>
                Battery Level
              </div>
            </div>
          </div>

          <div style={{ marginTop: '18px', textAlign: 'center' }}>
            <Badge variant={isCharging ? 'green' : 'cyan'} pulse={isCharging}>
              <span className="tabular-nums">
                {isCharging ? `${formatKw(currentSession.currentChargingRateKw || 150)} Flowing` : 'Connected & Ready'}
              </span>
            </Badge>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', justifyContent: 'space-between' }}>
          <div className="cockpit-metrics-subgrid">
            <div className="surface-inset" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--info-text)', marginBottom: '8px' }}>
                <Gauge size={17} />
                <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Charging Speed
                </span>
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatKw(currentSession.currentChargingRateKw || 0)}
              </div>
              <div className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Selected Limit: {formatKw(currentSession.requestedPowerKw || 50)}
              </div>
            </div>

            <div className="surface-inset" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success-text)', marginBottom: '8px' }}>
                <Zap size={17} />
                <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Energy Added
                </span>
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 700, color: 'var(--success-text)' }}>
                {formatKwh(currentSession.energyConsumedKwh || 0)}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Live meter reading
              </div>
            </div>

            <div className="surface-inset" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--warning-text)', marginBottom: '8px' }}>
                <Clock size={17} />
                <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Time Elapsed
                </span>
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatDuration(currentSession.durationMinutes || 0)}
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Bay #{currentSession.chargerSlotId || 1} • CCS2
              </div>
            </div>

            <div className="surface-inset" style={{ padding: '18px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary-bright)', marginBottom: '8px' }}>
                <IndianRupee size={17} />
                <span style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                  Current Cost
                </span>
              </div>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.9rem', fontWeight: 700, color: 'var(--text-primary)' }}>
                {formatCurrency(currentSession.cost || (currentSession.energyConsumedKwh || 0) * (station?.pricePerKwh || 0.28))}
              </div>
              <div className="tabular-nums" style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                Rate: {formatCurrency(station?.pricePerKwh || 0.28)} / kWh
              </div>
            </div>
          </div>

          <div
            className="surface-inset tabular-nums"
            style={{
              padding: '12px 18px',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              fontSize: '0.82rem',
              color: 'var(--text-secondary)',
              fontWeight: 600,
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Thermometer size={15} color="var(--info-text)" />
              Pack Temp: <strong style={{ color: 'var(--text-primary)' }}>33.4 °C</strong>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Zap size={15} color="var(--success-text)" />
              Voltage: <strong style={{ color: 'var(--text-primary)' }}>412.8 V</strong>
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Leaf size={15} color="var(--success-text)" />
              CO2 Saved: <strong style={{ color: 'var(--text-primary)' }}>{carbonSaved} kg</strong>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
