import React, { useRef, useCallback } from 'react';
import clsx from 'clsx';

export const TiltCard = ({
  children,
  className,
  style,
  maxTilt = 6,
  as: Component = 'div',
  ...props
}) => {
  const cardRef = useRef(null);

  const handleMouseMove = useCallback(
    (e) => {
      const el = cardRef.current;
      if (!el) return;
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const rect = el.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const px = (x / rect.width - 0.5) * 2;
      const py = (y / rect.height - 0.5) * 2;

      el.style.setProperty('--mx', `${(x / rect.width) * 100}%`);
      el.style.setProperty('--my', `${(y / rect.height) * 100}%`);
      el.style.transform = `perspective(1000px) rotateX(${(-py * maxTilt).toFixed(2)}deg) rotateY(${(px * maxTilt).toFixed(2)}deg) translate3d(0, -4px, 0)`;
    },
    [maxTilt]
  );

  const handleMouseLeave = useCallback(() => {
    const el = cardRef.current;
    if (!el) return;
    el.style.transform = '';
  }, []);

  return (
    <Component
      ref={cardRef}
      className={clsx('card-elevated card-3d', className)}
      style={style}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      <div className="card-3d-sheen" aria-hidden="true" />
      {children}
    </Component>
  );
};
