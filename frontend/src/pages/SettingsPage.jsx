import React, { useState } from 'react';
import { Settings, Sun, Moon, Bell, ShieldCheck, Zap } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';

export const SettingsPage = () => {
  const { theme, isDark, toggleTheme } = useTheme();
  const toast = useToast();

  const [autoStopSoc, setAutoStopSoc] = useState(90);
  const [notifyChargeDone, setNotifyChargeDone] = useState(true);
  const [notifyPeakTariff, setNotifyPeakTariff] = useState(true);

  const handleSavePrefs = () => {
    toast.success('Workspace and charging preferences saved.');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <Badge variant="cyan" style={{ marginBottom: '10px' }}>
          <Settings size={12} />
          <span>Workspace Preferences</span>
        </Badge>
        <h1>Settings</h1>
        <p className="page-header-subtitle">
          Customize appearance, charging safety thresholds, and real-time alert preferences.
        </p>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 320px), 1fr))', gap: '20px' }}>
        <div className="card-static" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {isDark ? <Moon size={18} color="var(--secondary-bright)" /> : <Sun size={18} color="var(--accent)" />}
            <h3>Appearance & Theme</h3>
          </div>
          <p style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
            Current active theme: <strong style={{ color: 'var(--text-primary)', textTransform: 'capitalize' }}>{theme}</strong>. Preference is persisted across sessions.
          </p>
          <Button variant="secondary" onClick={toggleTheme} style={{ alignSelf: 'flex-start' }}>
            {isDark ? <Sun size={15} /> : <Moon size={15} />}
            <span>Switch to {isDark ? 'Light' : 'Dark'} Mode</span>
          </Button>
        </div>

        <div className="card-static" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Zap size={18} color="var(--primary-bright)" />
            <h3>Charging Protection</h3>
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem' }}>
            <span style={{ color: 'var(--text-secondary)' }}>Auto-Stop Charge Target</span>
            <strong className="tabular-nums" style={{ color: 'var(--primary-bright)' }}>{autoStopSoc}%</strong>
          </div>
          <input
            type="range"
            min="60"
            max="100"
            step="5"
            value={autoStopSoc}
            onChange={(e) => setAutoStopSoc(Number(e.target.value))}
            className="volt-range-slider"
            aria-label="Auto-Stop Charge Target"
          />
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
            Stopping at 80–90% extends lithium-ion battery longevity on DC fast chargers.
          </div>
        </div>

        <div className="card-static" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Bell size={18} color="var(--accent-bright)" />
            <h3>Notifications</h3>
          </div>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '0.88rem' }}>
            <span>Notify when battery reaches target %</span>
            <input
              type="checkbox"
              checked={notifyChargeDone}
              onChange={(e) => setNotifyChargeDone(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
            />
          </label>

          <label style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', cursor: 'pointer', fontSize: '0.88rem' }}>
            <span>Peak tariff surcharge alerts</span>
            <input
              type="checkbox"
              checked={notifyPeakTariff}
              onChange={(e) => setNotifyPeakTariff(e.target.checked)}
              style={{ width: '18px', height: '18px', accentColor: 'var(--primary)' }}
            />
          </label>

          <Button variant="primary" size="sm" onClick={handleSavePrefs} style={{ alignSelf: 'flex-start', marginTop: '6px' }}>
            <ShieldCheck size={14} />
            <span>Save Preferences</span>
          </Button>
        </div>
      </div>
    </div>
  );
};
