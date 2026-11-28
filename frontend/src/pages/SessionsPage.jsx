import React from 'react';
import { BookingsList } from '../components/BookingsList';
import { Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Badge } from '../components/ui/Badge';

export const SessionsPage = ({
  bookings,
  stations,
  onSelectSession,
  onInspectSession,
  onOpenBill,
  onBookingCancelled,
}) => {
  const navigate = useNavigate();

  const handleCockpitSelect = (session) => {
    onSelectSession(session);
    navigate('/cockpit');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
      <div>
        <Badge variant="green" style={{ marginBottom: '10px' }}>
          <Zap size={12} />
          <span>Booking History</span>
        </Badge>
        <h1>My Bookings</h1>
        <p className="page-header-subtitle">
          View past and active charging reservations, inspect session details, or pay pending bills.
        </p>
      </div>

      <BookingsList
        bookings={bookings}
        stations={stations}
        onSelectSession={handleCockpitSelect}
        onInspectSession={onInspectSession}
        onOpenBill={onOpenBill}
        onBookingCancelled={onBookingCancelled}
      />
    </div>
  );
};
