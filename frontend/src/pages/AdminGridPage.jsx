import React from 'react';
import { GridLoadMonitor } from '../components/GridLoadMonitor';
import { AdminShellTabs } from '../components/AdminShellTabs';
import { Gauge } from 'lucide-react';
import { Badge } from '../components/ui/Badge';

export const AdminGridPage = ({ stations, onStationUpdated, onRefresh }) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <AdminShellTabs />

      <div>
        <Badge variant="purple" style={{ marginBottom: '10px' }}>
          <Gauge size={12} />
          <span>Operations Overview</span>
        </Badge>
        <h1>Power & Load Overview</h1>
        <p className="page-header-subtitle">
          Monitor how much power each charging station is using and balance load safely across hubs.
        </p>
      </div>

      <GridLoadMonitor
        stations={stations}
        onStationUpdated={onStationUpdated}
        onRefresh={onRefresh}
      />
    </div>
  );
};
