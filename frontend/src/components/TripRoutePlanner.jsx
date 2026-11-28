import React, { useState } from 'react';
import { Navigation, MapPin, Zap, BatteryCharging, CheckCircle2 } from 'lucide-react';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';

const highwayCorridors = [
  {
    id: 'blr-chn',
    name: 'Bengaluru ➔ Chennai Expressway',
    totalDistanceKm: 340,
    estimatedDriveHours: 5.5,
    stopStation: {
      id: 101,
      stationName: 'Vellore Highway Stop',
      location: 'NH 48 Corridor, Vellore',
      distanceFromOriginKm: 180,
      chargerType: 'DC_FAST',
      maxPowerCapacityKw: 150,
      availableChargers: 6,
      totalChargers: 8,
      pricePerKwh: 12.5,
      chargeDurationMins: 22,
    },
  },
  {
    id: 'mum-pun',
    name: 'Mumbai ➔ Pune Expressway',
    totalDistanceKm: 152,
    estimatedDriveHours: 2.8,
    stopStation: {
      id: 102,
      stationName: 'Lonavala Express Point',
      location: 'Mumbai–Pune Expressway, Mile 45',
      distanceFromOriginKm: 85,
      chargerType: 'DC_FAST',
      maxPowerCapacityKw: 200,
      availableChargers: 5,
      totalChargers: 8,
      pricePerKwh: 13.0,
      chargeDurationMins: 15,
    },
  },
  {
    id: 'del-jpr',
    name: 'Delhi ➔ Jaipur Highway (NH 48)',
    totalDistanceKm: 280,
    estimatedDriveHours: 4.6,
    stopStation: {
      id: 103,
      stationName: 'Neemrana Transit Hub',
      location: 'Delhi–Jaipur Highway, Neemrana',
      distanceFromOriginKm: 135,
      chargerType: 'DC_FAST',
      maxPowerCapacityKw: 150,
      availableChargers: 4,
      totalChargers: 6,
      pricePerKwh: 11.8,
      chargeDurationMins: 20,
    },
  },
  {
    id: 'hyd-vja',
    name: 'Hyderabad ➔ Vijayawada (NH 65)',
    totalDistanceKm: 275,
    estimatedDriveHours: 4.5,
    stopStation: {
      id: 104,
      stationName: 'Suryapet Solar Stop',
      location: 'NH 65 Junction, Suryapet',
      distanceFromOriginKm: 130,
      chargerType: 'DC_FAST',
      maxPowerCapacityKw: 120,
      availableChargers: 3,
      totalChargers: 4,
      pricePerKwh: 12.0,
      chargeDurationMins: 25,
    },
  },
];

const vehicleProfiles = [
  { model: 'Tata Nexon EV Max', batteryKwh: 40.5, realRangeKm: 310 },
  { model: 'MG ZS EV Long Range', batteryKwh: 50.3, realRangeKm: 360 },
  { model: 'Hyundai Ioniq 5', batteryKwh: 72.6, realRangeKm: 480 },
  { model: 'Tesla Model 3', batteryKwh: 60.0, realRangeKm: 450 },
];

export const TripRoutePlanner = ({ stations = [], onReserveStation }) => {
  const [selectedCorridorId, setSelectedCorridorId] = useState('blr-chn');
  const [selectedVehicle, setSelectedVehicle] = useState(vehicleProfiles[0]);
  const [startingSoc, setStartingSoc] = useState(90);

  const rawCorridor = highwayCorridors.find((c) => c.id === selectedCorridorId) || highwayCorridors[0];

  const matchedStation = stations.find((s) => {
    const sName = (s.stationName || '').toLowerCase();
    const sLoc = (s.location || '').toLowerCase();
    const targetName = (rawCorridor.stopStation.stationName || '').toLowerCase();
    const cityKey =
      rawCorridor.id === 'blr-chn'
        ? 'vellore'
        : rawCorridor.id === 'mum-pun'
        ? 'lonavala'
        : rawCorridor.id === 'del-jpr'
        ? 'neemrana'
        : 'suryapet';
    return sName.includes(cityKey) || sLoc.includes(cityKey) || sName.includes(targetName);
  });

  const stopStation = matchedStation ? { ...rawCorridor.stopStation, ...matchedStation } : rawCorridor.stopStation;
  const corridor = { ...rawCorridor, stopStation };

  const kmPerKwh = selectedVehicle.realRangeKm / selectedVehicle.batteryKwh;
  const leg1Distance = corridor.stopStation.distanceFromOriginKm;
  const leg2Distance = corridor.totalDistanceKm - leg1Distance;

  const leg1SocUsed = ((leg1Distance / kmPerKwh) / selectedVehicle.batteryKwh) * 100;
  const arrivalSoc = Math.max(8, Math.round(startingSoc - leg1SocUsed));

  const targetDepartureSoc = 80;
  const kwhToCharge = Math.max(0, ((targetDepartureSoc - arrivalSoc) / 100) * selectedVehicle.batteryKwh);
  const chargingCostInr = Math.round(kwhToCharge * corridor.stopStation.pricePerKwh);

  const leg2SocUsed = ((leg2Distance / kmPerKwh) / selectedVehicle.batteryKwh) * 100;
  const destinationSoc = Math.max(12, Math.round(targetDepartureSoc - leg2SocUsed));

  const petrolEquivalentCost = Math.round((corridor.totalDistanceKm / 14) * 104);
  const totalTripEvCost = Math.round((corridor.totalDistanceKm / kmPerKwh) * corridor.stopStation.pricePerKwh);
  const tripSavings = Math.max(0, petrolEquivalentCost - totalTripEvCost);

  return (
    <div className="cf-studio-panel">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', flexWrap: 'wrap', gap: '16px', marginBottom: '26px' }}>
        <div>
          <Badge variant="cyan" style={{ marginBottom: '10px' }}>
            <Navigation size={12} />
            <span>Highway Trip Estimator</span>
          </Badge>
          <h2 style={{ marginBottom: '6px' }}>Plan Your Highway Charging Stop</h2>
          <p style={{ color: 'var(--text-muted)', maxWidth: '600px' }}>
            Pick your route, EV model, and starting battery level to see the best fast-charging stop and estimated trip cost.
          </p>
        </div>
        <Badge variant="green">Smart Route Ready</Badge>
      </div>

      <div
        className="surface-inset"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))',
          gap: '18px',
          padding: '20px',
          marginBottom: '24px',
        }}
      >
        <div>
          <label htmlFor="trip-corridor" className="form-label">1. Highway Route</label>
          <select
            id="trip-corridor"
            value={selectedCorridorId}
            onChange={(e) => setSelectedCorridorId(e.target.value)}
            className="form-select"
          >
            {highwayCorridors.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name} ({c.totalDistanceKm} km)
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="trip-vehicle" className="form-label">2. Electric Vehicle</label>
          <select
            id="trip-vehicle"
            value={selectedVehicle.model}
            onChange={(e) => {
              const found = vehicleProfiles.find((v) => v.model === e.target.value);
              if (found) setSelectedVehicle(found);
            }}
            className="form-select"
          >
            {vehicleProfiles.map((v) => (
              <option key={v.model} value={v.model}>
                {v.model} ({v.batteryKwh} kWh)
              </option>
            ))}
          </select>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
            <label htmlFor="trip-soc" className="form-label" style={{ margin: 0 }}>3. Starting Battery</label>
            <span className="tabular-nums" style={{ fontSize: '0.94rem', fontWeight: 800, color: 'var(--primary)' }}>
              {startingSoc}%
            </span>
          </div>
          <input
            id="trip-soc"
            type="range"
            min="40"
            max="100"
            step="5"
            value={startingSoc}
            onChange={(e) => setStartingSoc(Number(e.target.value))}
            className="volt-range-slider"
          />
          <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            <span>40%</span>
            <span>Ideal: 85–95%</span>
            <span>100%</span>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(230px, 1fr))', gap: '16px', marginBottom: '24px' }}>
        <div className="surface-inset" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', marginBottom: '8px', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase' }}>
            <MapPin size={14} />
            <span>Start (0 km)</span>
          </div>
          <div style={{ fontSize: '1.08rem', fontWeight: 700 }}>Departure Point</div>
          <div className="tabular-nums" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BatteryCharging size={15} color="var(--primary)" />
            <span>Starting Battery: <strong>{startingSoc}%</strong></span>
          </div>
        </div>

        <div
          style={{
            background: 'var(--primary-soft)',
            border: '1.5px solid var(--primary-border)',
            borderRadius: 'var(--radius-md)',
            padding: '18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px', gap: '8px' }}>
            <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase' }}>
              <Zap size={14} />
              Recommended Stop ({corridor.stopStation.distanceFromOriginKm} km)
            </span>
            <Badge variant="green">{corridor.stopStation.availableChargers} Free</Badge>
          </div>
          <div style={{ fontSize: '1.08rem', fontWeight: 700, color: 'var(--text-primary)' }}>{corridor.stopStation.stationName}</div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '3px' }}>{corridor.stopStation.location}</div>

          <div
            className="tabular-nums"
            style={{
              background: 'var(--card-solid)',
              border: '1px solid var(--border)',
              borderRadius: '10px',
              padding: '9px 12px',
              marginTop: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '0.8rem',
            }}
          >
            <div>
              <span style={{ color: 'var(--danger-text)' }}>Arrive: <strong>{arrivalSoc}%</strong></span>
              <span style={{ color: 'var(--text-muted)', margin: '0 6px' }}>➔</span>
              <span style={{ color: 'var(--success-text)' }}>Leave: <strong>80%</strong></span>
            </div>
            <div style={{ color: 'var(--primary)', fontWeight: 700 }}>~{corridor.stopStation.chargeDurationMins} mins</div>
          </div>
        </div>

        <div className="surface-inset" style={{ padding: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--success-text)', marginBottom: '8px', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase' }}>
            <CheckCircle2 size={14} />
            <span className="tabular-nums">Destination ({corridor.totalDistanceKm} km)</span>
          </div>
          <div style={{ fontSize: '1.08rem', fontWeight: 700 }}>Safe Arrival</div>
          <div className="tabular-nums" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)', marginTop: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <BatteryCharging size={15} color="var(--success-text)" />
            <span>Battery Remaining: <strong>{destinationSoc}%</strong></span>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '20px',
          borderTop: '1px solid var(--border)',
          paddingTop: '20px',
        }}
      >
        <div style={{ display: 'flex', gap: '28px', flexWrap: 'wrap' }}>
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Estimated Charging Cost
            </div>
            <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', fontWeight: 800, color: 'var(--primary)' }}>
              ₹{chargingCostInr}
              <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 500, marginLeft: '6px' }}>
                ({Math.round(kwhToCharge)} kWh stop)
              </span>
            </div>
          </div>

          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Saved vs Petrol Car
            </div>
            <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.55rem', fontWeight: 800, color: 'var(--success-text)' }}>
              ₹{tripSavings} <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontWeight: 600 }}>saved</span>
            </div>
          </div>
        </div>

        <Button
          variant="primary"
          size="lg"
          onClick={() => onReserveStation && onReserveStation(corridor.stopStation)}
        >
          <Zap size={17} />
          <span>Book {corridor.stopStation.stationName}</span>
        </Button>
      </div>
    </div>
  );
};
