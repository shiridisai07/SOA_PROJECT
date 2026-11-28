import React, { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import clsx from 'clsx';

let activeModalCount = 0;

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export const Modal = ({
  isOpen = true,
  onClose,
  size = 'md',
  title,
  subtitle,
  badge,
  icon,
  headerActions,
  headerVariant = 'default',
  footer,
  children,
  ariaLabel,
  bodyClassName,
  dialogClassName,
}) => {
  const dialogRef = useRef(null);
  const previousFocusRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;

    previousFocusRef.current = document.activeElement;
    activeModalCount += 1;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const focusTimer = requestAnimationFrame(() => {
      const container = dialogRef.current;
      if (!container) return;
      const focusables = container.querySelectorAll(FOCUSABLE_SELECTOR);
      if (focusables.length > 0) {
        focusables[0].focus();
      } else {
        container.focus();
      }
    });

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        if (onClose) onClose();
        return;
      }

      if (e.key === 'Tab' && dialogRef.current) {
        const focusables = Array.from(dialogRef.current.querySelectorAll(FOCUSABLE_SELECTOR));
        if (focusables.length === 0) {
          e.preventDefault();
          return;
        }
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey) {
          if (document.activeElement === first || !dialogRef.current.contains(document.activeElement)) {
            e.preventDefault();
            last.focus();
          }
        } else if (document.activeElement === last || !dialogRef.current.contains(document.activeElement)) {
          e.preventDefault();
          first.focus();
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      cancelAnimationFrame(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
      activeModalCount = Math.max(0, activeModalCount - 1);
      if (activeModalCount === 0) {
        document.body.style.overflow = prevOverflow;
      }
      if (previousFocusRef.current && typeof previousFocusRef.current.focus === 'function') {
        previousFocusRef.current.focus();
      }
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizeClass =
    size === 'sm'
      ? 'modal-dialog-sm'
      : size === 'lg'
      ? 'modal-dialog-lg'
      : size === 'xl'
      ? 'modal-dialog-xl'
      : 'modal-dialog-md';

  return (
    <div
      className="modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label={ariaLabel || (typeof title === 'string' ? title : 'Dialog')}
        tabIndex={-1}
        className={clsx('modal-dialog', sizeClass, dialogClassName)}
        onClick={(e) => e.stopPropagation()}
      >
        {(title || badge || headerActions) && (
          <div
            className={clsx(
              'modal-header',
              headerVariant === 'hero' && 'modal-header-hero'
            )}
          >
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: '12px', minWidth: 0, flex: 1 }}>
              {icon && <div style={{ flexShrink: 0 }}>{icon}</div>}
              <div style={{ minWidth: 0, flex: 1 }}>
                {badge && <div style={{ marginBottom: '6px' }}>{badge}</div>}
                {title && (
                  <h2 style={{ fontSize: '1.3rem', fontWeight: 700, margin: 0 }}>
                    {title}
                  </h2>
                )}
                {subtitle && (
                  <div
                    style={{
                      fontSize: '0.84rem',
                      color: headerVariant === 'hero' ? '#cbd5e1' : 'var(--text-muted)',
                      marginTop: '4px',
                    }}
                  >
                    {subtitle}
                  </div>
                )}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
              {headerActions}
              {onClose && (
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close modal"
                  className="btn-icon"
                  style={
                    headerVariant === 'hero'
                      ? {
                          background: 'rgba(255, 255, 255, 0.12)',
                          borderColor: 'rgba(255, 255, 255, 0.2)',
                          color: '#f8fafc',
                        }
                      : undefined
                  }
                >
                  <X size={18} />
                </button>
              )}
            </div>
          </div>
        )}

        <div className={clsx('modal-body', bodyClassName)}>{children}</div>

        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
};
