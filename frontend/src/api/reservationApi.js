import axios from 'axios';
import { apiClient } from './apiClient';

const DIRECT_RESERVATION_URL = 'http://localhost:8085';

// Try API Gateway (:8080) first; if the external gateway lacks the new route (404/network),
// transparently reach reservation-service (:8085) directly so both modes always stay live.
async function withGatewayFallback(method, path, data, params) {
  try {
    const res = await apiClient.request({ method, url: path, data, params });
    return res.data;
  } catch (err) {
    const status = err?.response?.status;
    const isLocalhost = typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');
    if (isLocalhost && (!err?.response || status === 404 || status === 502 || status === 503)) {
      const directRes = await axios.request({
        method,
        url: `${DIRECT_RESERVATION_URL}${path}`,
        data,
        params,
        timeout: 6000,
      });
      return directRes.data;
    }
    throw err;
  }
}

export const reservationApi = {
  getAllReservations: () => withGatewayFallback('GET', '/api/reservations'),
  getReservationById: (id) => withGatewayFallback('GET', `/api/reservations/${id}`),
  getReservationsByUser: (userId) => withGatewayFallback('GET', `/api/reservations/user/${userId}`),
  getReservationsByStation: (stationId) => withGatewayFallback('GET', `/api/reservations/station/${stationId}`),
  createReservation: (payload) => withGatewayFallback('POST', '/api/reservations', payload),
  rescheduleReservation: (id, payload) => withGatewayFallback('PUT', `/api/reservations/${id}/reschedule`, payload),
  checkInReservation: (id) => withGatewayFallback('PUT', `/api/reservations/${id}/check-in`),
  updateStatus: (id, status) => withGatewayFallback('PUT', `/api/reservations/${id}/status`, null, { status }),
  cancelReservation: (id) => withGatewayFallback('PUT', `/api/reservations/${id}/cancel`),
  deleteReservation: (id) => withGatewayFallback('DELETE', `/api/reservations/${id}`),
};
