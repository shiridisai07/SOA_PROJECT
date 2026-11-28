import React, { useState, useMemo } from 'react';
import { StationCard } from '../components/StationCard';
import { StationDetailModal } from '../components/StationDetailModal';
import { Search, Zap, MapPin, ArrowUpDown } from 'lucide-react';
import { formatKw } from '../utils/formatters';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { StationCardSkeleton } from '../components/ui/Skeleton';

export const StationsPage = ({ stations = [], onReserve }) => {
  const [stationSearch, setStationSearch] = useState('');
  const [stationTypeFilter, setStationTypeFilter] = useState('ALL');
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sortBy, setSortBy] = useState('recommended');
  const [inspectedStation, setInspectedStation] = useState(null);

  const filteredStations = useMemo(() => {
    const query = stationSearch.trim().toLowerCase();
    const list = stations.filter((st) => {
      const matchesSearch =
        !query ||
        (st.stationName || '').toLowerCase().includes(query) ||
        (st.location || '').toLowerCase().includes(query);
      const matchesType = stationTypeFilter === 'ALL' || st.chargerType === stationTypeFilter;
      const matchesAvail = !onlyAvailable || (st.status === 'ACTIVE' && (st.availableChargers || 0) > 0);
      return matchesSearch && matchesType && matchesAvail;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price_asc') return (a.pricePerKwh || 0) - (b.pricePerKwh || 0);
      if (sortBy === 'capacity_desc') return (b.maxPowerCapacityKw || 0) - (a.maxPowerCapacityKw || 0);
      if (sortBy === 'available_desc') return (b.availableChargers || 0) - (a.availableChargers || 0);
      return 0;
    });
  }, [stations, stationSearch, stationTypeFilter, onlyAvailable, sortBy]);

  const activeCount = stations.filter((s) => s.status === 'ACTIVE').length;
  const totalChargers = stations.reduce((acc, s) => acc + (s.totalChargers || 0), 0);
  const availableChargers = stations.reduce((acc, s) => acc + (s.availableChargers || 0), 0);
  const totalKw = stations.reduce((acc, s) => acc + (s.maxPowerCapacityKw || 0), 0);

  const resetFilters = () => {
    setStationSearch('');
    setStationTypeFilter('ALL');
    setOnlyAvailable(false);
    setSortBy('recommended');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div className="cf-studio-header-banner" style={{ padding: '32px' }}>
        <div style={{ position: 'relative', zIndex: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '20px' }}>
          <div>
            <Badge variant="green" pulse style={{ marginBottom: '12px' }}>
              <Zap size={12} />
              <span>Charging Network</span>
            </Badge>
            <h1 style={{ color: '#ffffff', marginBottom: '8px' }}>Charging Stations</h1>
            <p style={{ color: '#dbeafe', maxWidth: '560px' }}>
              Find nearby fast chargers, check available bays in real time, and reserve your charging slot.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <div style={{ background: 'rgba(255, 255, 255, 0.1)', padding: '12px 18px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255, 255, 255, 0.2)', textAlign: 'center', minWidth: '96px' }}>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700, color: '#ffffff' }}>{activeCount}</div>
              <div style={{ fontSize: '0.72rem', color: '#dbeafe', fontWeight: 600 }}>Open Stations</div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.1)', padding: '12px 18px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255, 255, 255, 0.2)', textAlign: 'center', minWidth: '96px' }}>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700, color: '#7dd3fc' }}>
                {availableChargers}/{totalChargers}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#dbeafe', fontWeight: 600 }}>Bays Free</div>
            </div>

            <div style={{ background: 'rgba(255, 255, 255, 0.1)', padding: '12px 18px', borderRadius: 'var(--radius-md)', border: '1px solid rgba(255, 255, 255, 0.2)', textAlign: 'center', minWidth: '108px' }}>
              <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.45rem', fontWeight: 700, color: '#fdba74' }}>
                {formatKw(totalKw)}
              </div>
              <div style={{ fontSize: '0.72rem', color: '#dbeafe', fontWeight: 600 }}>Total Power</div>
            </div>
          </div>
        </div>
      </div>

      <div className="station-toolbar">
        <div className="search-pill" style={{ flex: '1 1 260px', maxWidth: '380px' }}>
          <Search size={15} color="var(--text-muted)" />
          <input
            type="text"
            placeholder="Search by city, highway or hub name..."
            aria-label="Search charging stations"
            value={stationSearch}
            onChange={(e) => setStationSearch(e.target.value)}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <div className="filter-pills">
            {[
              { key: 'ALL', label: `All (${stations.length})` },
              { key: 'DC_FAST', label: 'DC Fast' },
              { key: 'AC_LEVEL_2', label: 'AC Level 2' },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => setStationTypeFilter(key)}
                className={`filter-pill-btn ${stationTypeFilter === key ? 'active' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setOnlyAvailable((v) => !v)}
            className={`badge ${onlyAvailable ? 'badge-green' : 'badge-neutral'}`}
            style={{ cursor: 'pointer', padding: '9px 14px', fontSize: '0.74rem' }}
          >
            Available Only
          </button>

          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <ArrowUpDown size={14} color="var(--text-muted)" />
            <select
              aria-label="Sort charging hubs"
              className="form-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              style={{ width: 'auto', padding: '8px 12px', fontSize: '0.82rem', borderRadius: 'var(--radius-pill)' }}
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="available_desc">Most Ports Free</option>
              <option value="capacity_desc">Highest Power (kW)</option>
              <option value="price_asc">Lowest Tariff (₹/kWh)</option>
            </select>
          </div>
        </div>
      </div>

      {!stations ? (
        <div className="stations-grid">
          <StationCardSkeleton />
          <StationCardSkeleton />
          <StationCardSkeleton />
        </div>
      ) : filteredStations.length === 0 ? (
        <EmptyState
          icon={MapPin}
          title="No Charging Stations Found"
          description="No stations match your active search or filter criteria. Try clearing filters to view all hubs."
          action={
            <Button variant="primary" size="sm" onClick={resetFilters}>
              Reset All Filters
            </Button>
          }
        />
      ) : (
        <div className="stations-grid">
          {filteredStations.map((station) => (
            <StationCard
              key={station.id}
              station={station}
              onReserve={onReserve}
              onSelect={(st) => setInspectedStation(st)}
            />
          ))}
        </div>
      )}

      {inspectedStation && (
        <StationDetailModal
          station={inspectedStation}
          onClose={() => setInspectedStation(null)}
          onReserve={onReserve}
        />
      )}
    </div>
  );
};
