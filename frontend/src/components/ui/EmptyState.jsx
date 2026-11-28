import React from 'react';

export const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="empty-state">
    {Icon && (
      <div className="empty-state-icon">
        <Icon size={28} aria-hidden="true" />
      </div>
    )}
    <h3 style={{ fontSize: '1.15rem', marginBottom: '6px', color: 'var(--text-primary)' }}>{title}</h3>
    {description && (
      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', maxWidth: '420px', margin: '0 auto' }}>
        {description}
      </p>
    )}
    {action && <div style={{ marginTop: '18px', display: 'flex', justifyContent: 'center' }}>{action}</div>}
  </div>
);
