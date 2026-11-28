import axios from 'axios';
import { apiClient } from './apiClient';

const DIRECT_FEEDBACK_SUPPORT_URL = 'http://localhost:8086';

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
        url: `${DIRECT_FEEDBACK_SUPPORT_URL}${path}`,
        data,
        params,
        timeout: 6000,
      });
      return directRes.data;
    }
    throw err;
  }
}

export const feedbackSupportApi = {
  // Station Ratings & Driver Feedback (/api/feedback)
  getAllFeedback: () => withGatewayFallback('GET', '/api/feedback'),
  getFeedbackByUser: (userId) => withGatewayFallback('GET', `/api/feedback/user/${userId}`),
  getFeedbackByStation: (stationId) => withGatewayFallback('GET', `/api/feedback/station/${stationId}`),
  submitFeedback: (payload) => withGatewayFallback('POST', '/api/feedback', payload),
  markHelpful: (id) => withGatewayFallback('PUT', `/api/feedback/${id}/helpful`),
  deleteFeedback: (id) => withGatewayFallback('DELETE', `/api/feedback/${id}`),

  // Support Tickets (/api/support)
  getAllTickets: () => withGatewayFallback('GET', '/api/support'),
  getTicketsByUser: (userId) => withGatewayFallback('GET', `/api/support/user/${userId}`),
  getTicketById: (id) => withGatewayFallback('GET', `/api/support/${id}`),
  createTicket: (payload) => withGatewayFallback('POST', '/api/support', payload),
  replyToTicket: (id, payload) => withGatewayFallback('PUT', `/api/support/${id}/reply`, payload),
  updateTicketStatus: (id, status) => withGatewayFallback('PUT', `/api/support/${id}/status`, null, { status }),
  deleteTicket: (id) => withGatewayFallback('DELETE', `/api/support/${id}`),
};
