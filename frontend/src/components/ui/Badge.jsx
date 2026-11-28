import React from 'react';
import clsx from 'clsx';

export const Badge = ({
  variant = 'green',
  pulse = false,
  className,
  children,
  ...props
}) => {
  return (
    <span className={clsx('badge', `badge-${variant}`, className)} {...props}>
      {pulse && <span className="live-dot" aria-hidden="true" />}
      {children}
    </span>
  );
};
