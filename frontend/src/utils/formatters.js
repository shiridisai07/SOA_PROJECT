export const formatCurrency = (amount) => {
  if (amount === undefined || amount === null || isNaN(amount)) return '₹0.00';
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
};

export const formatKw = (val) => {
  if (val === undefined || val === null || isNaN(val)) return '0.0 kW';
  return `${Number(val).toFixed(1)} kW`;
};

export const formatKwh = (val) => {
  if (val === undefined || val === null || isNaN(val)) return '0.00 kWh';
  return `${Number(val).toFixed(2)} kWh`;
};

export const formatDateTime = (dateStr) => {
  if (!dateStr) return '—';
  try {
    const d = new Date(dateStr);
    return d.toLocaleString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  } catch {
    return dateStr;
  }
};

export const formatDuration = (minutes) => {
  if (!minutes) return '0 min';
  const hrs = Math.floor(minutes / 60);
  const mins = Math.round(minutes % 60);
  if (hrs > 0) {
    return `${hrs}h ${mins}m`;
  }
  return `${mins}m`;
};

const KNOWN_STATION_META = {
  1: { name: 'Indiranagar Fast Plaza', location: '100ft Road, Bengaluru' },
  11: { name: 'Indiranagar Fast Plaza', location: '100ft Road, Bengaluru' },
  2: { name: 'Whitefield Charge Park', location: 'ITPL Main Road, Bengaluru' },
  3: { name: 'Electronic City Superhub', location: 'Hosur Road, Bengaluru' },
  4: { name: 'Koramangala Eco Bay', location: '80ft Road, Bengaluru' },
  101: { name: 'Vellore Highway Stop', location: 'NH 48 Corridor, Vellore' },
  7: { name: 'Vellore Highway Stop', location: 'NH 48 Corridor, Vellore' },
  102: { name: 'Lonavala Express Point', location: 'Mumbai–Pune Expressway, Mile 45' },
  8: { name: 'Lonavala Express Point', location: 'Mumbai–Pune Expressway, Mile 45' },
  103: { name: 'Neemrana Transit Hub', location: 'Delhi–Jaipur Highway, Neemrana' },
  9: { name: 'Neemrana Transit Hub', location: 'Delhi–Jaipur Highway, Neemrana' },
  104: { name: 'Suryapet Solar Stop', location: 'NH 65 Junction, Suryapet' },
  10: { name: 'Suryapet Solar Stop', location: 'NH 65 Junction, Suryapet' },
};

export const getStationName = (recordOrId, stations = []) => {
  if (recordOrId && typeof recordOrId === 'object') {
    if (recordOrId.stationName) return recordOrId.stationName;
    if (recordOrId.station?.stationName) return recordOrId.station.stationName;
    const stId = recordOrId.stationId;
    const found = stations.find((s) => s.id === stId);
    if (found?.stationName) return found.stationName;
    if (KNOWN_STATION_META[stId]) return KNOWN_STATION_META[stId].name;
    return stId ? `Charging Station #${stId}` : 'Charging Station';
  }
  const found = stations.find((s) => s.id === recordOrId);
  if (found?.stationName) return found.stationName;
  if (KNOWN_STATION_META[recordOrId]) return KNOWN_STATION_META[recordOrId].name;
  return recordOrId ? `Charging Station #${recordOrId}` : 'Charging Station';
};

export const getStationLocation = (record, stations = []) => {
  if (!record || typeof record !== 'object') return 'City Charging Plaza';
  if (record.location) return record.location;
  if (record.station?.location) return record.station.location;
  const found = stations.find((s) => s.id === record.stationId);
  if (found?.location) return found.location;
  if (KNOWN_STATION_META[record.stationId]) return KNOWN_STATION_META[record.stationId].location;
  return 'City Charging Plaza';
};
