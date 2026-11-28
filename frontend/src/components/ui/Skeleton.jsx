import React from 'react';
import clsx from 'clsx';

export const Skeleton = ({ width = '100%', height = '16px', borderRadius, className, style }) => (
  <div
    aria-hidden="true"
    className={clsx('skeleton', className)}
    style={{ width, height, borderRadius, ...style }}
  />
);

export const StationCardSkeleton = () => (
  <div className="card-static" style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '8px' }}>
      <Skeleton width="120px" height="24px" borderRadius="9999px" />
      <Skeleton width="90px" height="24px" borderRadius="9999px" />
    </div>
    <div>
      <Skeleton width="72%" height="22px" style={{ marginBottom: '8px' }} />
      <Skeleton width="55%" height="14px" />
    </div>
    <Skeleton width="100%" height="62px" borderRadius="14px" />
    <Skeleton width="100%" height="36px" borderRadius="10px" />
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '12px', borderTop: '1px solid var(--border)' }}>
      <Skeleton width="88px" height="28px" />
      <Skeleton width="124px" height="38px" borderRadius="9999px" />
    </div>
  </div>
);
