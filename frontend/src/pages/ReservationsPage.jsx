import React, { useState, useEffect, useMemo } from 'react';
import {
  CalendarClock,
  MapPin,
  Zap,
  Clock,
  CheckCircle2,
  XCircle,
  Search,
  RefreshCw,
  ArrowRight,
  Trash2,
  Car,
  ShieldCheck,
  Calendar,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { reservationApi } from '../api/reservationApi';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';
import { formatCurrency } from '../utils/formatters';

const TIME_SLOTS = ['08:00', '10:30', '13:00', '15:30', '18:00', '20:30'];
const DURATIONS = [30, 45, 60, 90];
const CONNECTORS = ['CCS2 Fast DC', 'CCS2 Ultra 150kW', 'Type-2 AC', 'CHAdeMO'];
const VEHICLES = [
  'Tata Nexon EV Max',
  'MG ZS EV',
  'Hyundai Ioniq 5',
  'Mahindra XUV400',
  'BYD Atto 3',
  'Kia EV6',
];

const LOCAL_KEY = 'chargeflow_reservations_cache';

const DEFAULT_SAMPLE_RESERVATIONS = [
  {
    id: 5001,
    reservationCode: 'CF-RES-4102',
    userId: 1,
    userName: 'Rohan Mehta',
    stationId: 1,
    stationName: 'Indiranagar Fast Plaza',
    location: '100ft Road, Bengaluru',
    chargerSlotId: 2,
    vehicleModel: 'Tata Nexon EV Max',
    connectorType: 'CCS2 Fast DC',
    requestedPowerKw: 50,
    scheduledDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    startTime: '10:30',
    durationMinutes: 45,
    estimatedCost: 468.75,
    notes: 'Morning commute top-up',
    status: 'CONFIRMED',
  },
  {
    id: 5002,
    reservationCode: 'CF-RES-4109',
    userId: 1,
    userName: 'Rohan Mehta',
    stationId: 2,
    stationName: 'Whitefield Charge Park',
    location: 'ITPL Main Road, Bengaluru',
    chargerSlotId: 1,
    vehicleModel: 'Hyundai Ioniq 5',
    connectorType: 'CCS2 Ultra 150kW',
    requestedPowerKw: 120,
    scheduledDate: new Date().toISOString().split('T')[0],
    startTime: '18:00',
    durationMinutes: 30,
    estimatedCost: 870.0,
    notes: 'Evening express boost',
    status: 'CONFIRMED',
  },
];

function getStatusVariant(status) {
  switch (status) {
    case 'CONFIRMED':
      return 'cyan';
    case 'CHECKED_IN':
      return 'green';
    case 'COMPLETED':
      return 'purple';
    case 'CANCELLED':
      return 'red';
    default:
      return 'amber';
  }
}

export const ReservationsPage = ({ stations = [], onCheckInToCharge }) => {
  const { user, isAuthenticated, isAdmin } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const today = new Date().toISOString().split('T')[0];

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [backendLive, setBackendLive] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [form, setForm] = useState({
    stationId: stations[0]?.id || 1,
    scheduledDate: today,
    startTime: '10:30',
    durationMinutes: 45,
    connectorType: 'CCS2 Fast DC',
    requestedPowerKw: 50,
    chargerSlotId: 1,
    vehicleModel: user?.vehicle || 'Tata Nexon EV Max',
    notes: '',
  });

  const [rescheduleTarget, setRescheduleTarget] = useState(null);
  const [rescheduleForm, setRescheduleForm] = useState({
    scheduledDate: today,
    startTime: '13:00',
    durationMinutes: 45,
    chargerSlotId: 1,
  });

  useEffect(() => {
    if (stations.length > 0 && !stations.some((s) => Number(s.id) === Number(form.stationId))) {
      setForm((prev) => ({ ...prev, stationId: stations[0].id }));
    }
  }, [stations]);

  const loadReservations = async () => {
    setLoading(true);
    try {
      const data = await reservationApi.getAllReservations();
      if (Array.isArray(data)) {
        setReservations(data);
        setBackendLive(true);
        localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
      }
    } catch (err) {
      setBackendLive(false);
      try {
        const cached = JSON.parse(localStorage.getItem(LOCAL_KEY) || 'null');
        setReservations(Array.isArray(cached) && cached.length > 0 ? cached : DEFAULT_SAMPLE_RESERVATIONS);
      } catch {
        setReservations(DEFAULT_SAMPLE_RESERVATIONS);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, []);

  const selectedStation = useMemo(
    () => stations.find((s) => Number(s.id) === Number(form.stationId)) || stations[0],
    [stations, form.stationId]
  );

  const unitRate = selectedStation?.pricePerKwh > 1 ? selectedStation.pricePerKwh : 12.5;
  const estimatedKwh = Number(((form.requestedPowerKw * form.durationMinutes) / 60).toFixed(1));
  const estimatedCost = Number((estimatedKwh * unitRate).toFixed(2));

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!selectedStation) {
      toast.error('Please pick a charging station first.');
      return;
    }

    setSubmitting(true);
    const payload = {
      userId: user?.id || 1,
      userName: user?.name || 'Guest EV Driver',
      stationId: Number(selectedStation.id),
      stationName: selectedStation.stationName,
      location: selectedStation.location,
      chargerSlotId: Number(form.chargerSlotId),
      vehicleModel: form.vehicleModel,
      connectorType: form.connectorType,
      requestedPowerKw: Number(form.requestedPowerKw),
      scheduledDate: form.scheduledDate,
      startTime: form.startTime,
      durationMinutes: Number(form.durationMinutes),
      estimatedCost,
      notes: form.notes.trim(),
    };

    try {
      const created = await reservationApi.createReservation(payload);
      setReservations((prev) => [created, ...prev]);
      setBackendLive(true);
      toast.success(
        `Bay #${created.chargerSlotId} booked at ${created.stationName} on ${created.scheduledDate} (${created.startTime}).`,
        `Reserved ${created.reservationCode}`
      );
      setForm((prev) => ({ ...prev, notes: '' }));
    } catch (err) {
      const localItem = {
        ...payload,
        id: Date.now(),
        reservationCode: `CF-RES-${Math.floor(1000 + Math.random() * 9000)}`,
        status: 'CONFIRMED',
        createdAt: new Date().toISOString(),
      };
      setReservations((prev) => {
        const next = [localItem, ...prev];
        localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
        return next;
      });
      toast.volt(
        `Saved ${localItem.reservationCode} at ${localItem.stationName} (offline mode).`,
        'Reservation Confirmed'
      );
      setForm((prev) => ({ ...prev, notes: '' }));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (resItem, nextStatus) => {
    try {
      const updated =
        nextStatus === 'CANCELLED'
          ? await reservationApi.cancelReservation(resItem.id)
          : nextStatus === 'CHECKED_IN'
          ? await reservationApi.checkInReservation(resItem.id)
          : await reservationApi.updateStatus(resItem.id, nextStatus);

      setReservations((prev) => prev.map((r) => (r.id === resItem.id ? updated : r)));
      toast.success(`Reservation ${resItem.reservationCode} marked as ${nextStatus}.`);
    } catch {
      setReservations((prev) => {
        const next = prev.map((r) => (r.id === resItem.id ? { ...r, status: nextStatus } : r));
        localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
        return next;
      });
      toast.info(`Updated ${resItem.reservationCode} to ${nextStatus}.`);
    }

    if (nextStatus === 'CHECKED_IN' && onCheckInToCharge && isAuthenticated) {
      const st = stations.find((s) => Number(s.id) === Number(resItem.stationId)) || {
        id: resItem.stationId,
        stationName: resItem.stationName,
        location: resItem.location,
        pricePerKwh: 12.5,
      };
      onCheckInToCharge(
        {
          id: Date.now(),
          userId: resItem.userId || 1,
          stationId: st.id,
          stationName: resItem.stationName,
          location: resItem.location,
          chargerSlotId: resItem.chargerSlotId || 1,
          requestedPowerKw: resItem.requestedPowerKw || 50,
          currentChargingRateKw: resItem.requestedPowerKw || 50,
          batterySoCPercentage: 22.0,
          energyConsumedKwh: 0.2,
          status: 'CHARGING',
          startTime: new Date().toISOString(),
        },
        st
      );
    }
  };

  const handleOpenReschedule = (item) => {
    setRescheduleTarget(item);
    setRescheduleForm({
      scheduledDate: item.scheduledDate || today,
      startTime: item.startTime || '10:30',
      durationMinutes: item.durationMinutes || 45,
      chargerSlotId: item.chargerSlotId || 1,
    });
  };

  const handleSaveReschedule = async (e) => {
    e.preventDefault();
    if (!rescheduleTarget) return;

    try {
      const updated = await reservationApi.rescheduleReservation(rescheduleTarget.id, rescheduleForm);
      setReservations((prev) => prev.map((r) => (r.id === rescheduleTarget.id ? updated : r)));
      toast.success(`Rescheduled ${rescheduleTarget.reservationCode} to ${updated.scheduledDate} at ${updated.startTime}.`);
    } catch {
      setReservations((prev) => {
        const next = prev.map((r) =>
          r.id === rescheduleTarget.id ? { ...r, ...rescheduleForm } : r
        );
        localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
        return next;
      });
      toast.info(`Updated booking time for ${rescheduleTarget.reservationCode}.`);
    }
    setRescheduleTarget(null);
  };

  const handleDelete = async (item) => {
    try {
      await reservationApi.deleteReservation(item.id);
    } catch {
      // keep local cleanup working cleanly
    }
    setReservations((prev) => {
      const next = prev.filter((r) => r.id !== item.id);
      localStorage.setItem(LOCAL_KEY, JSON.stringify(next));
      return next;
    });
    toast.success(`Removed reservation ${item.reservationCode}.`);
  };

  const filtered = reservations.filter((item) => {
    const q = search.toLowerCase();
    const matchesSearch =
      !q ||
      (item.reservationCode || '').toLowerCase().includes(q) ||
      (item.stationName || '').toLowerCase().includes(q) ||
      (item.vehicleModel || '').toLowerCase().includes(q) ||
      (item.userName || '').toLowerCase().includes(q);
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const confirmedCount = reservations.filter((r) => r.status === 'CONFIRMED').length;
  const checkedInCount = reservations.filter((r) => r.status === 'CHECKED_IN').length;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
      <div className="page-header">
        <div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '10px' }}>
            <Badge variant="cyan" pulse>
              <CalendarClock size={12} />
              <span>Advance Slot Reservations</span>
            </Badge>
            <Badge variant={backendLive ? 'green' : 'amber'}>
              <span>{backendLive ? 'Reservation Microservice Live (:8085)' : 'Local Sync Mode'}</span>
            </Badge>
          </div>
          <h1>Charging Bay Reservations</h1>
          <p className="page-header-subtitle">
            Book your exact date, arrival time, and charger bay in advance so there is zero waiting when you arrive.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
          <Button variant="secondary" onClick={loadReservations}>
            <RefreshCw size={15} />
            <span>Refresh List</span>
          </Button>
          {!isAuthenticated && (
            <Button variant="outline" onClick={() => navigate('/login')}>
              <span>Sign In to Sync Account</span>
              <ArrowRight size={15} />
            </Button>
          )}
        </div>
      </div>

      {/* Summary Strip */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
        <div className="surface-inset" style={{ padding: '18px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--text-muted)' }}>
            Total Reservations
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>
            {reservations.length}
          </div>
        </div>
        <div className="surface-inset" style={{ padding: '18px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--info-text)' }}>
            Confirmed Upcoming
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--info-text)', marginTop: '4px' }}>
            {confirmedCount}
          </div>
        </div>
        <div className="surface-inset" style={{ padding: '18px' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', color: 'var(--success-text)' }}>
            Active / Checked-In
          </div>
          <div className="tabular-nums" style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--success-text)', marginTop: '4px' }}>
            {checkedInCount}
          </div>
        </div>
      </div>

      {/* Main Split Grid: Book Form + Reservations List */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 360px), 1fr))', gap: '24px', alignItems: 'start' }}>
        {/* Left: Schedule New Reservation */}
        <form onSubmit={handleCreate} className="card-static" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', marginBottom: '4px' }}>Reserve a Charging Slot</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
              Lock in a fast charger bay for your upcoming trip.
            </p>
          </div>

          <div>
            <label htmlFor="res-station" className="form-label">Select Station</label>
            <select
              id="res-station"
              className="form-select"
              value={form.stationId}
              onChange={(e) => setForm({ ...form, stationId: Number(e.target.value) })}
            >
              {stations.map((st) => (
                <option key={st.id} value={st.id}>
                  {st.stationName} — {st.location}
                </option>
              ))}
            </select>
          </div>

          <div className="grid-2-col" style={{ gap: '12px' }}>
            <div>
              <label htmlFor="res-date" className="form-label">Date</label>
              <input
                id="res-date"
                type="date"
                min={today}
                className="form-input"
                value={form.scheduledDate}
                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label htmlFor="res-bay" className="form-label">Charging Bay</label>
              <select
                id="res-bay"
                className="form-select"
                value={form.chargerSlotId}
                onChange={(e) => setForm({ ...form, chargerSlotId: Number(e.target.value) })}
              >
                {Array.from({ length: selectedStation?.totalChargers || 4 }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    Bay #{num} (Ready)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <span className="form-label">Arrival Time</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px' }}>
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setForm({ ...form, startTime: slot })}
                  className={`filter-pill-btn ${form.startTime === slot ? 'active' : ''}`}
                  style={{ border: '1px solid var(--border)', textAlign: 'center', fontWeight: 600 }}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <span className="form-label">Duration</span>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '8px' }}>
              {DURATIONS.map((mins) => (
                <button
                  key={mins}
                  type="button"
                  onClick={() => setForm({ ...form, durationMinutes: mins })}
                  className={`filter-pill-btn ${form.durationMinutes === mins ? 'active' : ''}`}
                  style={{ border: '1px solid var(--border)', textAlign: 'center', fontWeight: 600 }}
                >
                  {mins}m
                </button>
              ))}
            </div>
          </div>

          <div className="grid-2-col" style={{ gap: '12px' }}>
            <div>
              <label htmlFor="res-connector" className="form-label">Connector</label>
              <select
                id="res-connector"
                className="form-select"
                value={form.connectorType}
                onChange={(e) => setForm({ ...form, connectorType: e.target.value })}
              >
                {CONNECTORS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="res-power" className="form-label">Charging Speed (kW)</label>
              <select
                id="res-power"
                className="form-select"
                value={form.requestedPowerKw}
                onChange={(e) => setForm({ ...form, requestedPowerKw: Number(e.target.value) })}
              >
                <option value={22}>22 kW AC</option>
                <option value={50}>50 kW Fast DC</option>
                <option value={120}>120 kW Superfast</option>
                <option value={150}>150 kW Hypercharge</option>
              </select>
            </div>
          </div>

          <div>
            <label htmlFor="res-vehicle" className="form-label">Vehicle Model</label>
            <select
              id="res-vehicle"
              className="form-select"
              value={form.vehicleModel}
              onChange={(e) => setForm({ ...form, vehicleModel: e.target.value })}
            >
              {VEHICLES.map((v) => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="res-notes" className="form-label">Driver Notes (Optional)</label>
            <input
              id="res-notes"
              type="text"
              className="form-input"
              placeholder="e.g. Need ADA accessible bay or quick coffee break"
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </div>

          <div className="surface-inset" style={{ padding: '14px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
                Estimated Session
              </div>
              <div className="tabular-nums" style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '2px' }}>
                ~{estimatedKwh} kWh @ ₹{unitRate}/kWh
              </div>
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, color: 'var(--primary)' }}>
              ₹{estimatedCost.toFixed(2)}
            </div>
          </div>

          <Button type="submit" variant="primary" size="lg" loading={submitting} style={{ width: '100%' }}>
            <CalendarClock size={17} />
            <span>{submitting ? 'Confirming Reservation...' : 'Confirm Bay Reservation'}</span>
          </Button>
        </form>

        {/* Right: Upcoming & Managed Reservations */}
        <div className="card-static" style={{ padding: '26px', display: 'flex', flexDirection: 'column', gap: '18px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <h2 style={{ fontSize: '1.3rem' }}>
                {isAdmin ? 'All Scheduled Reservations' : 'Your Scheduled Reservations'}
              </h2>
              <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)' }}>
                Manage upcoming arrival windows, reschedule slots, or check in at the station.
              </p>
            </div>

            <div className="search-pill" style={{ width: '230px' }}>
              <Search size={15} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Search code or station..."
                aria-label="Search reservations"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-pills">
            {['ALL', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED'].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`filter-pill-btn ${statusFilter === st ? 'active' : ''}`}
              >
                {st.replace('_', ' ')}
              </button>
            ))}
          </div>

          {loading ? (
            <div style={{ padding: '28px', textAlign: 'center', color: 'var(--text-muted)' }}>
              Loading reservations...
            </div>
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={Calendar}
              title="No Reservations Found"
              description="Create your first scheduled bay booking on the left or clear your filters."
            />
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {filtered.map((item) => (
                <div
                  key={item.id}
                  className="surface-inset"
                  style={{
                    padding: '16px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    borderLeft: `4px solid ${
                      item.status === 'CONFIRMED'
                        ? 'var(--primary)'
                        : item.status === 'CHECKED_IN'
                        ? 'var(--success)'
                        : item.status === 'CANCELLED'
                        ? 'var(--danger)'
                        : 'var(--secondary)'
                    }`,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                        <span className="mono" style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--primary)' }}>
                          {item.reservationCode}
                        </span>
                        <Badge variant={getStatusVariant(item.status)}>
                          {item.status?.replace('_', ' ')}
                        </Badge>
                      </div>
                      <div style={{ fontSize: '1.02rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '4px' }}>
                        {item.stationName}
                      </div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
                        <MapPin size={13} />
                        <span>{item.location || 'ChargeFlow Hub'}</span>
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div className="tabular-nums" style={{ fontSize: '1.1rem', fontWeight: 800, color: 'var(--text-primary)' }}>
                        ₹{Number(item.estimatedCost || 0).toFixed(2)}
                      </div>
                      <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)' }}>
                        Bay #{item.chargerSlotId || 1} • {item.requestedPowerKw || 50} kW
                      </div>
                    </div>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '14px', fontSize: '0.82rem', color: 'var(--text-secondary)' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Calendar size={13} color="var(--primary)" />
                      <strong>{item.scheduledDate}</strong>
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Clock size={13} color="var(--primary)" />
                      <strong>{item.startTime}</strong> ({item.durationMinutes} min)
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <Car size={13} color="var(--secondary)" />
                      <span>{item.vehicleModel} • {item.connectorType}</span>
                    </span>
                    {isAdmin && (
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                        <ShieldCheck size={13} color="var(--success)" />
                        <span>Driver: {item.userName}</span>
                      </span>
                    )}
                  </div>

                  {item.notes && (
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                      “{item.notes}”
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', paddingTop: '6px', borderTop: '1px solid var(--border)' }}>
                    {item.status === 'CONFIRMED' && (
                      <>
                        <Button size="sm" variant="primary" onClick={() => handleStatusChange(item, 'CHECKED_IN')}>
                          <Zap size={13} />
                          <span>Check In &amp; Charge</span>
                        </Button>
                        <Button size="sm" variant="outline" onClick={() => handleOpenReschedule(item)}>
                          <Clock size={13} />
                          <span>Reschedule</span>
                        </Button>
                        <Button size="sm" variant="danger" onClick={() => handleStatusChange(item, 'CANCELLED')}>
                          <XCircle size={13} />
                          <span>Cancel</span>
                        </Button>
                      </>
                    )}
                    {item.status === 'CHECKED_IN' && (
                      <Button size="sm" variant="gradient" onClick={() => handleStatusChange(item, 'COMPLETED')}>
                        <CheckCircle2 size={13} />
                        <span>Mark Completed</span>
                      </Button>
                    )}
                    {(isAdmin || item.status === 'CANCELLED' || item.status === 'COMPLETED') && (
                      <Button size="sm" variant="ghost" onClick={() => handleDelete(item)}>
                        <Trash2 size={13} />
                        <span>Remove</span>
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <Modal
          isOpen={Boolean(rescheduleTarget)}
          onClose={() => setRescheduleTarget(null)}
          size="sm"
          title={`Reschedule ${rescheduleTarget.reservationCode}`}
          subtitle={rescheduleTarget.stationName}
          footer={
            <>
              <Button variant="ghost" onClick={() => setRescheduleTarget(null)}>Cancel</Button>
              <Button type="submit" form="reschedule-form" variant="primary">Save New Slot</Button>
            </>
          }
        >
          <form id="reschedule-form" onSubmit={handleSaveReschedule} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            <div>
              <label htmlFor="resched-date" className="form-label">New Date</label>
              <input
                id="resched-date"
                type="date"
                min={today}
                className="form-input"
                value={rescheduleForm.scheduledDate}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, scheduledDate: e.target.value })}
                required
              />
            </div>
            <div>
              <label htmlFor="resched-time" className="form-label">New Arrival Time</label>
              <select
                id="resched-time"
                className="form-select"
                value={rescheduleForm.startTime}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, startTime: e.target.value })}
              >
                {TIME_SLOTS.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="resched-duration" className="form-label">Duration</label>
              <select
                id="resched-duration"
                className="form-select"
                value={rescheduleForm.durationMinutes}
                onChange={(e) => setRescheduleForm({ ...rescheduleForm, durationMinutes: Number(e.target.value) })}
              >
                {DURATIONS.map((d) => (
                  <option key={d} value={d}>{d} minutes</option>
                ))}
              </select>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
};
