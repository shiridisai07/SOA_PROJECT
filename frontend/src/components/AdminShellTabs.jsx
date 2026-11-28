import React from 'react';
import { NavLink } from 'react-router-dom';
import { Gauge, Sliders, Users, FileText, ShieldAlert, CheckCircle2, CalendarClock, LifeBuoy, MessageSquareHeart } from 'lucide-react';

export const AdminShellTabs = () => {
  const tabClass = ({ isActive }) => `admin-tab-link ${isActive ? 'active' : ''}`;

  return (
    <nav className="admin-shell-tabs" aria-label="Operations Navigation">
      <NavLink to="/admin/grid" className={tabClass}>
        <Gauge size={15} />
        <span>Power Overview</span>
      </NavLink>
      <NavLink to="/admin/stations" className={tabClass}>
        <Sliders size={15} />
        <span>Stations</span>
      </NavLink>
      <NavLink to="/reservations" className={tabClass}>
        <CalendarClock size={15} />
        <span>Reservations</span>
      </NavLink>
      <NavLink to="/admin/users" className={tabClass}>
        <Users size={15} />
        <span>Customers & Staff</span>
      </NavLink>
      <NavLink to="/admin/billing" className={tabClass}>
        <FileText size={15} />
        <span>Payments</span>
      </NavLink>
      <NavLink to="/feedback" className={tabClass}>
        <MessageSquareHeart size={15} />
        <span>Feedback</span>
      </NavLink>
      <NavLink to="/support" className={tabClass}>
        <LifeBuoy size={15} />
        <span>Support</span>
      </NavLink>
      <NavLink to="/admin/error-lab" className={tabClass}>
        <ShieldAlert size={15} />
        <span>Safety Checks</span>
      </NavLink>
      <NavLink to="/admin/verification" className={tabClass}>
        <CheckCircle2 size={15} />
        <span>System Health Test</span>
      </NavLink>
    </nav>
  );
};
