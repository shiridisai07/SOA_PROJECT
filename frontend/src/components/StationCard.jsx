import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Zap, Gauge, Navigation, Eye, MessageSquareHeart } from 'lucide-react';
import { formatCurrency, formatKw } from '../utils/formatters';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { TiltCard } from './ui/TiltCard';

export const StationCard = ({ station, onReserve, onSelect }) => {
  const isMaintenance = station.status && station.status !== 'ACTIVE';
  const isAvailable = station.status === 'ACTIVE' && (station.availableChargers || 0) > 0;

  const statusBadge = isMaintenance
    ? { variant: 'red', label: 'Offline', pulse: false }
    : isAvailable
    ? { variant: 'green', label: 'Available', pulse: true }
    : { variant: 'amber', label: 'Busy', pulse: false };

  const loadPercentage = Math.min(
    100,
    Math.round(((station.currentLoadKw || 0) / (station.maxPowerCapacityKw || 150)) * 100)
  );

  let loadColor = 'var(--primary-bright)';
  let loadLabel = 'Optimal Load';
  if (loadPercentage > 85) {
    loadColor = 'var(--danger)';
    loadLabel = 'Peak Demand';
  } else if (loadPercentage > 60) {
    loadColor = 'var(--warning)';
    loadLabel = 'Moderate Load';
  }

  const isDcFast = station.chargerType === 'DC_FAST';
  const connectors = isDcFast ? ['CCS2', 'CHAdeMO'] : ['Type 2 AC', 'Bharat AC001'];
  const distanceKm = station.distanceKm || ((station.id % 5) * 1.4 + 1.2).toFixed(1);

  return (
    <TiltCard
      as="article"
      maxTilt={4}
      style={{
        padding: '22px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: '16px',
      }}
    >
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
          <Badge variant={isDcFast ? 'cyan' : 'purple'}>
            <Zap size={11} />
            <span className="tabular-nums">{formatKw(station.maxPowerCapacityKw || 150)} • {isDcFast ? 'DC Fast' : 'AC Level 2'}</span>
          </Badge>

          <Badge variant={statusBadge.variant} pulse={statusBadge.pulse}>
            {statusBadge.label}
          </Badge>
        </div>

        <h3 style={{ fontSize: '1.16rem', fontWeight: 700, marginBottom: '6px', color: 'var(--text-primary)' }}>
          {station.stationName}
        </h3>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '8px',
            color: 'var(--text-muted)',
            fontSize: '0.84rem',
            marginBottom: '12px',
          }}
        >
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', minWidth: 0 }}>
            <MapPin size={14} color="var(--primary-bright)" style={{ flexShrink: 0 }} />
            <span style={{ textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
              {station.location}
            </span>
          </span>
          <span className="tabular-nums" style={{ display: 'inline-flex', alignItems: 'center', gap: '3px', flexShrink: 0, fontWeight: 600, color: 'var(--text-secondary)', fontSize: '0.78rem' }}>
            <Navigation size={11} color="var(--info)" />
            {distanceKm} km
          </span>
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginBottom: '14px' }}>
          {connectors.map((c) => (
            <Badge key={c} variant="neutral" style={{ fontSize: '0.68rem', padding: '4px 9px' }}>
              {c}
            </Badge>
          ))}
        </div>

        <div className="surface-inset" style={{ padding: '12px 14px', marginBottom: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, letterSpacing: '0.04em' }}>
              CHARGING PORTS
            </span>
            <span
              className="tabular-nums"
              style={{
                fontSize: '0.84rem',
                fontWeight: 700,
                color: isAvailable ? 'var(--success-text)' : isMaintenance ? 'var(--danger-text)' : 'var(--warning-text)',
              }}
            >
              {station.availableChargers} / {station.totalChargers} Available
            </span>
          </div>

          <div style={{ display: 'flex', gap: '5px' }}>
            {Array.from({ length: station.totalChargers || 4 }).map((_, idx) => {
              const isSlotFree = !isMaintenance && idx < (station.availableChargers || 0);
              return (
                <div
                  key={idx}
                  style={{
                    flex: 1,
                    height: '6px',
                    borderRadius: 'var(--radius-pill)',
                    background: isSlotFree ? 'var(--primary-bright)' : 'var(--track-bg)',
                    boxShadow: isSlotFree ? '0 0 8px var(--primary-soft)' : 'none',
                    transition: 'all var(--dur-base) var(--ease-out)',
                  }}
                  title={isSlotFree ? `Port #${idx + 1} Available` : `Port #${idx + 1} Occupied`}
                />
              );
            })}
          </div>
        </div>

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>
              <Gauge size={13} color={loadColor} />
              <span>GRID LOAD</span>
            </span>
            <span className="tabular-nums" style={{ fontSize: '0.78rem', fontWeight: 700, color: loadColor }}>
              {formatKw(station.currentLoadKw)} / {formatKw(station.maxPowerCapacityKw)} ({loadPercentage}%)
            </span>
          </div>

          <div style={{ height: '7px', background: 'var(--track-bg)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
            <div
              style={{
                height: '100%',
                width: `${loadPercentage}%`,
                background: loadColor,
                borderRadius: 'var(--radius-pill)',
                transition: 'width 0.45s var(--ease-out)',
              }}
            />
          </div>
          <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', marginTop: '4px', fontSize: '0.7rem', color: 'var(--text-muted)' }}>
            <span>0 kW</span>
            <span>{loadLabel}</span>
            <span>{formatKw(station.maxPowerCapacityKw)}</span>
          </div>
        </div>
      </div>

      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '10px',
          paddingTop: '14px',
          borderTop: '1px solid var(--border)',
        }}
      >
        <div>
          <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
            Tariff Rate
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.2rem', fontWeight: 800, color: 'var(--text-primary)' }}>
            {formatCurrency(station.pricePerKwh)}
            <span style={{ fontSize: '0.76rem', color: 'var(--text-muted)', fontWeight: 500 }}> / kWh</span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Link
            to={`/feedback?stationId=${station.id}`}
            className="btn-icon"
            aria-label={`Rate or give feedback for ${station.stationName}`}
            title="Rate / Feedback"
          >
            <MessageSquareHeart size={15} />
          </Link>
          {onSelect && (
            <button
              type="button"
              onClick={() => onSelect(station)}
              className="btn-icon"
              aria-label={`Inspect ${station.stationName}`}
              title="View station details"
            >
              <Eye size={15} />
            </button>
          )}
          <Button
            variant={isAvailable ? 'primary' : 'secondary'}
            size="sm"
            disabled={!isAvailable}
            onClick={() => onReserve(station)}
          >
            <Zap size={14} />
            <span>{isAvailable ? 'Reserve Slot' : isMaintenance ? 'Offline' : 'Occupied'}</span>
          </Button>
        </div>
      </div>
    </TiltCard>
  );
};
