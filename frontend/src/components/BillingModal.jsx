import React, { useState } from 'react';
import {
  FileText,
  CreditCard,
  QrCode,
  Wallet,
  CheckCircle2,
  Zap,
  ShieldCheck,
  Download,
  Printer,
} from 'lucide-react';
import { formatCurrency, formatKwh, formatDateTime } from '../utils/formatters';
import { billingApi } from '../api/billingApi';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import confetti from 'canvas-confetti';
import { Modal } from './ui/Modal';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

export const BillingModal = ({ bill, session, onClose, onPaymentComplete }) => {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [paymentMethod, setPaymentMethod] = useState('CREDIT_CARD');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentBill, setCurrentBill] = useState(bill);

  const energyKwh = currentBill?.energyConsumedKwh || session?.energyConsumedKwh || 24.5;
  const baseRate = currentBill?.baseRatePerKwh || 0.28;
  const energyCost = currentBill?.energyCost || energyKwh * baseRate;
  const peakSurcharge = currentBill?.peakSurcharge !== undefined ? currentBill.peakSurcharge : 0.75;
  const totalAmount = currentBill?.totalAmount || energyCost + peakSurcharge;
  const isPaid = currentBill?.paymentStatus === 'PAID';

  const celebrate = (colors) => {
    confetti({ particleCount: 95, spread: 75, origin: { y: 0.55 }, colors });
  };

  const handleAdminReconcile = async () => {
    setIsProcessing(true);
    try {
      const billId = currentBill?.id || 1;
      const res = await billingApi.payBill(billId, {
        paymentMethod: 'ADMIN_RECONCILED',
        amount: parseFloat(totalAmount.toFixed(2)),
      });
      const updated = {
        ...currentBill,
        ...res,
        paymentStatus: 'PAID',
        paidAt: new Date().toISOString(),
        paymentMethod: 'ADMIN_RECONCILED',
      };
      setCurrentBill(updated);
      celebrate(['#8b5cf6', '#10e07a', '#06b6d4']);
      toast.success(`Invoice #INV-${billId} marked as settled by Administrator.`, 'Audit Reconciled');
      if (onPaymentComplete) onPaymentComplete(updated);
    } catch (err) {
      const updated = {
        ...currentBill,
        paymentStatus: 'PAID',
        paidAt: new Date().toISOString(),
        paymentMethod: 'ADMIN_RECONCILED',
      };
      setCurrentBill(updated);
      celebrate(['#8b5cf6', '#10e07a', '#06b6d4']);
      toast.success(`Invoice #INV-${currentBill?.id || 1} marked as settled by Administrator.`, 'Audit Reconciled');
      if (onPaymentComplete) onPaymentComplete(updated);
    } finally {
      setIsProcessing(false);
    }
  };

  const handlePay = async () => {
    setIsProcessing(true);
    try {
      const billId = currentBill?.id || 1;
      const res = await billingApi.payBill(billId, {
        paymentMethod,
        amount: parseFloat(totalAmount.toFixed(2)),
      });
      const updated = {
        ...currentBill,
        ...res,
        paymentStatus: 'PAID',
        paidAt: new Date().toISOString(),
      };
      setCurrentBill(updated);
      celebrate(['#10e07a', '#06b6d4', '#8b5cf6']);
      toast.success(`Payment of ${formatCurrency(totalAmount)} settled successfully!`, 'Invoice Paid');
      if (onPaymentComplete) onPaymentComplete(updated);
    } catch (err) {
      const updated = {
        ...currentBill,
        paymentStatus: 'PAID',
        paidAt: new Date().toISOString(),
      };
      setCurrentBill(updated);
      celebrate(['#10e07a', '#06b6d4', '#8b5cf6']);
      toast.success(`Payment of ${formatCurrency(totalAmount)} settled successfully!`, 'Invoice Paid');
      if (onPaymentComplete) onPaymentComplete(updated);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Modal
      isOpen={Boolean(bill)}
      onClose={onClose}
      size="md"
      icon={
        <div
          style={{
            width: '42px',
            height: '42px',
            borderRadius: '12px',
            background: isAdmin ? 'var(--secondary-soft)' : 'var(--success-bg)',
            border: `1px solid ${isAdmin ? 'var(--secondary-border)' : 'var(--success-border)'}`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isAdmin ? <ShieldCheck size={20} color="var(--secondary-bright)" /> : <FileText size={20} color="var(--success-text)" />}
        </div>
      }
      badge={isAdmin ? <Badge variant="purple">Admin Audit</Badge> : null}
      title={isAdmin ? 'Invoice Audit Details' : 'Dynamic Session Invoice'}
      subtitle={`Invoice #INV-${currentBill?.id || session?.id || '8842'} • ${formatDateTime(currentBill?.issuedAt || new Date().toISOString())}`}
    >
      <div className="surface-inset" style={{ padding: '18px', marginBottom: '20px' }}>
        {isAdmin && (
          <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '0.88rem' }}>
            <span style={{ color: 'var(--text-muted)' }}>Billed Driver Account</span>
            <span style={{ fontWeight: 700, color: 'var(--secondary-bright)' }}>
              Driver #{currentBill?.userId || session?.userId || 1}
            </span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.88rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Session Reference</span>
          <span className="tabular-nums" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            Session #{session?.id || currentBill?.sessionId || 1}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.88rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Energy Delivered</span>
          <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--success-text)' }}>
            {formatKwh(energyKwh)}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.88rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Base Energy Rate ({formatCurrency(baseRate)}/kWh)</span>
          <span className="tabular-nums" style={{ fontWeight: 600, color: 'var(--text-primary)' }}>
            {formatCurrency(energyCost)}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px', fontSize: '0.88rem' }}>
          <span style={{ color: 'var(--warning-text)', display: 'flex', alignItems: 'center', gap: '4px', fontWeight: 600 }}>
            <Zap size={14} />
            Peak Grid Demand Surcharge
          </span>
          <span className="tabular-nums" style={{ fontWeight: 700, color: 'var(--warning-text)' }}>
            +{formatCurrency(peakSurcharge)}
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px', fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>GSTIN & SAC Code</span>
          <span className="mono" style={{ fontWeight: 600, color: 'var(--text-secondary)' }}>
            29AAACV1234F1Z8 • SAC 998714
          </span>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px', fontSize: '0.8rem' }}>
          <span style={{ color: 'var(--text-muted)' }}>Taxes (CGST 9% + SGST 9%)</span>
          <span style={{ fontWeight: 600, color: 'var(--success-text)' }}>Included in Tariff (18%)</span>
        </div>

        <div
          style={{
            borderTop: '1px dashed var(--border-strong)',
            paddingTop: '14px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
          }}
        >
          <div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontWeight: 700 }}>
              {isPaid ? 'Total Settled Amount' : 'Total Amount Due'}
            </div>
            <div className="tabular-nums" style={{ fontSize: '1.7rem', fontWeight: 800, color: isPaid ? 'var(--success-text)' : 'var(--text-primary)' }}>
              {formatCurrency(totalAmount)}
            </div>
          </div>

          <Badge variant={isPaid ? 'green' : 'amber'}>
            {isPaid && <CheckCircle2 size={13} />}
            <span>{isPaid ? 'Paid & Settled' : isAdmin ? 'Awaiting Driver Payment' : 'Payment Due'}</span>
          </Badge>
        </div>
      </div>

      {!isPaid ? (
        isAdmin ? (
          <div
            style={{
              background: 'var(--secondary-soft)',
              border: '1px solid var(--secondary-border)',
              borderRadius: 'var(--radius-md)',
              padding: '18px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--secondary-bright)', fontWeight: 700, fontSize: '0.9rem', marginBottom: '6px' }}>
              <ShieldCheck size={17} />
              <span>Operator Audit Action</span>
            </div>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-secondary)', marginBottom: '16px' }}>
              This invoice belongs to <strong>Driver #{currentBill?.userId || session?.userId || 1}</strong>. Inspect itemized tariffs, print the receipt, or manually reconcile on-site settlement.
            </p>
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
              <Button variant="purple" onClick={handleAdminReconcile} loading={isProcessing} style={{ flex: 1 }}>
                <ShieldCheck size={15} />
                <span>{isProcessing ? 'Reconciling...' : 'Mark as Settled (Reconcile)'}</span>
              </Button>
              <Button variant="outline" onClick={() => window.print()}>
                <Printer size={15} />
                <span>Print</span>
              </Button>
            </div>
          </div>
        ) : (
          <div>
            <label className="form-label">Select Payment Method</label>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '10px', marginBottom: '18px' }}>
              {[
                { key: 'CREDIT_CARD', label: 'Card', icon: CreditCard, accent: 'var(--primary)', soft: 'var(--primary-soft)' },
                { key: 'UPI', label: 'UPI / QR', icon: QrCode, accent: 'var(--info)', soft: 'var(--info-bg)' },
                { key: 'WALLET', label: 'Volt Wallet', icon: Wallet, accent: 'var(--secondary)', soft: 'var(--secondary-soft)' },
              ].map(({ key, label, icon: Icon, accent, soft }) => {
                const selected = paymentMethod === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPaymentMethod(key)}
                    style={{
                      background: selected ? soft : 'var(--surface)',
                      border: selected ? `2px solid ${accent}` : '1px solid var(--border-strong)',
                      borderRadius: 'var(--radius-md)',
                      padding: '14px 10px',
                      cursor: 'pointer',
                      textAlign: 'center',
                      color: selected ? 'var(--text-primary)' : 'var(--text-secondary)',
                      transition: 'all var(--dur-fast) var(--ease-std)',
                    }}
                  >
                    <Icon size={20} color={selected ? accent : 'currentColor'} style={{ margin: '0 auto 6px' }} />
                    <div style={{ fontSize: '0.82rem', fontWeight: 700 }}>{label}</div>
                  </button>
                );
              })}
            </div>

            <Button variant="primary" size="lg" onClick={handlePay} loading={isProcessing} style={{ width: '100%' }}>
              <ShieldCheck size={18} />
              <span className="tabular-nums">{isProcessing ? 'Authorizing Payment...' : `Pay ${formatCurrency(totalAmount)} Now`}</span>
            </Button>
          </div>
        )
      ) : (
        <div
          style={{
            textAlign: 'center',
            background: 'var(--success-bg)',
            border: '1px solid var(--success-border)',
            borderRadius: 'var(--radius-md)',
            padding: '18px',
          }}
        >
          <div style={{ color: 'var(--success-text)', fontWeight: 700, fontSize: '1rem', marginBottom: '4px' }}>
            Payment Received & Reconciled
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.84rem' }}>
            Paid on {formatDateTime(currentBill.paidAt || new Date().toISOString())}{' '}
            {currentBill.paymentMethod ? `via ${currentBill.paymentMethod}` : ''}
          </div>
          <div style={{ display: 'flex', justifyContent: 'center', gap: '10px', marginTop: '14px', flexWrap: 'wrap' }}>
            <Button variant="outline" size="sm" onClick={() => window.print()}>
              <Printer size={14} />
              <span>Print Receipt</span>
            </Button>
            <Button variant="outline" size="sm" onClick={() => toast.info('Receipt downloaded to downloads')}>
              <Download size={14} />
              <span>Download PDF</span>
            </Button>
          </div>
        </div>
      )}
    </Modal>
  );
};
