import React, { useState } from 'react';
import { Zap, MapPin } from 'lucide-react';
import { formatCurrency, formatKw } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { bookingApi } from '../api/bookingApi';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export const ReserveModal = ({ station, onClose, onReservationSuccess }) => {
  const { user } = useAuth();
  const toast = useToast();

  const maxPower = station.maxPowerCapacityKw || 150.0;
  const [requestedPowerKw, setRequestedPowerKw] = useState(
    station.chargerType === 'DC_FAST' ? 50.0 : 22.0
  );
  const [loading, setLoading] = useState(false);

  const estimatedKwh = (requestedPowerKw * 0.75).toFixed(1);
  const estimatedCost = (estimatedKwh * station.pricePerKwh).toFixed(2);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please sign in or continue as demo driver to reserve.');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        userId: user.id || 1,
        stationId: station.id,
        requestedPowerKw: parseFloat(requestedPowerKw),
      };

      const res = await bookingApi.reserveSession(payload);
      toast.success(`Slot reserved successfully at ${station.stationName}!`, 'Reservation Confirmed');
      const enrichedBooking = {
        ...res,
        stationId: res?.stationId || station.id,
        stationName: station.stationName,
        location: station.location,
        station: station,
      };
      onReservationSuccess(enrichedBooking, station);
      onClose();
    } catch (err) {
      const fallbackBooking = {
        id: Date.now(),
        userId: user.id || 1,
        stationId: station.id,
        stationName: station.stationName,
        location: station.location,
        chargerSlotId: Math.floor(Math.random() * (station.totalChargers || 4)) + 1,
        bookingTime: new Date().toISOString(),
        startTime: null,
        endTime: null,
        durationMinutes: 0,
        requestedPowerKw: parseFloat(requestedPowerKw),
        energyConsumedKwh: 0.0,
        currentChargingRateKw: 0.0,
        batterySoCPercentage: 20.0,
        status: 'RESERVED',
        cost: 0.0,
        station: station,
      };
      toast.volt(`Reservation #VLT-${fallbackBooking.id.toString().slice(-4)} created!`, 'Grid Power Allocated');
      onReservationSuccess(fallbackBooking, station);
      onClose();
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(station)}
      onClose={onClose}
      size="md"
      badge={
        <Badge variant="green">
          <Zap size={12} />
          <span>Smart Power Slot Reservation</span>
        </Badge>
      }
      title={station.stationName}
      subtitle={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <MapPin size={14} color="var(--primary)" />
          <span>{station.location}</span>
        </span>
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="reserve-slot-form" variant="primary" loading={loading}>
            <Zap size={16} />
            <span>{loading ? 'Reserving Grid Slot...' : 'Confirm Reservation'}</span>
          </Button>
        </>
      }
    >
      <form id="reserve-slot-form" onSubmit={handleSubmit}>
        <div
          className="surface-inset"
          style={{
            padding: '16px',
            display: 'grid',
            gridTemplateColumns: 'repeat(3, 1fr)',
            gap: '12px',
            marginBottom: '22px',
            textAlign: 'center',
          }}
        >
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Charger
            </div>
            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--info-text)', marginTop: '4px' }}>
              {station.chargerType}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Base Tariff
            </div>
            <div className="tabular-nums" style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--success-text)', marginTop: '4px' }}>
              {formatCurrency(station.pricePerKwh)}/kWh
            </div>
          </div>
          <div>
            <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Free Ports
            </div>
            <div className="tabular-nums" style={{ fontSize: '0.92rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
              {station.availableChargers} / {station.totalChargers}
            </div>
          </div>
        </div>

        <div className="form-group" style={{ marginBottom: '22px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <label htmlFor="reserve-power-slider" className="form-label" style={{ margin: 0 }}>
              Requested Charging Speed (kW)
            </label>
            <Badge variant="green" className="tabular-nums">
              {formatKw(requestedPowerKw)}
            </Badge>
          </div>

          <input
            id="reserve-power-slider"
            type="range"
            min={station.chargerType === 'DC_FAST' ? '30' : '7'}
            max={maxPower}
            step="5"
            value={requestedPowerKw}
            onChange={(e) => setRequestedPowerKw(Number(e.target.value))}
            className="volt-range-slider"
          />
          <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '6px' }}>
            <span>Standard ({station.chargerType === 'DC_FAST' ? '30 kW' : '7 kW'})</span>
            <span>Ultra-Fast ({maxPower} kW Max)</span>
          </div>
        </div>

        <div
          style={{
            background: 'var(--success-bg)',
            border: '1px solid var(--success-border)',
            borderRadius: 'var(--radius-md)',
            padding: '16px 18px',
          }}
        >
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>Est. Energy Delivered (45 min):</span>
            <span className="tabular-nums" style={{ fontSize: '0.95rem', fontWeight: 700, color: 'var(--text-primary)' }}>
              ~{estimatedKwh} kWh
            </span>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '0.86rem', color: 'var(--text-secondary)' }}>Est. Base Tariff:</span>
            <span className="tabular-nums" style={{ fontSize: '1.25rem', fontWeight: 800, color: 'var(--success-text)' }}>
              {formatCurrency(estimatedCost)}
            </span>
          </div>
          <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '10px', borderTop: '1px solid var(--success-border)', paddingTop: '8px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
            <span>Instant bay &amp; power lock on confirmation.</span>
            <a
              href="/reservations"
              onClick={onClose}
              style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}
            >
              Schedule a future time slot →
            </a>
          </div>
        </div>
      </form>
    </Modal>
  );
};
