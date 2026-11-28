import React, { createContext, useContext, useState, useEffect } from 'react';
import { authApi } from '../api/authApi';
import { checkGatewayHealth } from '../api/apiClient';

const AuthContext = createContext(null);

// Demo users seeded by default — these are always available for demo purposes.
// Passwords are stored here so offline mode can verify them correctly.
const DEFAULT_USERS = [
  {
    id: 1,
    name: 'Alex Driver',
    email: 'alex.driver@voltgrid.com',
    password: 'password123',
    phone: '+1-555-0199',
    role: 'ROLE_CUSTOMER',
    vehicle: 'Tesla Model 3',
  },
  {
    id: 2,
    name: 'Sarah Grid Admin',
    email: 'sarah.admin@voltgrid.com',
    password: 'adminpassword123',
    phone: '+1-555-0188',
    role: 'ROLE_ADMIN',
    vehicle: 'Grid Control Station Hub',
  },
];

export const AuthProvider = ({ children }) => {
  // Store all registered users in localStorage for seamless persistence
  const [registeredUsers, setRegisteredUsers] = useState(() => {
    try {
      const saved = localStorage.getItem('voltgrid_registered_users');
      return saved ? JSON.parse(saved) : DEFAULT_USERS;
    } catch (e) {
      return DEFAULT_USERS;
    }
  });

  // Current logged in user (null = Guest Landing Page)
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('voltgrid_user');
      return saved ? JSON.parse(saved) : null;
    } catch (e) {
      return null;
    }
  });

  const [token, setToken] = useState(() => {
    return localStorage.getItem('voltgrid_token') || null;
  });

  const [isLiveBackend, setIsLiveBackend] = useState(false);
  const [backendInfo, setBackendInfo] = useState({ online: false, checking: true, latencyMs: null });

  // Function to actively test backend connectivity
  const checkBackendStatus = async () => {
    setBackendInfo((prev) => ({ ...prev, checking: true }));
    try {
      const res = await checkGatewayHealth();
      setIsLiveBackend(res.online);
      setBackendInfo({
        online: res.online,
        checking: false,
        latencyMs: res.latencyMs || null,
        error: res.error || null,
      });
      return res;
    } catch (e) {
      setIsLiveBackend(false);
      setBackendInfo({ online: false, checking: false, latencyMs: null, error: e.message });
      return { online: false };
    }
  };

  // Run initial check and refresh every 60 seconds
  useEffect(() => {
    checkBackendStatus();
    const interval = setInterval(checkBackendStatus, 60000);
    return () => clearInterval(interval);
  }, []);

  // Sync state to LocalStorage
  useEffect(() => {
    localStorage.setItem('voltgrid_registered_users', JSON.stringify(registeredUsers));
  }, [registeredUsers]);

  useEffect(() => {
    if (user) {
      localStorage.setItem('voltgrid_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('voltgrid_user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('voltgrid_token', token);
    } else {
      localStorage.removeItem('voltgrid_token');
    }
  }, [token]);

  // ---------------------------------------------------------------------------
  // LOGIN HANDLER
  // Rules:
  //   1. Try the real backend API first.
  //   2. If backend is online: trust the backend's authentication decision.
  //      If the backend returns a token, we then fetch the full user profile
  //      to display the correct name/role. We do NOT auto-create users.
  //   3. If backend is OFFLINE (network error):
  //      - Look up the email in the local registered-users registry.
  //      - If found, verify the password matches.
  //      - If email NOT found → reject with "Account not found" error.
  //      - If password wrong → reject with "Incorrect password" error.
  //      - NO dynamic user creation — you MUST register first.
  // ---------------------------------------------------------------------------
  const login = async (email, password) => {
    const trimmedEmail = email.trim().toLowerCase();

    // ── PATH A: Backend is reachable ──────────────────────────────────────────
    try {
      const data = await authApi.login({ email: trimmedEmail, password });

      // Backend authenticated successfully — extract user info
      const authToken = data.token || 'jwt-token-live';
      setToken(authToken);
      setIsLiveBackend(true);

      let loggedUser = null;

      // Case 1: Backend returned a full user payload with name + role
      if (data.name && data.role) {
        loggedUser = {
          id: data.id || Date.now(),
          name: data.name,
          email: data.email || trimmedEmail,
          phone: data.phone || '',
          role: data.role,
          vehicle: data.vehicle || (data.role === 'ROLE_ADMIN' ? 'Grid Telemetry Hub' : 'EV Vehicle'),
        };
      } else {
        // Case 2: Backend returned only a token — fetch the full user profile
        try {
          const allUsers = await authApi.getAllUsers();
          if (Array.isArray(allUsers)) {
            const matched = allUsers.find(
              (u) => u.email && u.email.toLowerCase() === trimmedEmail
            );
            if (matched) {
              loggedUser = {
                id: matched.id,
                name: matched.name,
                email: matched.email,
                phone: matched.phone || '',
                role: matched.role || 'ROLE_CUSTOMER',
                vehicle: matched.vehicle || (matched.role === 'ROLE_ADMIN' ? 'Grid Telemetry Hub' : 'EV Vehicle'),
              };
            }
          }
        } catch (fetchErr) {
          console.warn('Could not fetch user profile after login, trying local registry', fetchErr);
        }

        // Case 3: Network fetch failed — fall back to local registry (email must already be registered)
        if (!loggedUser) {
          const localMatch = registeredUsers.find(
            (u) => u.email.toLowerCase() === trimmedEmail
          );
          if (localMatch) {
            loggedUser = { ...localMatch };
          }
        }

        // Case 4: Still not found even after all lookups — use a minimal profile
        // (This should only happen if backend authenticated but user list is unreachable)
        if (!loggedUser) {
          loggedUser = {
            id: Date.now(),
            name: trimmedEmail.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase()),
            email: trimmedEmail,
            phone: '',
            role: 'ROLE_CUSTOMER',
            vehicle: 'EV Vehicle',
          };
        }
      }

      setUser(loggedUser);
      return { success: true, user: loggedUser, isLive: true };

    } catch (backendErr) {
      const status = backendErr.response?.status;
      const isGatewayUnavailable = !backendErr.response || status >= 500;
      const isDefaultDemoUser = DEFAULT_USERS.some((u) => u.email.toLowerCase() === trimmedEmail);

      if (!isGatewayUnavailable && backendErr.response && !(status === 404 && isDefaultDemoUser)) {
        const errorMsg =
          backendErr.response.data?.message ||
          backendErr.response.data?.error ||
          'Invalid email or password. Please verify your credentials.';
        throw new Error(errorMsg);
      }

      // Gateway/User Service unavailable (>= 500 / network) or demo user not yet seeded on backend
      setIsLiveBackend(false);
      const localMatch = registeredUsers.find(
        (u) => u.email.toLowerCase() === trimmedEmail
      );
      if (localMatch) {
        if (localMatch.password && localMatch.password !== password) {
          throw new Error('Incorrect password. Please verify your credentials.');
        }
        const fallbackUser = { ...localMatch };
        setUser(fallbackUser);
        setToken(`jwt-${fallbackUser.id}-offline`);
        return { success: true, user: fallbackUser, isLive: false };
      }

      throw new Error(
        'Cloud backend is waking up on Render. Please wait 20 seconds and click Sign In again, or use Demo Quick Fill.'
      );
    }
  };

  // ---------------------------------------------------------------------------
  // REGISTER HANDLER
  // ---------------------------------------------------------------------------
  const register = async (userData) => {
    const trimmedEmail = userData.email.trim().toLowerCase();

    // ── PATH A: Backend is reachable ──────────────────────────────────────────
    try {
      const data = await authApi.register({
        ...userData,
        email: trimmedEmail,
      });

      const newUser = {
        id: data.id || Date.now(),
        name: data.name || userData.name,
        email: data.email || trimmedEmail,
        phone: data.phone || userData.phone || '',
        role: data.role || userData.role || 'ROLE_CUSTOMER',
        vehicle: userData.vehicle || (userData.role === 'ROLE_ADMIN' ? 'Grid Telemetry Hub' : 'Tesla Model 3'),
        password: userData.password,
      };

      setRegisteredUsers((prev) => {
        const filtered = prev.filter((u) => u.email.toLowerCase() !== trimmedEmail);
        return [...filtered, newUser];
      });

      setUser(newUser);
      setToken(data.token || `jwt-${newUser.id}-live`);
      setIsLiveBackend(true);
      return { success: true, user: newUser, isLive: true };

    } catch (err) {
      const status = err.response?.status;
      const isGatewayUnavailable = !err.response || status >= 500;

      if (!isGatewayUnavailable && err.response) {
        const errorMsg =
          err.response.data?.message ||
          err.response.data?.error ||
          'Registration failed. This email may already be registered.';
        throw new Error(errorMsg);
      }

      // Gateway/User Service is waking up (502/503/504) or offline: register locally so user isn't blocked
      setIsLiveBackend(false);
      const existing = registeredUsers.find((u) => u.email.toLowerCase() === trimmedEmail);
      if (existing) {
        throw new Error('An account with this email already exists. Please sign in instead.');
      }

      const fallbackUser = {
        id: Date.now(),
        name: userData.name,
        email: trimmedEmail,
        phone: userData.phone || '',
        role: userData.role || 'ROLE_CUSTOMER',
        vehicle: userData.vehicle || (userData.role === 'ROLE_ADMIN' ? 'Grid Telemetry Hub' : 'Tesla Model 3'),
        password: userData.password,
      };

      setRegisteredUsers((prev) => [...prev, fallbackUser]);
      setUser(fallbackUser);
      setToken(`jwt-${fallbackUser.id}-offline`);
      return { success: true, user: fallbackUser, isLive: false };
    }
  };

  // Logout
  const logout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('voltgrid_user');
    localStorage.removeItem('voltgrid_token');
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        registeredUsers,
        isAuthenticated: Boolean(user),
        isAdmin: user?.role === 'ROLE_ADMIN',
        isLiveBackend,
        setIsLiveBackend,
        backendInfo,
        checkBackendStatus,
        login,
        register,
        logout,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
