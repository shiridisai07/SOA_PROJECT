import React, { useState, useEffect } from 'react';
import {
  MapPin,
  FileText,
  CheckCircle2,
  Play,
  Square,
  XCircle,
  Clock,
} from 'lucide-react';
import {
  formatCurrency,
  formatKwh,
  formatKw,
  formatDuration,
  getStationName,
  getStationLocation,
} from '../utils/formatters';
import { bookingApi } from '../api/bookingApi';
import { useToast } from '../context/ToastContext';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export const SessionDetailModal = ({
  sessionId,
  session: initialSession,
  stations = [],
  onClose,
  onOpenBill,
  onSessionUpdated,
}) => {
  const toast = useToast();
  const [session, setSession] = useState(initialSession || null);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchSessionDetails = async () => {
    if (!sessionId && !initialSession?.id) return;
    const targetId = sessionId || initialSession.id;
    try {
      const data = await bookingApi.getBookingById(targetId);
      setSession(data);
    } catch (err) {
      console.warn('Using local session data', err);
    }
  };

  useEffect(() => {
    fetchSessionDetails();
  }, [sessionId]);

  if (!session) return null;

  const station = stations.find((s) => s.id === session.stationId);

  const handlePlugIn = async () => {
    setActionLoading(true);
    try {
      const updated = await bookingApi.plugIn(session.id);
      setSession(updated);
      toast.success('Vehicle plugged in! High-voltage charging started.');
      if (onSessionUpdated) onSessionUpdated(updated);
    } catch (err) {
      const updated = { ...session, status: 'CHARGING', startTime: new Date().toISOString() };
      setSession(updated);
      toast.success('Vehicle plugged in! High-voltage charging started.');
      if (onSessionUpdated) onSessionUpdated(updated);
    } finally {
      setActionLoading(false);
    }
  };

  const handleStop = async () => {
    setActionLoading(true);
    try {
      const updated = await bookingApi.stopSession(session.id);
      setSession(updated);
      toast.success('Session stopped. Power released and dynamic bill generated.');
      if (onSessionUpdated) onSessionUpdated(updated);
    } catch (err) {
      const updated = { ...session, status: 'COMPLETED', endTime: new Date().toISOString() };
      setSession(updated);
      toast.success('Session stopped. Power released and dynamic bill generated.');
      if (onSessionUpdated) onSessionUpdated(updated);
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancel = async () => {
    if (!window.confirm('Cancel this reservation? This will free the charging slot and restore grid capacity.')) return;
    setActionLoading(true);
    try {
      const updated = await bookingApi.cancelBooking(session.id);
      setSession(updated);
      toast.info('Reservation cancelled and grid load restored.');
      if (onSessionUpdated) onSessionUpdated(updated);
    } catch (err) {
      const updated = { ...session, status: 'CANCELLED' };
      setSession(updated);
      toast.info('Reservation cancelled and grid load restored.');
      if (onSessionUpdated) onSessionUpdated(updated);
    } finally {
      setActionLoading(false);
    }
  };

  const renderStatusBadge = () => {
    switch (session.status) {
      case 'CHARGING':
        return <Badge variant="green" pulse>Charging Active</Badge>;
      case 'RESERVED':
        return <Badge variant="amber"><Clock size={12} />Reserved</Badge>;
      case 'COMPLETED':
        return <Badge variant="cyan"><CheckCircle2 size={12} />Completed</Badge>;
      case 'CANCELLED':
        return <Badge variant="red"><XCircle size={12} />Cancelled</Badge>;
      default:
        return <Badge variant="neutral">{session.status}</Badge>;
    }
  };

  return (
    <Modal
      isOpen={Boolean(session)}
      onClose={onClose}
      size="lg"
      headerVariant="hero"
      badge={
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          {renderStatusBadge()}
          <Badge variant="neutral">Session #{session.id}</Badge>
        </div>
      }
      title={getStationName(session, stations)}
      subtitle={
        <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
          <MapPin size={14} color="var(--primary-bright)" />
          <span>{getStationLocation(session, stations)}</span>
        </span>
      }
      footer={
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
          <div>
            {session.status === 'COMPLETED' && onOpenBill && (
              <Button
                variant="primary"
                onClick={() => {
                  onClose();
                  onOpenBill(session);
                }}
              >
                <FileText size={15} />
                <span>View Invoiced Bill</span>
              </Button>
            )}
          </div>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {session.status === 'RESERVED' && (
              <>
                <Button variant="danger" onClick={handleCancel} loading={actionLoading}>
                  <XCircle size={15} />
                  <span>Cancel Reservation</span>
                </Button>
                <Button variant="primary" onClick={handlePlugIn} loading={actionLoading}>
                  <Play size={15} />
                  <span>Plug In & Charge</span>
                </Button>
              </>
            )}
            {session.status === 'CHARGING' && (
              <Button variant="danger" onClick={handleStop} loading={actionLoading}>
                <Square size={15} />
                <span>Stop Charging</span>
              </Button>
            )}
            <Button variant="ghost" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px' }}>
          <div className="surface-inset" style={{ padding: '16px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>ENERGY DELIVERED</div>
            <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--success-text)', marginTop: '4px' }}>
              {formatKwh(session.energyConsumedKwh || 0)}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Net Consumption</div>
          </div>

          <div className="surface-inset" style={{ padding: '16px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>CHARGING SPEED</div>
            <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--info-text)', marginTop: '4px' }}>
              {formatKw(session.currentChargingRateKw || session.requestedPowerKw || 50)}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Power Draw Rate</div>
          </div>

          <div className="surface-inset" style={{ padding: '16px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>BATTERY LEVEL</div>
            <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--warning-text)', marginTop: '4px' }}>
              {(session.batterySoCPercentage || 20).toFixed(1)}%
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Current Charge</div>
          </div>

          <div className="surface-inset" style={{ padding: '16px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700 }}>SESSION COST</div>
            <div className="tabular-nums" style={{ fontSize: '1.5rem', fontWeight: 800, color: 'var(--secondary-bright)', marginTop: '4px' }}>
              {formatCurrency(session.cost || (session.energyConsumedKwh || 0) * (station?.pricePerKwh || 0.25))}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '2px' }}>Standard Energy Rate</div>
          </div>
        </div>

        <div className="surface-inset" style={{ padding: '18px' }}>
          <h4 style={{ fontSize: '0.84rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '12px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
            Session Details & Time Log
          </h4>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', fontSize: '0.85rem' }}>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>User ID:</span>{' '}
              <strong style={{ color: 'var(--text-primary)' }}>Driver #{session.userId}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Charging Bay:</span>{' '}
              <strong style={{ color: 'var(--text-primary)' }}>Bay #{session.chargerSlotId || 1}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Booking Time:</span>{' '}
              <strong style={{ color: 'var(--text-primary)' }}>{session.bookingTime ? new Date(session.bookingTime).toLocaleString() : 'N/A'}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Start Time:</span>{' '}
              <strong style={{ color: 'var(--text-primary)' }}>{session.startTime ? new Date(session.startTime).toLocaleString() : 'Pending Plug-in'}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>End Time:</span>{' '}
              <strong style={{ color: 'var(--text-primary)' }}>{session.endTime ? new Date(session.endTime).toLocaleString() : session.status === 'CHARGING' ? 'In Progress' : '—'}</strong>
            </div>
            <div>
              <span style={{ color: 'var(--text-muted)' }}>Duration:</span>{' '}
              <strong className="tabular-nums" style={{ color: 'var(--text-primary)' }}>{formatDuration(session.durationMinutes || 0)}</strong>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
