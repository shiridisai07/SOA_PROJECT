import React, { createContext, useContext, useState, useCallback } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, X, Zap } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    ({ title, message, type = 'info', duration = 4200 }) => {
      const id = Date.now() + Math.random().toString(36).substring(2, 9);
      setToasts((prev) => [...prev.slice(-3), { id, title, message, type, duration }]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  const toast = {
    success: (message, title = 'Success') => addToast({ title, message, type: 'success' }),
    error: (message, title = 'Error') => addToast({ title, message, type: 'error' }),
    warn: (message, title = 'Warning') => addToast({ title, message, type: 'warning' }),
    info: (message, title = 'Notice') => addToast({ title, message, type: 'info' }),
    volt: (message, title = 'ChargeFlow Update') => addToast({ title, message, type: 'volt' }),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="toast-stack" role="region" aria-live="polite" aria-label="Notifications">
        {toasts.map((t) => {
          let borderColor = 'var(--info-border)';
          let barColor = 'var(--info)';
          let icon = <Info size={18} color="var(--info)" />;

          if (t.type === 'success' || t.type === 'volt') {
            borderColor = 'var(--primary-border)';
            barColor = 'var(--primary)';
            icon =
              t.type === 'volt' ? (
                <Zap size={18} color="var(--primary-bright)" />
              ) : (
                <CheckCircle2 size={18} color="var(--success-text)" />
              );
          } else if (t.type === 'warning') {
            borderColor = 'var(--warning-border)';
            barColor = 'var(--warning)';
            icon = <AlertTriangle size={18} color="var(--warning)" />;
          } else if (t.type === 'error') {
            borderColor = 'var(--danger-border)';
            barColor = 'var(--danger)';
            icon = <AlertCircle size={18} color="var(--danger)" />;
          }

          return (
            <div key={t.id} className="toast-card" style={{ borderColor }}>
              <div style={{ marginTop: '2px', flexShrink: 0 }}>{icon}</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                {t.title && (
                  <div style={{ fontWeight: 700, fontSize: '0.88rem', marginBottom: '2px', color: 'var(--text-primary)' }}>
                    {t.title}
                  </div>
                )}
                <div style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                  {t.message}
                </div>
              </div>
              <button
                type="button"
                onClick={() => removeToast(t.id)}
                aria-label="Dismiss notification"
                className="btn-icon"
                style={{ width: '28px', height: '28px', flexShrink: 0 }}
              >
                <X size={14} />
              </button>
              {t.duration > 0 && (
                <div
                  className="toast-progress"
                  style={{
                    background: barColor,
                    animationDuration: `${t.duration}ms`,
                  }}
                />
              )}
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return context;
};
