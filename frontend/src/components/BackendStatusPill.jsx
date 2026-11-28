import React, { useEffect } from 'react';
import { Radio } from 'lucide-react';
import { checkGatewayHealth } from '../api/apiClient';

export const BackendStatusPill = ({ isLive, setIsLive, onOpenEureka }) => {
  const performCheck = async () => {
    const res = await checkGatewayHealth();
    setIsLive(res.online);
  };

  useEffect(() => {
    performCheck();
    const interval = setInterval(performCheck, 15000);
    return () => clearInterval(interval);
  }, []);

  return (
    <button
      type="button"
      onClick={onOpenEureka}
      className={`badge ${isLive ? 'badge-green' : 'badge-amber'}`}
      style={{
        cursor: 'pointer',
        padding: '6px 12px',
        fontSize: '0.72rem',
      }}
      title={
        isLive
          ? 'Backend server connected. Click to inspect system services.'
          : 'Offline demo mode active. Click to inspect system services.'
      }
      aria-label={isLive ? 'Server online, open services status' : 'Offline demo mode, open services status'}
    >
      <span
        style={{
          width: '7px',
          height: '7px',
          borderRadius: '50%',
          backgroundColor: isLive ? 'var(--success)' : 'var(--warning)',
          boxShadow: isLive ? '0 0 8px var(--success)' : '0 0 8px var(--warning)',
          animation: 'pulseRing 1.6s infinite ease-in-out',
        }}
      />
      <span>{isLive ? 'Server Live' : 'Offline Mode'}</span>
      <Radio size={12} aria-hidden="true" />
    </button>
  );
};
