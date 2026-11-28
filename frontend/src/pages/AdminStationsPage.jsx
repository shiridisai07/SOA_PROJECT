import React from 'react';
import { StationManagement } from '../components/StationManagement';
import { AdminShellTabs } from '../components/AdminShellTabs';
import { Sliders } from 'lucide-react';
import { Badge } from '../components/ui/Badge';

export const AdminStationsPage = ({
  stations,
  onAddNew,
  onEdit,
  onInspect,
  onStationDeleted,
  onStationUpdated,
  onDeployStation2,
}) => {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <AdminShellTabs />

      <div>
        <Badge variant="purple" style={{ marginBottom: '10px' }}>
          <Sliders size={12} />
          <span>Station Operations</span>
        </Badge>
        <h1>Charging Stations</h1>
        <p className="page-header-subtitle">
          Add new charging locations, set unit electricity rates, and check charger health.
        </p>
      </div>

      <StationManagement
        stations={stations}
        onAddNew={onAddNew}
        onEdit={onEdit}
        onInspect={onInspect}
        onStationDeleted={onStationDeleted}
        onStationUpdated={onStationUpdated}
        onDeployStation2={onDeployStation2}
      />
    </div>
  );
};
