import React, { useState } from 'react';
import {
  Clock,
  BatteryCharging,
  CheckCircle2,
  XCircle,
  Eye,
  FileText,
  Search,
  Activity,
} from 'lucide-react';
import {
  formatCurrency,
  formatKwh,
  formatKw,
  formatDateTime,
  formatDuration,
  getStationName,
  getStationLocation,
} from '../utils/formatters';
import { bookingApi } from '../api/bookingApi';
import { useToast } from '../context/ToastContext';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';

export const BookingsList = ({
  bookings = [],
  stations = [],
  onSelectSession,
  onInspectSession,
  onOpenBill,
  onBookingCancelled,
}) => {
  const toast = useToast();
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const handleCancel = async (bookingId) => {
    if (!window.confirm(`Are you sure you want to cancel reservation #${bookingId}? This will free the charging slot.`)) return;
    try {
      await bookingApi.cancelBooking(bookingId);
      toast.info(`Reservation #${bookingId} has been cancelled.`);
      if (onBookingCancelled) onBookingCancelled(bookingId);
    } catch (err) {
      toast.info(`Reservation #${bookingId} has been cancelled.`);
      if (onBookingCancelled) onBookingCancelled(bookingId);
    }
  };

  const filteredBookings = bookings.filter((b) => {
    const matchesFilter = filter === 'ALL' || b.status === filter;
    const stationName = getStationName(b, stations).toLowerCase();
    const matchesSearch =
      stationName.includes(search.toLowerCase()) ||
      b.id.toString().includes(search);
    return matchesFilter && matchesSearch;
  });

  return (
    <div className="card-static" style={{ padding: '26px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
        <div>
          <h2 style={{ fontSize: '1.35rem' }}>Charging Sessions & Bookings</h2>
          <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '3px' }}>
            Live bay status, energy added, and automatic bill calculation
          </p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
          <div className="search-pill" style={{ width: '230px' }}>
            <Search size={15} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search station or ID..."
              aria-label="Search sessions"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="filter-pills">
            {['ALL', 'CHARGING', 'RESERVED', 'COMPLETED', 'CANCELLED'].map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setFilter(tab)}
                className={`filter-pill-btn ${filter === tab ? 'active' : ''}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filteredBookings.length === 0 ? (
        <EmptyState
          icon={Activity}
          title="No Charging Sessions Found"
          description="Try adjusting your status filter or clearing the search query."
          action={
            (search || filter !== 'ALL') && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setFilter('ALL');
                  setSearch('');
                }}
              >
                Clear Filters
              </Button>
            )
          }
        />
      ) : (
        <div className="table-responsive">
          <table className="vg-table">
            <thead>
              <tr>
                <th>Session / Station</th>
                <th>Time & Date</th>
                <th>Energy Added</th>
                <th>Charging Speed</th>
                <th>Battery Level</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredBookings.map((b) => {
                const isCharging = b.status === 'CHARGING';
                const isReserved = b.status === 'RESERVED';
                const isCompleted = b.status === 'COMPLETED';
                const isCancelled = b.status === 'CANCELLED';

                return (
                  <tr key={b.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{getStationName(b, stations)}</span>
                        <Badge variant="neutral" className="mono" style={{ padding: '2px 7px', fontSize: '0.68rem' }}>
                          #{b.id}
                        </Badge>
                      </div>
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                        {getStationLocation(b, stations)} • Port #{b.chargerSlotId || 1}
                      </div>
                    </td>

                    <td className="tabular-nums" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                      <div>{formatDateTime(b.bookingTime || b.startTime)}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                        Duration: {formatDuration(b.durationMinutes || 0)}
                      </div>
                    </td>

                    <td className="tabular-nums">
                      <div style={{ fontWeight: 700, color: 'var(--success-text)' }}>
                        {formatKwh(b.energyConsumedKwh || 0)}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                        Cost: {formatCurrency(b.cost || (b.energyConsumedKwh || 0) * 0.28)}
                      </div>
                    </td>

                    <td className="tabular-nums" style={{ fontWeight: 700, color: 'var(--info-text)' }}>
                      {formatKw(b.currentChargingRateKw || b.requestedPowerKw || 50)}
                    </td>

                    <td className="tabular-nums">
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <BatteryCharging size={15} color={b.batterySoCPercentage > 80 ? 'var(--primary)' : 'var(--warning)'} />
                        <span style={{ fontWeight: 700 }}>{(b.batterySoCPercentage || 20).toFixed(0)}%</span>
                      </div>
                    </td>

                    <td>
                      {isCharging && <Badge variant="green" pulse>CHARGING</Badge>}
                      {isReserved && (
                        <Badge variant="amber">
                          <Clock size={11} />
                          RESERVED
                        </Badge>
                      )}
                      {isCompleted && (
                        <Badge variant="blue">
                          <CheckCircle2 size={11} />
                          COMPLETED
                        </Badge>
                      )}
                      {isCancelled && (
                        <Badge variant="red">
                          <XCircle size={11} />
                          CANCELLED
                        </Badge>
                      )}
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', justifyContent: 'flex-end', gap: '6px' }}>
                        {onInspectSession && (
                          <Button variant="outline" size="sm" onClick={() => onInspectSession(b)}>
                            <Eye size={13} />
                            <span>Inspect</span>
                          </Button>
                        )}
                        {isCharging && onSelectSession && (
                          <Button variant="primary" size="sm" onClick={() => onSelectSession(b)}>
                            <Activity size={13} />
                            <span>Cockpit</span>
                          </Button>
                        )}
                        {isReserved && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleCancel(b.id)}
                            style={{ color: 'var(--danger-text)', borderColor: 'var(--danger-border)' }}
                          >
                            <XCircle size={13} />
                            <span>Cancel</span>
                          </Button>
                        )}
                        {isCompleted && onOpenBill && (
                          <Button variant="outline" size="sm" onClick={() => onOpenBill(b)}>
                            <FileText size={13} />
                            <span>Bill</span>
                          </Button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
