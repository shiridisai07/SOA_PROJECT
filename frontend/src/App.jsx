import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useNavigate, useLocation } from 'react-router-dom';
import { MessageSquareHeart } from 'lucide-react';

import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { Footer } from './components/Footer';
import { ProtectedRoute } from './components/ProtectedRoute';
import { ReserveModal } from './components/ReserveModal';
import { BillingModal } from './components/BillingModal';
import { StationAdminModal } from './components/StationAdminModal';
import { StationDetailModal } from './components/StationDetailModal';
import { SessionDetailModal } from './components/SessionDetailModal';
import { EurekaModal } from './components/EurekaModal';

import { HomePage } from './pages/HomePage';
import { StationsPage } from './pages/StationsPage';
import { CockpitPage } from './pages/CockpitPage';
import { SessionsPage } from './pages/SessionsPage';
import { BillingPage } from './pages/BillingPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AdminGridPage } from './pages/AdminGridPage';
import { AdminStationsPage } from './pages/AdminStationsPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { ErrorLabPage } from './pages/ErrorLabPage';
import { FinalVerificationPage } from './pages/FinalVerificationPage';
import { ProfilePage } from './pages/ProfilePage';
import { SettingsPage } from './pages/SettingsPage';
import { ReservationsPage } from './pages/ReservationsPage';
import { FeedbackSupportPage } from './pages/FeedbackSupportPage';
import { NotFoundPage } from './pages/NotFoundPage';

import { useAuth } from './context/AuthContext';
import { useToast } from './context/ToastContext';
import { stationApi } from './api/stationApi';
import { bookingApi } from './api/bookingApi';
import { billingApi } from './api/billingApi';
import {
  initialMockStations,
  initialMockBookings,
  initialMockBills,
} from './utils/mockData';

function AppContent() {
  const { user, isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [isLive, setIsLive] = useState(false);
  const [stations, setStations] = useState(initialMockStations);
  const [bookings, setBookings] = useState(initialMockBookings);
  const [bills, setBills] = useState(initialMockBills);
  const [activeSession, setActiveSession] = useState(() => {
    return initialMockBookings.find((b) => b.status === 'CHARGING' || b.status === 'RESERVED') || null;
  });

  const [selectedStationToReserve, setSelectedStationToReserve] = useState(null);
  const [selectedStationToInspect, setSelectedStationToInspect] = useState(null);
  const [selectedSessionToInspect, setSelectedSessionToInspect] = useState(null);
  const [selectedBillToView, setSelectedBillToView] = useState(null);
  const [selectedSessionForBill, setSelectedSessionForBill] = useState(null);
  const [stationToEdit, setStationToEdit] = useState(null);
  const [isStationModalOpen, setIsStationModalOpen] = useState(false);
  const [isEurekaModalOpen, setIsEurekaModalOpen] = useState(false);

  const refreshAllData = async () => {
    try {
      const stationData = await stationApi.getAllStations();
      if (Array.isArray(stationData) && stationData.length > 0) {
        const mergedStations = [...stationData];
        initialMockStations.forEach((mock) => {
          if (!mergedStations.some((s) => s.id === mock.id || s.stationName === mock.stationName)) {
            mergedStations.push(mock);
          }
        });
        setStations(mergedStations);
        setIsLive(true);
      }
    } catch (err) {
      if (!err.response) {
        setIsLive(false);
      }
    }

    try {
      const bookingData = await bookingApi.getAllBookings();
      if (Array.isArray(bookingData) && bookingData.length > 0) {
        setBookings((prev) => {
          const combined = [...bookingData];
          prev.forEach((p) => {
            if (!combined.some((c) => c.id === p.id)) {
              combined.unshift(p);
            }
          });
          return combined;
        });
        const live = bookingData.find((b) => b.status === 'CHARGING' || b.status === 'RESERVED');
        if (live) setActiveSession(live);
      }
    } catch (err) {}

    try {
      const billData = await billingApi.getAllBills();
      if (Array.isArray(billData) && billData.length > 0) {
        setBills(billData);
      }
    } catch (err) {}
  };

  useEffect(() => {
    refreshAllData();
  }, []);

  const handleReservationInitiate = (st) => {
    if (!isAuthenticated) {
      toast.info('Please sign in or continue as demo driver to reserve.');
      navigate('/login');
      return;
    }
    setSelectedStationToReserve(st);
  };

  const handleReservationSuccess = (newBooking, station) => {
    const bookingToStore = {
      ...newBooking,
      stationId: station.id,
      stationName: station.stationName,
      location: station.location,
      station: station,
    };
    setBookings((prev) => [bookingToStore, ...prev.filter((b) => b.id !== bookingToStore.id)]);
    setActiveSession(bookingToStore);
    setStations((prev) => {
      const exists = prev.some((s) => s.id === station.id);
      if (!exists) {
        return [
          {
            ...station,
            availableChargers: Math.max(0, (station.availableChargers || 1) - 1),
            currentLoadKw: (station.currentLoadKw || 0) + (bookingToStore.requestedPowerKw || 50),
          },
          ...prev,
        ];
      }
      return prev.map((s) =>
        s.id === station.id
          ? {
              ...s,
              availableChargers: Math.max(0, s.availableChargers - 1),
              currentLoadKw: (s.currentLoadKw || 0) + (bookingToStore.requestedPowerKw || 50),
            }
          : s
      );
    });
    navigate('/cockpit');
  };

  const handleSessionUpdated = (updatedSession) => {
    setActiveSession(updatedSession);
    setBookings((prev) => prev.map((b) => (b.id === updatedSession.id ? updatedSession : b)));

    if (updatedSession.status === 'COMPLETED' || updatedSession.status === 'CANCELLED') {
      setStations((prev) =>
        prev.map((s) =>
          s.id === updatedSession.stationId
            ? {
                ...s,
                availableChargers: Math.min(s.totalChargers, s.availableChargers + 1),
                currentLoadKw: Math.max(0, (s.currentLoadKw || 0) - (updatedSession.requestedPowerKw || 50)),
              }
            : s
        )
      );
    }
  };

  const handleOpenBill = async (session) => {
    setSelectedSessionForBill(session);
    try {
      const liveBill = await billingApi.getBillBySessionId(session.id);
      setSelectedBillToView(liveBill);
    } catch (err) {
      const existingBill = bills.find((b) => b.sessionId === session.id);
      if (existingBill) {
        setSelectedBillToView(existingBill);
      } else {
        const energy = session.energyConsumedKwh || 24.5;
        const rate = 0.28;
        const baseCost = energy * rate;
        const newBill = {
          id: Date.now(),
          sessionId: session.id,
          userId: user?.id || 1,
          stationId: session.stationId || 1,
          energyConsumedKwh: energy,
          baseRatePerKwh: rate,
          energyCost: parseFloat(baseCost.toFixed(2)),
          peakSurcharge: 0.75,
          totalAmount: parseFloat((baseCost + 0.75).toFixed(2)),
          paymentStatus: 'PENDING',
          issuedAt: new Date().toISOString(),
        };
        setSelectedBillToView(newBill);
        setBills((prev) => [newBill, ...prev]);
      }
    }
  };

  const handlePaymentComplete = (paidBill) => {
    setBills((prev) => prev.map((b) => (b.id === paidBill.id ? paidBill : b)));
    setSelectedBillToView(paidBill);
  };

  const handleStationSaved = (savedStation) => {
    setStations((prev) => {
      const idx = prev.findIndex((s) => s.id === savedStation.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = savedStation;
        return next;
      }
      return [savedStation, ...prev];
    });
  };

  const handleStationDeleted = (id) => {
    setStations((prev) => prev.filter((s) => s.id !== id));
  };

  const handleDeployStation2 = async () => {
    const station2Payload = {
      stationName: 'Lonavala Express Point #2',
      location: 'Mumbai–Pune Expressway, Exit 24',
      totalChargers: 6,
      availableChargers: 6,
      status: 'ACTIVE',
      maxPowerCapacityKw: 120.0,
      currentLoadKw: 0.0,
      pricePerKwh: 0.22,
      chargerType: 'AC_LEVEL_2',
    };

    try {
      const deployed = await stationApi.addStation(station2Payload);
      handleStationSaved(deployed);
      toast.success('Added "Lonavala Express Point #2" to ChargeFlow stations!');
    } catch (err) {
      const fallback = { ...station2Payload, id: Date.now() };
      handleStationSaved(fallback);
      toast.volt('Added "Lonavala Express Point #2" in offline mode', 'Station Added');
    }
  };

  const isAuthScreen = location.pathname === '/login' || location.pathname === '/register';
  const showSidebar = isAuthenticated && !isAuthScreen;

  return (
    <div className="app-viewport">
      {/* Layered 3D Ambient Background */}
      <div className="ambient-backdrop" aria-hidden="true">
        <div className="ambient-grid" />
        <div className="ambient-blob ambient-blob-1" />
        <div className="ambient-blob ambient-blob-2" />
        <div className="ambient-blob ambient-blob-3" />
      </div>

      <Navbar
        activeSession={activeSession}
        isLive={isLive}
        setIsLive={setIsLive}
        onOpenEureka={() => setIsEurekaModalOpen(true)}
      />

      <div className="app-shell-body">
        {showSidebar && <Sidebar activeSession={activeSession} />}

        <main className={`app-main-layout ${showSidebar ? 'app-main-with-sidebar' : ''}`}>
          <Routes>
            <Route
              path="/"
              element={
                <HomePage
                  stations={stations}
                  onReserve={handleReservationInitiate}
                />
              }
            />

            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            <Route
              path="/reservations"
              element={
                <ReservationsPage
                  stations={stations}
                  onCheckInToCharge={(sessionObj, station) => {
                    handleReservationSuccess(sessionObj, station);
                  }}
                />
              }
            />

            <Route
              path="/feedback"
              element={<FeedbackSupportPage stations={stations} defaultTab="feedback" />}
            />

            <Route
              path="/support"
              element={<FeedbackSupportPage stations={stations} defaultTab="support" />}
            />

            <Route
              path="/stations"
              element={
                <ProtectedRoute requireCustomer={true}>
                  <StationsPage
                    stations={stations}
                    onReserve={handleReservationInitiate}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/cockpit"
              element={
                <ProtectedRoute requireCustomer={true}>
                  <CockpitPage
                    session={activeSession}
                    stations={stations}
                    onSessionUpdated={handleSessionUpdated}
                    onOpenBill={handleOpenBill}
                    onReserve={handleReservationInitiate}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/sessions"
              element={
                <ProtectedRoute requireCustomer={true}>
                  <SessionsPage
                    bookings={bookings}
                    stations={stations}
                    onSelectSession={(s) => setActiveSession(s)}
                    onInspectSession={(s) => setSelectedSessionToInspect(s)}
                    onOpenBill={handleOpenBill}
                    onBookingCancelled={(id) => {
                      setBookings((prev) => prev.map((b) => (b.id === id ? { ...b, status: 'CANCELLED' } : b)));
                      refreshAllData();
                    }}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/billing"
              element={
                <ProtectedRoute requireCustomer={true}>
                  <BillingPage
                    bills={bills}
                    stations={stations}
                    onPayBill={(b) => {
                      setSelectedBillToView(b);
                      const matchingSession = bookings.find((s) => s.id === b.sessionId);
                      setSelectedSessionForBill(matchingSession || null);
                    }}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/profile"
              element={
                <ProtectedRoute>
                  <ProfilePage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/settings"
              element={
                <ProtectedRoute>
                  <SettingsPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/grid"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminGridPage
                    stations={stations}
                    onStationUpdated={handleStationSaved}
                    onRefresh={refreshAllData}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/stations"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminStationsPage
                    stations={stations}
                    onAddNew={() => {
                      setStationToEdit(null);
                      setIsStationModalOpen(true);
                    }}
                    onEdit={(st) => {
                      setStationToEdit(st);
                      setIsStationModalOpen(true);
                    }}
                    onInspect={(st) => setSelectedStationToInspect(st)}
                    onStationDeleted={handleStationDeleted}
                    onStationUpdated={handleStationSaved}
                    onDeployStation2={handleDeployStation2}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/users"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <AdminUsersPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/billing"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <BillingPage
                    bills={bills}
                    stations={stations}
                    onPayBill={(b) => {
                      setSelectedBillToView(b);
                      const matchingSession = bookings.find((s) => s.id === b.sessionId);
                      setSelectedSessionForBill(matchingSession || null);
                    }}
                  />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/error-lab"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <ErrorLabPage />
                </ProtectedRoute>
              }
            />

            <Route
              path="/admin/verification"
              element={
                <ProtectedRoute requireAdmin={true}>
                  <FinalVerificationPage />
                </ProtectedRoute>
              }
            />

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </main>
      </div>

      {selectedStationToReserve && (
        <ReserveModal
          station={selectedStationToReserve}
          onClose={() => setSelectedStationToReserve(null)}
          onReservationSuccess={handleReservationSuccess}
        />
      )}

      {selectedStationToInspect && (
        <StationDetailModal
          station={selectedStationToInspect}
          onClose={() => setSelectedStationToInspect(null)}
          onReserve={handleReservationInitiate}
          onEdit={(st) => {
            setSelectedStationToInspect(null);
            setStationToEdit(st);
            setIsStationModalOpen(true);
          }}
        />
      )}

      {selectedSessionToInspect && (
        <SessionDetailModal
          session={selectedSessionToInspect}
          stations={stations}
          onClose={() => setSelectedSessionToInspect(null)}
          onOpenBill={handleOpenBill}
          onSessionUpdated={handleSessionUpdated}
        />
      )}

      {selectedBillToView && (
        <BillingModal
          bill={selectedBillToView}
          session={selectedSessionForBill}
          onClose={() => {
            setSelectedBillToView(null);
            setSelectedSessionForBill(null);
          }}
          onPaymentComplete={handlePaymentComplete}
        />
      )}

      {isStationModalOpen && (
        <StationAdminModal
          stationToEdit={stationToEdit}
          onClose={() => setIsStationModalOpen(false)}
          onSaved={handleStationSaved}
        />
      )}

      {isEurekaModalOpen && (
        <EurekaModal
          isOpen={isEurekaModalOpen}
          onClose={() => setIsEurekaModalOpen(false)}
        />
      )}

      <Footer />

      {location.pathname !== '/feedback' && (
        <Link
          to="/feedback"
          aria-label="Open Driver Feedback"
          style={{
            position: 'fixed',
            right: '20px',
            bottom: '20px',
            zIndex: 90,
            display: 'inline-flex',
            alignItems: 'center',
            gap: '8px',
            padding: '11px 16px',
            borderRadius: '999px',
            background: 'linear-gradient(135deg, var(--primary) 0%, var(--secondary) 100%)',
            color: '#ffffff',
            fontWeight: 700,
            fontSize: '0.84rem',
            boxShadow: '0 10px 28px rgba(37, 99, 235, 0.35)',
            border: '1px solid rgba(255, 255, 255, 0.25)',
            textDecoration: 'none',
          }}
        >
          <MessageSquareHeart size={16} />
          <span>Feedback</span>
        </Link>
      )}
    </div>
  );
}

export function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}

export default App;
