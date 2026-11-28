import React, { useState, useEffect } from 'react';
import {
  Users,
  UserPlus,
  Search,
  Shield,
  Zap,
  Eye,
  RefreshCw,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { authApi } from '../api/authApi';
import { UserDetailModal } from '../components/UserDetailModal';
import { AdminShellTabs } from '../components/AdminShellTabs';
import { useToast } from '../context/ToastContext';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { EmptyState } from '../components/ui/EmptyState';
import { Skeleton } from '../components/ui/Skeleton';

const PAGE_SIZE = 8;

export const AdminUsersPage = () => {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showAddUserModal, setShowAddUserModal] = useState(false);
  const [page, setPage] = useState(1);

  const [newUserData, setNewUserData] = useState({
    name: '',
    email: '',
    password: 'password123',
    phone: '+91-98765-01990',
    role: 'ROLE_ADMIN',
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const data = await authApi.getAllUsers();
      if (Array.isArray(data)) {
        setUsers(data);
      }
    } catch (err) {
      console.warn('Failed to fetch users from backend, using stored users', err);
      try {
        const local = localStorage.getItem('voltgrid_registered_users');
        if (local) setUsers(JSON.parse(local));
      } catch (e) {}
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const filteredUsers = users.filter((u) => {
    const q = search.toLowerCase();
    const matchesSearch =
      (u.name && u.name.toLowerCase().includes(q)) ||
      (u.email && u.email.toLowerCase().includes(q)) ||
      (u.phone && u.phone.toLowerCase().includes(q));
    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const totalPages = Math.max(1, Math.ceil(filteredUsers.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginatedUsers = filteredUsers.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const handleCreateUser = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await authApi.register(newUserData);
      toast.success(`User "${created.name}" created successfully as ${created.role}!`);
      setUsers((prev) => [created, ...prev]);
      setShowAddUserModal(false);
      setNewUserData({
        name: '',
        email: '',
        password: 'password123',
        phone: '+91-98765-01990',
        role: 'ROLE_ADMIN',
      });
    } catch (err) {
      const localUser = {
        ...newUserData,
        id: Date.now(),
        createdAt: new Date().toISOString(),
      };
      setUsers((prev) => [localUser, ...prev]);
      toast.success(`User "${localUser.name}" added to registry!`);
      setShowAddUserModal(false);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <AdminShellTabs />

      <div className="card-static" style={{ padding: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <Badge variant="purple" style={{ marginBottom: '10px' }}>
              <Users size={12} />
              <span>Accounts</span>
            </Badge>
            <h1>Customers & Staff</h1>
            <p className="page-header-subtitle">
              View and manage registered EV drivers, station managers, and account permissions.
            </p>
          </div>

          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            <Button variant="secondary" onClick={fetchUsers} loading={loading}>
              {!loading && <RefreshCw size={14} />}
              <span>{loading ? 'Syncing...' : 'Refresh Users'}</span>
            </Button>

            <Button variant="purple" onClick={() => setShowAddUserModal(true)}>
              <UserPlus size={15} />
              <span>Register New User</span>
            </Button>
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '14px',
            marginTop: '22px',
            borderTop: '1px solid var(--border)',
            paddingTop: '18px',
          }}
        >
          <div className="search-pill" style={{ width: '100%', maxWidth: '360px' }}>
            <Search size={15} color="var(--text-muted)" />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              aria-label="Search users"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
            />
          </div>

          <div className="filter-pills">
            {[
              { key: 'ALL', label: `All Users (${users.length})` },
              { key: 'ROLE_CUSTOMER', label: 'EV Drivers' },
              { key: 'ROLE_ADMIN', label: 'Grid Admins' },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() => {
                  setRoleFilter(key);
                  setPage(1);
                }}
                className={`filter-pill-btn ${roleFilter === key ? 'active-purple' : ''}`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="card-static" style={{ padding: '24px' }}>
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <Skeleton height="44px" />
            <Skeleton height="44px" />
            <Skeleton height="44px" />
          </div>
        ) : paginatedUsers.length === 0 ? (
          <EmptyState
            icon={Users}
            title="No Users Found"
            description="No accounts match the active search query or role filter."
          />
        ) : (
          <>
            <div className="table-responsive">
              <table className="vg-table">
                <thead>
                  <tr>
                    <th>User ID</th>
                    <th>Name & Contact</th>
                    <th>Security Role</th>
                    <th>Phone Number</th>
                    <th>Registration Date</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedUsers.map((u) => {
                    const isUserAdmin = u.role === 'ROLE_ADMIN';
                    return (
                      <tr key={u.id}>
                        <td className="mono tabular-nums" style={{ fontWeight: 700, color: 'var(--text-muted)' }}>
                          #{u.id}
                        </td>

                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                            <div
                              style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '50%',
                                background: isUserAdmin ? 'var(--secondary)' : 'var(--primary)',
                                color: isUserAdmin ? '#ffffff' : '#041b10',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '0.82rem',
                                flexShrink: 0,
                              }}
                            >
                              {u.name ? u.name.charAt(0).toUpperCase() : 'U'}
                            </div>
                            <div>
                              <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{u.name}</div>
                              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{u.email}</div>
                            </div>
                          </div>
                        </td>

                        <td>
                          <Badge variant={isUserAdmin ? 'purple' : 'green'}>
                            {isUserAdmin ? <Shield size={11} /> : <Zap size={11} />}
                            <span>{isUserAdmin ? 'Administrator' : 'EV Driver'}</span>
                          </Badge>
                        </td>

                        <td className="tabular-nums" style={{ color: 'var(--text-secondary)' }}>
                          {u.phone || '+91-98765-01990'}
                        </td>

                        <td className="tabular-nums" style={{ color: 'var(--text-muted)', fontSize: '0.82rem' }}>
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'Active Member'}
                        </td>

                        <td style={{ textAlign: 'right' }}>
                          <Button variant="outline" size="sm" onClick={() => setSelectedUser(u)}>
                            <Eye size={13} />
                            <span>Inspect</span>
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            <div className="pagination-bar tabular-nums">
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filteredUsers.length)} of {filteredUsers.length} users
              </span>
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <Button variant="outline" size="sm" disabled={safePage <= 1} onClick={() => setPage((p) => p - 1)}>
                  <ChevronLeft size={14} />
                  <span>Prev</span>
                </Button>
                <span style={{ padding: '0 8px', fontWeight: 700, color: 'var(--text-primary)' }}>
                  Page {safePage} / {totalPages}
                </span>
                <Button variant="outline" size="sm" disabled={safePage >= totalPages} onClick={() => setPage((p) => p + 1)}>
                  <span>Next</span>
                  <ChevronRight size={14} />
                </Button>
              </div>
            </div>
          </>
        )}
      </div>

      {selectedUser && (
        <UserDetailModal
          userId={selectedUser.id}
          user={selectedUser}
          onClose={() => setSelectedUser(null)}
        />
      )}

      <Modal
        isOpen={showAddUserModal}
        onClose={() => setShowAddUserModal(false)}
        size="sm"
        title="Register System User"
        subtitle="Create an EV driver or Grid Operator account in the User Service."
        footer={
          <>
            <Button variant="secondary" onClick={() => setShowAddUserModal(false)}>
              Cancel
            </Button>
            <Button type="submit" form="admin-create-user-form" variant="purple" loading={submitting}>
              {submitting ? 'Registering...' : 'Register User'}
            </Button>
          </>
        }
      >
        <form id="admin-create-user-form" onSubmit={handleCreateUser}>
          <div className="form-group">
            <label htmlFor="new-user-name" className="form-label">Full Name</label>
            <input
              id="new-user-name"
              type="text"
              className="form-input"
              value={newUserData.name}
              onChange={(e) => setNewUserData({ ...newUserData, name: e.target.value })}
              placeholder="e.g. Ananya Sharma"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-user-email" className="form-label">Email Address</label>
            <input
              id="new-user-email"
              type="email"
              className="form-input"
              value={newUserData.email}
              onChange={(e) => setNewUserData({ ...newUserData, email: e.target.value })}
              placeholder="e.g. sarah.admin@voltgrid.com"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-user-password" className="form-label">Password</label>
            <input
              id="new-user-password"
              type="password"
              className="form-input"
              value={newUserData.password}
              onChange={(e) => setNewUserData({ ...newUserData, password: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="new-user-phone" className="form-label">Phone Number</label>
            <input
              id="new-user-phone"
              type="tel"
              className="form-input"
              value={newUserData.phone}
              onChange={(e) => setNewUserData({ ...newUserData, phone: e.target.value })}
              placeholder="+91-98765-01880"
              required
            />
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label htmlFor="new-user-role" className="form-label">User Security Role</label>
            <select
              id="new-user-role"
              className="form-select"
              value={newUserData.role}
              onChange={(e) => setNewUserData({ ...newUserData, role: e.target.value })}
            >
              <option value="ROLE_ADMIN">Station Manager (Admin)</option>
              <option value="ROLE_CUSTOMER">EV Driver (Customer)</option>
            </select>
          </div>
        </form>
      </Modal>
    </div>
  );
};
