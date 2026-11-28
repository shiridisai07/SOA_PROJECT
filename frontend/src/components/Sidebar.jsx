import React, { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Activity,
  Cpu,
  FileText,
  Gauge,
  Sliders,
  Users,
  ShieldAlert,
  CheckCircle2,
  User,
  Settings,
  LogOut,
  ChevronLeft,
  ChevronRight,
  CalendarClock,
  LifeBuoy,
  MessageSquareHeart,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const Sidebar = ({ activeSession }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  if (!isAuthenticated) return null;

  const hasLive = activeSession && (activeSession.status === 'CHARGING' || activeSession.status === 'RESERVED');

  const driverLinks = [
    { to: '/', label: 'Overview', icon: LayoutDashboard, end: true },
    { to: '/stations', label: 'Stations', icon: MapPin },
    { to: '/reservations', label: 'Reservations', icon: CalendarClock },
    { to: '/cockpit', label: 'Live Charge', icon: Activity, live: hasLive },
    { to: '/sessions', label: 'My Bookings', icon: Cpu },
    { to: '/billing', label: 'Payments', icon: FileText },
    { to: '/feedback', label: 'Feedback', icon: MessageSquareHeart },
    { to: '/support', label: 'Support', icon: LifeBuoy },
  ];

  const adminLinks = [
    { to: '/admin/grid', label: 'Power Overview', icon: Gauge },
    { to: '/admin/stations', label: 'Stations', icon: Sliders },
    { to: '/reservations', label: 'Reservations', icon: CalendarClock },
    { to: '/admin/users', label: 'Customers & Staff', icon: Users },
    { to: '/admin/billing', label: 'Payments', icon: FileText },
    { to: '/feedback', label: 'Feedback', icon: MessageSquareHeart },
    { to: '/support', label: 'Support', icon: LifeBuoy },
    { to: '/admin/error-lab', label: 'Safety Checks', icon: ShieldAlert },
    { to: '/admin/verification', label: 'System Health Test', icon: CheckCircle2 },
  ];

  const links = isAdmin ? adminLinks : driverLinks;

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <aside className={`vg-sidebar ${collapsed ? 'collapsed' : ''}`} aria-label="Workspace Sidebar">
      <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between', padding: '0 6px 8px' }}>
          {!collapsed && (
            <span className="sidebar-section-label" style={{ padding: 0, margin: 0 }}>
              {isAdmin ? 'Admin Menu' : 'Driver Menu'}
            </span>
          )}
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            className="btn-icon"
            style={{ width: '30px', height: '30px', borderRadius: '8px' }}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={15} /> : <ChevronLeft size={15} />}
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {links.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                title={collapsed ? item.label : undefined}
                className={({ isActive }) =>
                  `sidebar-link ${isActive ? (isAdmin ? 'active-admin' : 'active') : ''}`
                }
              >
                <Icon size={17} style={{ flexShrink: 0 }} />
                <span className="sidebar-hide-collapsed" style={{ flex: 1 }}>
                  {item.label}
                </span>
                {item.live && <span className="live-dot sidebar-hide-collapsed" />}
              </NavLink>
            );
          })}
        </nav>

        <div className="sidebar-section-label">Account</div>
        <NavLink
          to="/profile"
          title={collapsed ? 'My Profile' : undefined}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <User size={17} style={{ flexShrink: 0 }} />
          <span className="sidebar-hide-collapsed">My Profile</span>
        </NavLink>
        <NavLink
          to="/settings"
          title={collapsed ? 'Settings' : undefined}
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <Settings size={17} style={{ flexShrink: 0 }} />
          <span className="sidebar-hide-collapsed">Settings</span>
        </NavLink>
      </div>

      <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        {!collapsed && (
          <div className="surface-inset" style={{ padding: '10px 12px' }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.name || 'User'}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {user?.email}
            </div>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className="sidebar-link"
          style={{ color: 'var(--danger-text)', border: 'none', background: 'transparent', cursor: 'pointer', width: '100%', textAlign: 'left' }}
          title={collapsed ? 'Sign Out' : undefined}
        >
          <LogOut size={17} style={{ flexShrink: 0 }} />
          <span className="sidebar-hide-collapsed">Sign Out</span>
        </button>
      </div>
    </aside>
  );
};
