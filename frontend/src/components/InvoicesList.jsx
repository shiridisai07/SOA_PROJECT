import React, { useState } from 'react';
import { FileText, CheckCircle2, Clock, XCircle, Search } from 'lucide-react';
import { formatCurrency, formatKwh, formatDateTime, getStationName } from '../utils/formatters';
import { useAuth } from '../context/AuthContext';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { EmptyState } from './ui/EmptyState';

export const InvoicesList = ({ bills = [], stations = [], onPayBill }) => {
  const { isAdmin } = useAuth();
  const [filter, setFilter] = useState('ALL');
  const [search, setSearch] = useState('');

  const filteredBills = bills.filter((b) => {
    const matchesFilter = filter === 'ALL' || b.paymentStatus === filter;
    const matchesSearch =
      b.id.toString().includes(search) ||
      (b.sessionId && b.sessionId.toString().includes(search)) ||
      (b.userId && b.userId.toString().includes(search));
    return matchesFilter && matchesSearch;
  });

  const totalRevenue = bills
    .filter((b) => b.paymentStatus === 'PAID')
    .reduce((acc, b) => acc + (b.totalAmount || 0), 0);

  const pendingAmount = bills
    .filter((b) => b.paymentStatus === 'PENDING')
    .reduce((acc, b) => acc + (b.totalAmount || 0), 0);

  const renderStatusBadge = (status) => {
    if (status === 'PAID') {
      return (
        <Badge variant="green">
          <CheckCircle2 size={12} />
          <span>PAID</span>
        </Badge>
      );
    }
    if (status === 'FAILED') {
      return (
        <Badge variant="red">
          <XCircle size={12} />
          <span>FAILED</span>
        </Badge>
      );
    }
    return (
      <Badge variant="amber">
        <Clock size={12} />
        <span>{status || 'PENDING'}</span>
      </Badge>
    );
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '22px' }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '16px' }}>
        <div className="card-elevated" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--success-text)', marginBottom: '6px' }}>
            <CheckCircle2 size={18} />
            <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              {isAdmin ? 'Total Cleared Invoices' : 'My Settled Payments'}
            </span>
          </div>
          <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: 'var(--success-text)' }}>
            {formatCurrency(totalRevenue)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Dynamic energy tariffs reconciled via Billing Service
          </div>
        </div>

        <div className="card-elevated" style={{ padding: '22px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--warning-text)', marginBottom: '6px' }}>
            <Clock size={18} />
            <span style={{ fontSize: '0.76rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Pending Balance Due
            </span>
          </div>
          <div className="tabular-nums" style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', fontWeight: 700, color: 'var(--warning-text)' }}>
            {formatCurrency(pendingAmount)}
          </div>
          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: '4px' }}>
            Awaiting payment settlement
          </div>
        </div>
      </div>

      <div className="card-static" style={{ padding: '26px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '22px' }}>
          <div>
            <h2 style={{ fontSize: '1.35rem' }}>
              {isAdmin ? 'Master Dynamic Billing Ledger (All Users)' : 'My Dynamic Energy Invoices & Tariffs'}
            </h2>
            <p style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '3px' }}>
              Itemized logs including base kWh tariffs, peak surcharges, and instant verification seals
            </p>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
            <div className="search-pill" style={{ width: '210px' }}>
              <Search size={15} color="var(--text-muted)" />
              <input
                type="text"
                placeholder="Search invoice or ID..."
                aria-label="Search invoices"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="filter-pills">
              {['ALL', 'PENDING', 'PAID', 'FAILED'].map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setFilter(tab)}
                  className={`filter-pill-btn ${filter === tab ? 'active' : ''}`}
                >
                  {tab}
                </button>
              ))}
            </div>
          </div>
        </div>

        {filteredBills.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No Invoices Found"
            description="No invoices match the active status or search filters."
            action={
              (search || filter !== 'ALL') && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setFilter('ALL');
                    setSearch('');
                  }}
                >
                  Reset Filters
                </Button>
              )
            }
          />
        ) : (
          <div className="table-responsive">
            <table className="vg-table">
              <thead>
                <tr>
                  <th>Invoice ID</th>
                  <th>Session / Station</th>
                  {isAdmin && <th>Driver</th>}
                  <th>Energy</th>
                  <th>Base Cost</th>
                  <th>Peak Surcharge</th>
                  <th>Total Amount</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredBills.map((b) => {
                  const isPaid = b.paymentStatus === 'PAID';
                  return (
                    <tr key={b.id}>
                      <td>
                        <div className="mono" style={{ fontWeight: 700, color: 'var(--text-primary)' }}>
                          #INV-{b.id}
                        </div>
                        <div className="tabular-nums" style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          {formatDateTime(b.issuedAt)}
                        </div>
                      </td>

                      <td>
                        <div style={{ fontWeight: 600, color: 'var(--text-primary)' }}>{getStationName(b, stations)}</div>
                        <div className="tabular-nums" style={{ fontSize: '0.75rem', color: 'var(--info-text)' }}>
                          Session #{b.sessionId || b.id}
                        </div>
                      </td>

                      {isAdmin && (
                        <td className="tabular-nums" style={{ fontSize: '0.84rem', color: 'var(--text-secondary)' }}>
                          Driver #{b.userId || 1}
                        </td>
                      )}

                      <td className="tabular-nums" style={{ fontWeight: 700, color: 'var(--success-text)' }}>
                        {formatKwh(b.energyConsumedKwh || 0)}
                      </td>

                      <td className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                        {formatCurrency(b.energyCost || 0)}
                      </td>

                      <td className="tabular-nums" style={{ color: 'var(--warning-text)', fontWeight: 600 }}>
                        +{formatCurrency(b.peakSurcharge || 0)}
                      </td>

                      <td className="tabular-nums" style={{ fontWeight: 800, color: 'var(--text-primary)', fontSize: '1rem' }}>
                        {formatCurrency(b.totalAmount || 0)}
                      </td>

                      <td>{renderStatusBadge(b.paymentStatus)}</td>

                      <td style={{ textAlign: 'right' }}>
                        <Button
                          variant={isPaid ? 'outline' : isAdmin ? 'purple' : 'primary'}
                          size="sm"
                          onClick={() => onPayBill(b)}
                        >
                          {isPaid ? 'View Receipt' : isAdmin ? 'Audit Invoice' : 'Pay Invoice'}
                        </Button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
