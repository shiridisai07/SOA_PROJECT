import React, { useState, useEffect, useRef } from 'react';
import {
  Zap,
  MapPin,
  Activity,
  FileText,
  LogOut,
  LogIn,
  Cpu,
  Gauge,
  Sliders,
  Home,
  UserPlus,
  Shield,
  Users,
  ChevronDown,
  Menu,
  X,
  Maximize,
  Minimize,
  Award,
  Navigation,
  Sun,
  Moon,
  Bell,
  User,
  Settings,
  ShieldAlert,
  CheckCircle2,
  CalendarClock,
  LifeBuoy,
  MessageSquareHeart,
} from 'lucide-react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { CleanEnergyCertificateModal } from './CleanEnergyCertificateModal';
import { BackendStatusPill } from './BackendStatusPill';

export const Navbar = ({ activeSession, isLive, setIsLive, onOpenEureka }) => {
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { isDark, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(Boolean(document.fullscreenElement));
  const [showCertModal, setShowCertModal] = useState(false);

  const dropdownRef = useRef(null);
  const notifRef = useRef(null);

  useEffect(() => {
    const handleFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', handleFsChange);
    return () => document.removeEventListener('fullscreenchange', handleFsChange);
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    };
    const handleEsc = (e) => {
      if (e.key === 'Escape') {
        setDropdownOpen(false);
        setNotifOpen(false);
        setMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(() => {});
    } else {
      document.exitFullscreen().catch(() => {});
    }
  };

  const handleSignOut = () => {
    logout();
    navigate('/');
    setMenuOpen(false);
    setDropdownOpen(false);
  };

  const navLinkClass = ({ isActive }) => `nav-pill ${isActive ? 'active' : ''}`;
  const adminLinkClass = ({ isActive }) => `nav-pill nav-pill-admin ${isActive ? 'active' : ''}`;
  const hasLiveSession = activeSession && (activeSession.status === 'CHARGING' || activeSession.status === 'RESERVED');

  return (
    <header className="vg-navbar">
      <div className="vg-navbar-inner">
        <Link to="/" className="vg-brand" aria-label="ChargeFlow Home">
          <div className="vg-brand-mark">
            <Zap size={19} color="#ffffff" fill="#ffffff" strokeWidth={1.6} />
          </div>
          <div>
            <div className="vg-brand-wordmark">
              <span style={{ color: 'var(--text-primary)' }}>Charge</span>
              <span style={{ color: 'var(--primary)' }}>Flow</span>
            </div>
            <div className="vg-brand-sub">{isAdmin ? 'Network Admin' : 'EV Charging Network'}</div>
          </div>
        </Link>

        <nav className="desktop-nav" aria-label="Primary Navigation">
          <NavLink to="/" className={navLinkClass} end>
            <Home size={14} />
            <span>Overview</span>
          </NavLink>

          {isAuthenticated ? (
            isAdmin ? (
              <>
                <NavLink to="/admin/grid" className={adminLinkClass}>
                  <Gauge size={14} />
                  <span>Power Overview</span>
                </NavLink>
                <NavLink to="/admin/stations" className={adminLinkClass}>
                  <Sliders size={14} />
                  <span>Stations</span>
                </NavLink>
                <NavLink to="/admin/users" className={adminLinkClass}>
                  <Users size={14} />
                  <span>Customers & Staff</span>
                </NavLink>
                <NavLink to="/admin/billing" className={adminLinkClass}>
                  <FileText size={14} />
                  <span>Payments</span>
                </NavLink>
                <NavLink to="/reservations" className={adminLinkClass}>
                  <CalendarClock size={14} />
                  <span>Reservations</span>
                </NavLink>
                <NavLink to="/feedback" className={adminLinkClass}>
                  <MessageSquareHeart size={14} />
                  <span>Feedback</span>
                </NavLink>
                <NavLink to="/support" className={adminLinkClass}>
                  <LifeBuoy size={14} />
                  <span>Support</span>
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/stations" className={navLinkClass}>
                  <MapPin size={14} />
                  <span>Stations</span>
                </NavLink>
                <NavLink to="/reservations" className={navLinkClass}>
                  <CalendarClock size={14} />
                  <span>Reservations</span>
                </NavLink>
                <NavLink to="/cockpit" className={navLinkClass}>
                  <Activity size={14} />
                  <span>Live Charge</span>
                  {hasLiveSession && <span className="live-dot" aria-label="Active charging session" />}
                </NavLink>
                <NavLink to="/sessions" className={navLinkClass}>
                  <Cpu size={14} />
                  <span>My Bookings</span>
                </NavLink>
                <NavLink to="/billing" className={navLinkClass}>
                  <FileText size={14} />
                  <span>Payments</span>
                </NavLink>
                <NavLink to="/feedback" className={navLinkClass}>
                  <MessageSquareHeart size={14} />
                  <span>Feedback</span>
                </NavLink>
                <NavLink to="/support" className={navLinkClass}>
                  <LifeBuoy size={14} />
                  <span>Support</span>
                </NavLink>
              </>
            )
          ) : (
            <>
              <NavLink to="/reservations" className={navLinkClass}>
                <CalendarClock size={14} />
                <span>Reservations</span>
              </NavLink>
              <NavLink to="/feedback" className={navLinkClass}>
                <MessageSquareHeart size={14} />
                <span>Feedback</span>
              </NavLink>
              <NavLink to="/support" className={navLinkClass}>
                <LifeBuoy size={14} />
                <span>Support</span>
              </NavLink>
              <a href="/#trip-planner" className="nav-pill">
                <Navigation size={14} />
                <span>Trip Estimator</span>
              </a>
              <a href="/#calculator" className="nav-pill">
                Cost Calculator
              </a>
            </>
          )}
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
          <BackendStatusPill isLive={isLive} setIsLive={setIsLive} onOpenEureka={onOpenEureka} />

          <div className="user-menu-wrapper" ref={notifRef}>
            <button
              type="button"
              onClick={() => setNotifOpen((o) => !o)}
              className="btn-icon"
              aria-label="Notifications"
              aria-expanded={notifOpen}
              style={{ position: 'relative' }}
            >
              <Bell size={16} />
              {hasLiveSession && (
                <span
                  style={{
                    position: 'absolute',
                    top: '7px',
                    right: '7px',
                    width: '7px',
                    height: '7px',
                    borderRadius: '50%',
                    background: 'var(--secondary)',
                  }}
                />
              )}
            </button>

            {notifOpen && (
              <div className="user-dropdown" style={{ width: '280px' }}>
                <div style={{ padding: '8px 10px', borderBottom: '1px solid var(--border)', fontSize: '0.74rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-muted)' }}>
                  Alerts & Updates
                </div>
                <div style={{ padding: '10px', display: 'flex', flexDirection: 'column', gap: '8px', fontSize: '0.82rem' }}>
                  {hasLiveSession ? (
                    <button
                      type="button"
                      className="user-dropdown-item"
                      onClick={() => {
                        setNotifOpen(false);
                        navigate('/cockpit');
                      }}
                    >
                      <span className="live-dot" />
                      <span>Active charge #{activeSession.id} is running now</span>
                    </button>
                  ) : (
                    <div style={{ color: 'var(--text-muted)', padding: '6px 4px' }}>
                      All charging locations are running smoothly right now.
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={toggleTheme}
            className="btn-icon"
            aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
            title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {isDark ? <Sun size={16} /> : <Moon size={16} />}
          </button>

          <div className="desktop-user-controls">
            {isAuthenticated ? (
              <div className="user-menu-wrapper" ref={dropdownRef}>
                <button
                  type="button"
                  className="user-trigger-btn"
                  onClick={() => setDropdownOpen((o) => !o)}
                  aria-expanded={dropdownOpen}
                  aria-haspopup="menu"
                >
                  <div
                    style={{
                      width: '30px',
                      height: '30px',
                      borderRadius: '9px',
                      background: isAdmin
                        ? 'linear-gradient(135deg, var(--secondary-bright), var(--secondary))'
                        : 'linear-gradient(135deg, var(--primary-bright), var(--primary))',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#ffffff',
                      fontWeight: 800,
                      fontSize: '0.82rem',
                      flexShrink: 0,
                    }}
                  >
                    {user?.name ? user.name.charAt(0).toUpperCase() : isAdmin ? 'A' : 'D'}
                  </div>
                  <div style={{ textAlign: 'left', lineHeight: 1.15, paddingRight: '2px' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 700, maxWidth: '108px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                      {user?.name || 'User'}
                    </div>
                    <div style={{ fontSize: '0.64rem', color: isAdmin ? 'var(--secondary-deep)' : 'var(--primary)', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '3px' }}>
                      {isAdmin ? <Shield size={9} /> : <Zap size={9} />}
                      <span>{isAdmin ? 'Manager' : 'Driver'}</span>
                    </div>
                  </div>
                  <ChevronDown size={14} color="var(--text-muted)" />
                </button>

                {dropdownOpen && (
                  <div className="user-dropdown" role="menu">
                    <div style={{ padding: '8px 12px', borderBottom: '1px solid var(--border)', marginBottom: '4px' }}>
                      <div style={{ fontSize: '0.84rem', fontWeight: 700 }}>{user?.name}</div>
                      <div style={{ fontSize: '0.73rem', color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {user?.email}
                      </div>
                    </div>

                    <button
                      type="button"
                      role="menuitem"
                      className="user-dropdown-item"
                      onClick={() => {
                        setDropdownOpen(false);
                        navigate('/profile');
                      }}
                    >
                      <User size={15} />
                      <span>My Profile</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="user-dropdown-item"
                      onClick={() => {
                        setDropdownOpen(false);
                        navigate('/settings');
                      }}
                    >
                      <Settings size={15} />
                      <span>Settings</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="user-dropdown-item"
                      onClick={() => {
                        setShowCertModal(true);
                        setDropdownOpen(false);
                      }}
                    >
                      <Award size={15} color="var(--primary)" />
                      <span>Green Driving Certificate</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="user-dropdown-item"
                      onClick={() => {
                        toggleFullscreen();
                        setDropdownOpen(false);
                      }}
                    >
                      {isFullscreen ? <Minimize size={15} /> : <Maximize size={15} />}
                      <span>{isFullscreen ? 'Exit Full Screen' : 'Full Screen'}</span>
                    </button>

                    <button
                      type="button"
                      role="menuitem"
                      className="user-dropdown-item danger"
                      onClick={handleSignOut}
                    >
                      <LogOut size={15} />
                      <span>Sign Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Link to="/login" className="btn btn-outline btn-sm">
                  <LogIn size={14} />
                  <span>Log In</span>
                </Link>
                <Link to="/register" className="btn btn-primary btn-sm">
                  <UserPlus size={14} />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>

          <button
            type="button"
            className="mobile-menu-toggle"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={menuOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {menuOpen && (
        <div className="mobile-nav-drawer">
          <NavLink to="/" className={navLinkClass} onClick={() => setMenuOpen(false)} end>
            <Home size={15} />
            <span>Overview</span>
          </NavLink>

          {isAuthenticated ? (
            isAdmin ? (
              <>
                <NavLink to="/admin/grid" className={adminLinkClass} onClick={() => setMenuOpen(false)}>
                  <Gauge size={15} />
                  <span>Power Overview</span>
                </NavLink>
                <NavLink to="/admin/stations" className={adminLinkClass} onClick={() => setMenuOpen(false)}>
                  <Sliders size={15} />
                  <span>Stations</span>
                </NavLink>
                <NavLink to="/admin/users" className={adminLinkClass} onClick={() => setMenuOpen(false)}>
                  <Users size={15} />
                  <span>Customers & Staff</span>
                </NavLink>
                <NavLink to="/admin/billing" className={adminLinkClass} onClick={() => setMenuOpen(false)}>
                  <FileText size={15} />
                  <span>Payments</span>
                </NavLink>
                <NavLink to="/admin/error-lab" className={adminLinkClass} onClick={() => setMenuOpen(false)}>
                  <ShieldAlert size={15} />
                  <span>Safety Checks</span>
                </NavLink>
                <NavLink to="/admin/verification" className={adminLinkClass} onClick={() => setMenuOpen(false)}>
                  <CheckCircle2 size={15} />
                  <span>System Health Test</span>
                </NavLink>
              </>
            ) : (
              <>
                <NavLink to="/stations" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                  <MapPin size={15} />
                  <span>Stations</span>
                </NavLink>
                <NavLink to="/reservations" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                  <CalendarClock size={15} />
                  <span>Reservations</span>
                </NavLink>
                <NavLink to="/cockpit" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                  <Activity size={15} />
                  <span>Live Charge</span>
                  {hasLiveSession && <span className="live-dot" />}
                </NavLink>
                <NavLink to="/sessions" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                  <Cpu size={15} />
                  <span>My Bookings</span>
                </NavLink>
                <NavLink to="/billing" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                  <FileText size={15} />
                  <span>Payments</span>
                </NavLink>
                <NavLink to="/feedback" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                  <MessageSquareHeart size={15} />
                  <span>Feedback</span>
                </NavLink>
                <NavLink to="/support" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                  <LifeBuoy size={15} />
                  <span>Support</span>
                </NavLink>
              </>
            )
          ) : (
            <>
              <NavLink to="/reservations" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <CalendarClock size={15} />
                <span>Reservations</span>
              </NavLink>
              <NavLink to="/feedback" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <MessageSquareHeart size={15} />
                <span>Feedback</span>
              </NavLink>
              <NavLink to="/support" className={navLinkClass} onClick={() => setMenuOpen(false)}>
                <LifeBuoy size={15} />
                <span>Support</span>
              </NavLink>
              <a href="/#trip-planner" className="nav-pill" onClick={() => setMenuOpen(false)}>
                <Navigation size={15} />
                <span>Trip Estimator</span>
              </a>
              <a href="/#calculator" className="nav-pill" onClick={() => setMenuOpen(false)}>
                Cost Calculator
              </a>
              <a href="/#solutions" className="nav-pill" onClick={() => setMenuOpen(false)}>
                Chargers
              </a>
            </>
          )}

          <div style={{ borderTop: '1px solid var(--border)', paddingTop: '12px', marginTop: '6px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-outline btn-sm" style={{ flex: 1 }} onClick={toggleTheme}>
                {isDark ? <Sun size={14} /> : <Moon size={14} />}
                <span>{isDark ? 'Light Theme' : 'Dark Theme'}</span>
              </button>

              <button
                type="button"
                className="btn btn-outline btn-sm"
                style={{ flex: 1 }}
                onClick={() => {
                  toggleFullscreen();
                  setMenuOpen(false);
                }}
              >
                {isFullscreen ? <Minimize size={14} /> : <Maximize size={14} />}
                <span>{isFullscreen ? 'Exit Full' : 'Full Screen'}</span>
              </button>
            </div>

            {isAuthenticated ? (
              <>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                  <Link to="/profile" onClick={() => setMenuOpen(false)} className="btn btn-secondary btn-sm">
                    <User size={14} />
                    <span>Profile</span>
                  </Link>
                  <Link to="/settings" onClick={() => setMenuOpen(false)} className="btn btn-secondary btn-sm">
                    <Settings size={14} />
                    <span>Settings</span>
                  </Link>
                </div>

                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    setShowCertModal(true);
                    setMenuOpen(false);
                  }}
                >
                  <Award size={14} color="var(--primary)" />
                  <span>Green Driving Certificate</span>
                </button>

                <button type="button" onClick={handleSignOut} className="btn btn-danger btn-sm">
                  <LogOut size={14} />
                  <span>Sign Out ({user?.name})</span>
                </button>
              </>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px' }}>
                <Link to="/login" onClick={() => setMenuOpen(false)} className="btn btn-outline">
                  <LogIn size={15} />
                  <span>Log In</span>
                </Link>
                <Link to="/register" onClick={() => setMenuOpen(false)} className="btn btn-primary">
                  <UserPlus size={15} />
                  <span>Sign Up</span>
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {showCertModal && <CleanEnergyCertificateModal onClose={() => setShowCertModal(false)} />}
    </header>
  );
};
