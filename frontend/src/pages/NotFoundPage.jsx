import React from 'react';
import { Link } from 'react-router-dom';
import { Compass, ArrowLeft, Zap } from 'lucide-react';
import { Badge } from '../components/ui/Badge';

export const NotFoundPage = () => (
  <div style={{ maxWidth: '580px', margin: '56px auto', textAlign: 'center' }}>
    <div className="card-static glow-border" style={{ padding: '48px 32px' }}>
      <div className="empty-state-icon" style={{ marginBottom: '20px' }}>
        <Compass size={30} />
      </div>
      <Badge variant="amber" style={{ marginBottom: '12px' }}>404 • Route Not Found</Badge>
      <h1 style={{ marginBottom: '10px' }}>Page Not Found</h1>
      <p style={{ color: 'var(--text-muted)', marginBottom: '26px' }}>
        The charging corridor or workspace page you requested could not be located. Return to the main dashboard to continue.
      </p>
      <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
        <Link to="/" className="btn btn-primary">
          <ArrowLeft size={16} />
          <span>Back to Home</span>
        </Link>
        <Link to="/stations" className="btn btn-outline">
          <Zap size={16} />
          <span>Charging Stations</span>
        </Link>
      </div>
    </div>
  </div>
);
