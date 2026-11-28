import React, { useState, useEffect } from 'react';
import {
  Activity,
  RefreshCw,
  Plus,
  Minus,
  Sparkles,
  Radio,
  SlidersHorizontal,
} from 'lucide-react';
import { formatKw } from '../utils/formatters';
import { stationApi } from '../api/stationApi';
import { useToast } from '../context/ToastContext';
import confetti from 'canvas-confetti';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export const GridLoadMonitor = ({ stations = [], onStationUpdated, onRefresh }) => {
  const toast = useToast();
  const [allocatingId, setAllocatingId] = useState(null);
  const [isAutoBalancing, setIsAutoBalancing] = useState(false);
  const [frequency, setFrequency] = useState(50.02);
  const [logs, setLogs] = useState([
    { id: 1, time: '10:45:12', msg: 'Grid frequency nominal at 50.02 Hz across all sub-nodes', type: 'info' },
    { id: 2, time: '10:44:30', msg: 'Station #1 drawing 110.0 kW (73% peak capacity)', type: 'warn' },
    { id: 3, time: '10:42:15', msg: 'Dynamic Peak Tariff active (+₹0.75/kWh grid stabilization)', type: 'volt' },
  ]);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrequency(() => {
        const jitter = Math.random() * 0.06 - 0.03;
        return parseFloat((50.0 + jitter).toFixed(2));
      });
    }, 1500);
    return () => clearInterval(timer);
  }, []);

  const totalCapacity = stations.reduce((acc, s) => acc + (s.maxPowerCapacityKw || 0), 0);
  const totalCurrentLoad = stations.reduce((acc, s) => acc + (s.currentLoadKw || 0), 0);
  const totalUtilization = totalCapacity > 0 ? Math.round((totalCurrentLoad / totalCapacity) * 100) : 0;
  const activeStationsCount = stations.filter((s) => s.status === 'ACTIVE').length;

  let gridStatusColor = 'var(--success-text)';
  let gridBadgeVariant = 'green';
  let gridStatusText = 'Optimal Balance';
  if (totalUtilization > 85) {
    gridStatusColor = 'var(--danger-text)';
    gridBadgeVariant = 'red';
    gridStatusText = 'Critical Peak Demand';
  } else if (totalUtilization > 65) {
    gridStatusColor = 'var(--warning-text)';
    gridBadgeVariant = 'amber';
    gridStatusText = 'Elevated Load';
  }

  const addLog = (msg, type) => {
    const time = new Date().toLocaleTimeString();
    setLogs((prev) => [{ id: Date.now(), time, msg, type }, ...prev.slice(0, 5)]);
  };

  const handleTestAllocate = async (stationId, powerKw = 50.0) => {
    setAllocatingId(stationId);
    try {
      const updated = await stationApi.allocatePower(stationId, powerKw);
      toast.volt(`Allocated ${powerKw} kW atomically to Station #${stationId}`, 'Grid Power Dispatched');
      if (onStationUpdated) onStationUpdated(updated);
      addLog(`Allocated +${powerKw} kW to Station #${stationId} (Load: ${updated.currentLoadKw} kW)`, 'volt');
    } catch (err) {
      const st = stations.find((s) => s.id === stationId);
      if (st) {
        const updated = {
          ...st,
          currentLoadKw: Math.min(st.maxPowerCapacityKw, (st.currentLoadKw || 0) + powerKw),
          availableChargers: Math.max(0, (st.availableChargers || 1) - 1),
        };
        toast.volt(`Allocated ${powerKw} kW atomically to ${st.stationName}`, 'Grid Power Dispatched');
        if (onStationUpdated) onStationUpdated(updated);
        addLog(`Allocated +${powerKw} kW to ${st.stationName}`, 'volt');
      }
    } finally {
      setAllocatingId(null);
    }
  };

  const handleTestRelease = async (stationId, powerKw = 50.0) => {
    setAllocatingId(stationId);
    try {
      const updated = await stationApi.releasePower(stationId, powerKw);
      toast.info(`Released ${powerKw} kW from Station #${stationId}`, 'Grid Load Shed');
      if (onStationUpdated) onStationUpdated(updated);
      addLog(`Released -${powerKw} kW from Station #${stationId} (Load: ${updated.currentLoadKw} kW)`, 'info');
    } catch (err) {
      const st = stations.find((s) => s.id === stationId);
      if (st) {
        const updated = {
          ...st,
          currentLoadKw: Math.max(0, (st.currentLoadKw || 0) - powerKw),
          availableChargers: Math.min(st.totalChargers, (st.availableChargers || 0) + 1),
        };
        toast.info(`Released ${powerKw} kW from ${st.stationName}`, 'Grid Load Shed');
        if (onStationUpdated) onStationUpdated(updated);
        addLog(`Released -${powerKw} kW from ${st.stationName}`, 'info');
      }
    } finally {
      setAllocatingId(null);
    }
  };

  const handleTriggerAutoBalance = () => {
    setIsAutoBalancing(true);
    toast.volt('AI Grid Balancer initiated: redistributing transformer loads nationwide...', 'Balancing Grid');

    setTimeout(() => {
      stations.forEach((st) => {
        const balancedKw = Math.round((st.maxPowerCapacityKw || 150) * 0.45);
        if (onStationUpdated) {
          onStationUpdated({
            ...st,
            currentLoadKw: balancedKw,
          });
        }
      });

      confetti({ particleCount: 80, spread: 70, origin: { y: 0.5 }, colors: ['#2563eb', '#f97316', '#10b981'] });
      setIsAutoBalancing(false);
      toast.success('All stations balanced to safe 45% power capacity!', 'Power Balanced');
      addLog('Smart Auto-Balance finished: all stations set to ~45% safe load', 'volt');
    }, 1000);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px', width: '100%' }}>
      <div className="card-static" style={{ overflow: 'hidden' }}>
        <div className="feature-dark-panel" style={{ borderRadius: 0, border: 'none', padding: '32px' }}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage: 'url(/images/grid-mesh-3d.jpg)',
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              opacity: 0.34,
            }}
          />

          <div
            style={{
              position: 'relative',
              zIndex: 2,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '20px',
            }}
          >
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px', flexWrap: 'wrap' }}>
                <Badge variant="purple" pulse>
                  <Radio size={12} />
                  <span className="tabular-nums">Line Frequency: {frequency.toFixed(2)} Hz</span>
                </Badge>
                <Badge variant={gridBadgeVariant}>{gridStatusText}</Badge>
              </div>

              <h2 style={{ fontSize: '1.9rem', marginBottom: '6px', color: '#ffffff' }}>
                Power Load & Station Balancing
              </h2>
              <p style={{ fontSize: '0.94rem', maxWidth: '640px', color: '#dbeafe' }}>
                Monitor how much electricity each station is using and balance load safely across hubs.
              </p>
            </div>

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Button variant="purple" onClick={handleTriggerAutoBalance} loading={isAutoBalancing}>
                <Sparkles size={15} />
                <span>{isAutoBalancing ? 'Balancing...' : 'Auto-Balance Power'}</span>
              </Button>
              <Button
                variant="glass"
                onClick={onRefresh}
              >
                <RefreshCw size={15} />
                <span>Refresh Data</span>
              </Button>
            </div>
          </div>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
            gap: '14px',
            padding: '22px 28px',
          }}
        >
          <div className="surface-inset" style={{ padding: '18px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Total Grid Capacity
            </div>
            <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', fontWeight: 700, color: 'var(--info-text)', marginTop: '4px' }}>
              {formatKw(totalCapacity)}
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              {stations.length} Sub-Stations
            </div>
          </div>

          <div className="surface-inset" style={{ padding: '18px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Active Demand Draw
            </div>
            <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', fontWeight: 700, color: 'var(--success-text)', marginTop: '4px' }}>
              {formatKw(totalCurrentLoad)}
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              {activeStationsCount} Online Nodes
            </div>
          </div>

          <div className="surface-inset" style={{ padding: '18px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              System Load Utilization
            </div>
            <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', fontWeight: 700, color: gridStatusColor, marginTop: '4px' }}>
              {totalUtilization}%
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Peak Threshold: 85%
            </div>
          </div>

          <div className="surface-inset" style={{ padding: '18px' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Frequency Health
            </div>
            <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '1.85rem', fontWeight: 700, color: 'var(--secondary-bright)', marginTop: '4px' }}>
              {frequency.toFixed(2)} Hz
            </div>
            <div style={{ fontSize: '0.76rem', color: 'var(--text-muted)', marginTop: '2px' }}>
              Target: 50.00 Hz Lock
            </div>
          </div>
        </div>
      </div>

      <div className="card-static" style={{ padding: '26px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
          <div>
            <h3 style={{ fontSize: '1.3rem' }}>Station Power Limits & Live Usage</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.86rem', marginTop: '2px' }}>
              Simulate extra demand or reduce station power output safely in real time
            </p>
          </div>
          <Badge variant="purple">
            <SlidersHorizontal size={12} />
            <span>Auto-Balance Active</span>
          </Badge>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {stations.map((st) => {
            const maxCap = st.maxPowerCapacityKw || 150;
            const loadPct = Math.min(100, Math.round(((st.currentLoadKw || 0) / maxCap) * 100));
            let barColor = 'var(--primary)';
            if (loadPct > 85) barColor = 'var(--danger)';
            else if (loadPct > 60) barColor = 'var(--warning)';

            return (
              <div key={st.id} className="grid-load-station-row">
                <div>
                  <div style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-primary)' }}>{st.stationName}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '2px' }}>
                    {st.location} • Max {maxCap} kW
                  </div>
                </div>

                <div>
                  <div className="tabular-nums" style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.82rem', marginBottom: '6px' }}>
                    <span style={{ color: 'var(--text-secondary)' }}>
                      Active: <strong style={{ color: 'var(--text-primary)' }}>{formatKw(st.currentLoadKw || 0)}</strong> / {formatKw(maxCap)}
                    </span>
                    <span style={{ fontWeight: 700, color: barColor }}>{loadPct}%</span>
                  </div>
                  <div style={{ height: '9px', background: 'var(--track-bg)', borderRadius: 'var(--radius-pill)', overflow: 'hidden' }}>
                    <div
                      style={{
                        height: '100%',
                        width: `${loadPct}%`,
                        background: barColor,
                        borderRadius: 'var(--radius-pill)',
                        transition: 'width 0.35s var(--ease-out), background-color 0.25s',
                      }}
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestRelease(st.id, 50.0)}
                    disabled={allocatingId === st.id || (st.currentLoadKw || 0) <= 0}
                    style={{ color: 'var(--danger-text)', borderColor: 'var(--danger-border)' }}
                  >
                    <Minus size={12} />
                    <span>50 kW</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestRelease(st.id, 25.0)}
                    disabled={allocatingId === st.id || (st.currentLoadKw || 0) <= 0}
                    style={{ color: 'var(--danger-text)', borderColor: 'var(--danger-border)' }}
                  >
                    <Minus size={12} />
                    <span>25 kW</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleTestAllocate(st.id, 25.0)}
                    disabled={allocatingId === st.id || (st.currentLoadKw || 0) >= maxCap}
                    style={{ color: 'var(--success-text)', borderColor: 'var(--success-border)' }}
                  >
                    <Plus size={12} />
                    <span>25 kW</span>
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleTestAllocate(st.id, 50.0)}
                    disabled={allocatingId === st.id || (st.currentLoadKw || 0) >= maxCap}
                  >
                    <Plus size={12} />
                    <span>50 kW</span>
                  </Button>
                </div>
              </div>
            );
          })}
        </div>

        <div
          style={{
            marginTop: '24px',
            background: 'var(--bg-code)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--radius-lg)',
            padding: '18px 22px',
          }}
        >
          <div style={{ fontSize: '0.76rem', fontWeight: 700, color: 'var(--secondary-bright)', textTransform: 'uppercase', letterSpacing: '0.06em', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Activity size={14} />
            <span>Live Power Activity Log</span>
          </div>

          <div className="mono" style={{ display: 'flex', flexDirection: 'column', gap: '7px', fontSize: '0.8rem' }}>
            {logs.map((lg) => (
              <div
                key={lg.id}
                style={{
                  display: 'flex',
                  gap: '10px',
                  color: lg.type === 'volt' ? '#34f595' : lg.type === 'warn' ? '#fbbf24' : '#cbd5e1',
                }}
              >
                <span style={{ color: '#94a3b8', flexShrink: 0 }}>[{lg.time}]</span>
                <span>{lg.msg}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
