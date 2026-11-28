import React, { useState, useEffect } from 'react';
import {
  Server,
  CheckCircle2,
  XCircle,
  RefreshCw,
  ArrowRight,
  Radio,
  Layers,
  ExternalLink,
} from 'lucide-react';
import { eurekaApi, MICROSERVICES } from '../api/eurekaApi';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export const EurekaModal = ({ isOpen, onClose }) => {
  const [healthData, setHealthData] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchEurekaHealth = async () => {
    setLoading(true);
    try {
      const data = await eurekaApi.checkAllServices();
      setHealthData(data);
    } catch (err) {
      console.error('Failed to probe Eureka services', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      fetchEurekaHealth();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      headerVariant="hero"
      icon={
        <div
          style={{
            width: '44px',
            height: '44px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, var(--primary-bright), var(--primary-deep))',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Server size={22} color="#041b10" />
        </div>
      }
      badge={<Badge variant="green">Platform Health</Badge>}
      title="System Services Status"
      subtitle="Live connectivity check for platform APIs and backend services"
      headerActions={
        <Button
          variant="outline"
          size="sm"
          onClick={fetchEurekaHealth}
          loading={loading}
          style={{ borderColor: 'rgba(255,255,255,0.24)', color: '#f8fafc' }}
        >
          {!loading && <RefreshCw size={14} />}
          <span>{loading ? 'Probing...' : 'Re-probe'}</span>
        </Button>
      }
      footer={
        <div style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
            Discovery Console:{' '}
            <a
              href="http://localhost:8761"
              target="_blank"
              rel="noreferrer"
              style={{ color: 'var(--primary)', fontWeight: 700, display: 'inline-flex', alignItems: 'center', gap: '4px' }}
            >
              Open Service Registry <ExternalLink size={12} />
            </a>
          </div>
          <Button variant="primary" onClick={onClose}>
            Close
          </Button>
        </div>
      }
    >
      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px' }}>
          <div className="surface-inset" style={{ padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Connected Services
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.75rem', fontWeight: 800, color: 'var(--text-primary)', marginTop: '4px' }}>
              {healthData ? `${healthData.onlineCount} / ${healthData.totalCount}` : '...'}
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--success-text)', fontWeight: 700, marginTop: '2px' }}>
              {healthData?.allHealthy ? 'All Services Online' : 'Partial Connection'}
            </div>
          </div>

          <div className="surface-inset" style={{ padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Directory Status
            </div>
            <div
              style={{
                fontSize: '1.3rem',
                fontWeight: 800,
                color: healthData?.eurekaRegistered ? 'var(--success-text)' : 'var(--danger-text)',
                marginTop: '6px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '6px',
              }}
            >
              <Radio size={17} />
              <span>{healthData?.eurekaRegistered ? 'ONLINE' : 'OFFLINE MODE'}</span>
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>Checked every 30s</div>
          </div>

          <div className="surface-inset" style={{ padding: '16px', textAlign: 'center' }}>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 700, textTransform: 'uppercase' }}>
              Server Routing
            </div>
            <div className="mono" style={{ fontSize: '1.3rem', fontWeight: 800, color: 'var(--info-text)', marginTop: '6px' }}>
              Auto Balanced
            </div>
            <div style={{ fontSize: '0.74rem', color: 'var(--text-muted)', marginTop: '2px' }}>Single Entry Gateway</div>
          </div>
        </div>

        <div className="feature-dark-panel" style={{ padding: '20px', borderRadius: 'var(--radius-lg)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
            <Layers size={16} color="var(--primary-bright)" />
            <span style={{ fontSize: '0.82rem', fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', color: '#cbd5e1' }}>
              Live System Architecture
            </span>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div style={{ background: 'rgba(16, 224, 122, 0.14)', border: '1px solid rgba(16, 224, 122, 0.4)', padding: '10px 16px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.72rem', color: '#6effb3', fontWeight: 700 }}>Client UI</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>React + Vite</div>
            </div>

            <ArrowRight size={17} color="#94a3b8" />

            <div style={{ background: 'rgba(6, 182, 212, 0.14)', border: '1px solid rgba(6, 182, 212, 0.4)', padding: '10px 16px', borderRadius: '12px', textAlign: 'center' }}>
              <div style={{ fontSize: '0.72rem', color: '#67e8f9', fontWeight: 700 }}>API Gateway</div>
              <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#ffffff' }}>Edge Router</div>
            </div>

            <ArrowRight size={17} color="#94a3b8" />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
              <span className="badge badge-purple">User Service</span>
              <span className="badge badge-green">Station Service</span>
              <span className="badge badge-amber">Booking Service</span>
              <span className="badge badge-cyan">Billing Service</span>
            </div>
          </div>
        </div>

        <div>
          <h3 style={{ fontSize: '1rem', marginBottom: '10px' }}>Service Instance Registry & Health Probes</h3>
          <div className="table-responsive">
            <table className="vg-table">
              <thead>
                <tr>
                  <th>Service Name</th>
                  <th>Category</th>
                  <th>Health Status</th>
                  <th>Latency</th>
                  <th>Instances</th>
                </tr>
              </thead>
              <tbody>
                {(healthData ? healthData.services : MICROSERVICES).map((srv) => {
                  const isUp = srv.status === 'UP';
                  return (
                    <tr key={srv.id}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{srv.name}</div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{srv.description}</div>
                      </td>
                      <td>
                        <Badge variant="neutral">{srv.category}</Badge>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                          {isUp ? (
                            <>
                              <CheckCircle2 size={15} color="var(--success-text)" />
                              <span style={{ color: 'var(--success-text)', fontWeight: 700 }}>ONLINE (UP)</span>
                            </>
                          ) : (
                            <>
                              <XCircle size={15} color="var(--danger-text)" />
                              <span style={{ color: 'var(--danger-text)', fontWeight: 700 }}>OFFLINE</span>
                            </>
                          )}
                        </div>
                      </td>
                      <td className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        {srv.latencyMs !== undefined ? `${srv.latencyMs} ms` : '—'}
                      </td>
                      <td>
                        <Badge variant={isUp ? 'green' : 'red'}>{isUp ? '1 Active' : '0 Nodes'}</Badge>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Modal>
  );
};
