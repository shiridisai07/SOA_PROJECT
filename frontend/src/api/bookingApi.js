import { apiClient } from './apiClient';

export const bookingApi = {
  // Reserve a charging slot (Atomic power check & slot decrement)
  // Payload: { userId, stationId, requestedPowerKw }
  reserveSession: async (reservationData) => {
    const response = await apiClient.post('/api/bookings/reserve', reservationData);
    return response.data;
  },

  // Vehicle Plug-in Event: Starts active charging session
  plugIn: async (sessionId) => {
    const response = await apiClient.post(`/api/bookings/${sessionId}/plug-in`);
    return response.data;
  },

  // Stream/Update Real-Time Telemetry
  // Payload: { energyConsumedKwh, currentChargingRateKw, batterySoCPercentage }
  updateTelemetry: async (sessionId, telemetry) => {
    const response = await apiClient.put(`/api/bookings/${sessionId}/telemetry`, telemetry);
    return response.data;
  },

  // Vehicle Unplug / Stop Session (Auto releases grid power & generates bill)
  stopSession: async (sessionId) => {
    const response = await apiClient.post(`/api/bookings/${sessionId}/stop`);
    return response.data;
  },

  // Cancel reservation
  cancelBooking: async (sessionId) => {
    const response = await apiClient.put(`/api/bookings/${sessionId}/cancel`);
    return response.data;
  },

  // Get all bookings (Admin)
  getAllBookings: async () => {
    const response = await apiClient.get('/api/bookings');
    return response.data;
  },

  // Get active charging sessions
  getActiveSessions: async () => {
    const response = await apiClient.get('/api/bookings/active');
    return response.data;
  },

  // Get single booking by ID
  getBookingById: async (id) => {
    const response = await apiClient.get(`/api/bookings/${id}`);
    return response.data;
  },

  // Get bookings for specific user
  getBookingsByUserId: async (userId) => {
    const response = await apiClient.get(`/api/bookings/user/${userId}`);
    return response.data;
  },

  // Get bookings for specific station
  getBookingsByStationId: async (stationId) => {
    const response = await apiClient.get(`/api/bookings/station/${stationId}`);
    return response.data;
  },
};
