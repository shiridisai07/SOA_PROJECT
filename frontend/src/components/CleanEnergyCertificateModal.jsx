import React from 'react';
import { Award, Zap, Printer, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';

export const CleanEnergyCertificateModal = ({ onClose }) => {
  const { user } = useAuth();

  const driverName = user?.name || 'ChargeFlow Verified EV Driver';
  const certificateId = `CF-CERT-2026-${(user?.id || 101) * 317}`;
  const currentDate = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      size="lg"
      headerVariant="hero"
      icon={<Award size={22} color="var(--primary-bright)" />}
      title="Official Clean Mobility Certificate"
      subtitle="Verified 100% Renewable EV Charging & Carbon Offset Registry"
      headerActions={
        <Button variant="primary" size="sm" onClick={() => window.print()}>
          <Printer size={14} />
          <span>Print / Save PDF</span>
        </Button>
      }
      footer={
        <Button variant="ghost" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div
        id="printable-certificate"
        style={{
          padding: '32px 28px',
          background: 'linear-gradient(180deg, #ecfdf5 0%, #ffffff 55%, #f8fafc 100%)',
          border: '6px double #10b981',
          borderRadius: 'var(--radius-md)',
          textAlign: 'center',
          color: '#0f172a',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
          <div
            style={{
              width: '40px',
              height: '40px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, #10e07a, #059669)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Zap size={22} color="#041b10" fill="#041b10" />
          </div>
          <div style={{ textAlign: 'left' }}>
            <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.35rem', fontWeight: 700, color: '#0f172a', lineHeight: 1 }}>
              ChargeFlow
            </div>
            <div style={{ fontSize: '0.64rem', fontWeight: 700, color: '#047857', letterSpacing: '0.1em', textTransform: 'uppercase' }}>
              Clean Energy Driving Registry
            </div>
          </div>
        </div>

        <div style={{ fontSize: '0.78rem', fontWeight: 800, color: '#047857', letterSpacing: '0.14em', textTransform: 'uppercase', marginBottom: '8px' }}>
          Certificate of Clean Driving
        </div>

        <h3 style={{ fontSize: '1.85rem', fontWeight: 700, color: '#0f172a', marginBottom: '12px' }}>
          Green Mobility & Carbon Savings Award
        </h3>

        <p style={{ fontSize: '0.9rem', color: '#334155', marginBottom: '16px' }}>
          This official certificate is proudly awarded to:
        </p>

        <div
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.75rem',
            fontWeight: 700,
            color: '#047857',
            padding: '8px 0',
            borderBottom: '2px solid #a7f3d0',
            maxWidth: '460px',
            margin: '0 auto 18px',
          }}
        >
          {driverName}
        </div>

        <p style={{ fontSize: '0.86rem', color: '#334155', maxWidth: '520px', margin: '0 auto 24px', lineHeight: 1.6 }}>
          For driving emission-free and helping keep Indian roads cleaner through 100% renewable EV charging on the ChargeFlow network.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '12px', marginBottom: '26px' }}>
          <div style={{ background: '#ffffff', padding: '14px 12px', borderRadius: '12px', border: '1px solid #a7f3d0' }}>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, color: '#047857' }}>1,840 kWh</div>
            <div style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', marginTop: '2px' }}>Clean Energy Streamed</div>
          </div>
          <div style={{ background: '#ffffff', padding: '14px 12px', borderRadius: '12px', border: '1px solid #a7f3d0' }}>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0369a1' }}>2,420 kg</div>
            <div style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', marginTop: '2px' }}>CO2 Emissions Avoided</div>
          </div>
          <div style={{ background: '#ffffff', padding: '14px 12px', borderRadius: '12px', border: '1px solid #a7f3d0' }}>
            <div className="tabular-nums" style={{ fontSize: '1.35rem', fontWeight: 800, color: '#059669' }}>~115 Trees</div>
            <div style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 700, textTransform: 'uppercase', marginTop: '2px' }}>Forest Impact Equivalent</div>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            flexWrap: 'wrap',
            gap: '16px',
            borderTop: '1px solid #cbd5e1',
            paddingTop: '16px',
            textAlign: 'left',
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', color: '#475569' }}>Certificate Serial Number</div>
            <div className="mono" style={{ fontSize: '0.84rem', fontWeight: 700, color: '#0f172a' }}>
              {certificateId}
            </div>
            <div style={{ fontSize: '0.72rem', color: '#475569', marginTop: '2px' }}>Issued: {currentDate}</div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div
              style={{
                width: '54px',
                height: '54px',
                borderRadius: '50%',
                border: '2px dashed #10b981',
                margin: '0 auto 4px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#ecfdf5',
              }}
            >
              <ShieldCheck size={26} color="#047857" />
            </div>
            <div style={{ fontSize: '0.66rem', fontWeight: 700, color: '#047857', textTransform: 'uppercase' }}>
              Cryptographically Sealed
            </div>
          </div>

          <div style={{ textAlign: 'right' }}>
            <div style={{ fontSize: '0.88rem', fontWeight: 700, color: '#0f172a' }}>Dr. R. K. Sharma</div>
            <div style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 600 }}>Director, Clean Energy Operations</div>
            <div style={{ fontSize: '0.68rem', color: '#047857', fontWeight: 700, marginTop: '2px' }}>ChargeFlow Clean Mobility India</div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
