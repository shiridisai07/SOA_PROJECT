import React from 'react';
import { InvoicesList } from '../components/InvoicesList';
import { AdminShellTabs } from '../components/AdminShellTabs';
import { FileText, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Badge } from '../components/ui/Badge';

export const BillingPage = ({ bills, stations, onPayBill }) => {
  const { isAdmin } = useAuth();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      {isAdmin && <AdminShellTabs />}

      <div>
        <Badge variant={isAdmin ? 'purple' : 'green'} style={{ marginBottom: '10px' }}>
          {isAdmin ? <ShieldCheck size={12} /> : <FileText size={12} />}
          <span>{isAdmin ? 'Payment Records' : 'Receipts & Payments'}</span>
        </Badge>
        <h1>{isAdmin ? 'Customer Payments & Receipts' : 'Payments & Receipts'}</h1>
        <p className="page-header-subtitle">
          {isAdmin
            ? 'Review all customer charging bills, total electricity delivered, and completed payments.'
            : 'Check your charging receipts, electricity unit breakdown, and pay easily via Card, UPI, or Wallet.'}
        </p>
      </div>

      <InvoicesList bills={bills} stations={stations} onPayBill={onPayBill} />
    </div>
  );
};
