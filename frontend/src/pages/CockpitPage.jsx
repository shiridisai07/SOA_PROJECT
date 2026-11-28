import React from 'react';
import { LiveSessionTracker } from '../components/LiveSessionTracker';
import { StationCard } from '../components/StationCard';
import { Activity, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';

export const CockpitPage = ({ session, stations, onSessionUpdated, onOpenBill, onReserve }) => {
  const activeStation = session && stations.find((s) => s.id === session.stationId);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '28px', width: '100%' }}>
      <div className="page-header">
        <div>
          <Badge variant="green" pulse style={{ marginBottom: '10px' }}>
            <Activity size={12} />
            <span>Active Session</span>
          </Badge>
          <h1>Live Charge</h1>
          <p className="page-header-subtitle">
            Track your live battery level, charging speed, energy added, and current session cost.
          </p>
        </div>

        <Link to="/stations" className="btn btn-outline">
          <span>Explore All Stations</span>
          <ArrowRight size={15} />
        </Link>
      </div>

      <LiveSessionTracker
        session={session}
        station={activeStation}
        stations={stations}
        onSessionUpdated={onSessionUpdated}
        onOpenBill={onOpenBill}
      />

      {(!session || session.status === 'COMPLETED') && (
        <section>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '18px', flexWrap: 'wrap', gap: '12px' }}>
            <h3>Available Charging Hubs Near You</h3>
            <Link to="/stations" className="btn btn-primary btn-sm">
              <span>View All Stations</span>
              <ArrowRight size={14} />
            </Link>
          </div>

          <div className="stations-grid">
            {stations.slice(0, 3).map((st) => (
              <StationCard key={st.id} station={st} onReserve={onReserve} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
