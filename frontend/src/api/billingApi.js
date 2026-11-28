import { apiClient } from './apiClient';

export const billingApi = {
  // Get generated bill for a specific charging session
  getBillBySessionId: async (sessionId) => {
    const response = await apiClient.get(`/api/billing/session/${sessionId}`);
    return response.data;
  },

  // Get single bill by Bill ID
  getBillById: async (billId) => {
    const response = await apiClient.get(`/api/billing/${billId}`);
    return response.data;
  },

  // Get all bills for a specific user
  getBillsByUserId: async (userId) => {
    const response = await apiClient.get(`/api/billing/user/${userId}`);
    return response.data;
  },

  // Get all bills in system (Admin view)
  getAllBills: async () => {
    const response = await apiClient.get('/api/billing');
    return response.data;
  },

  // Pay bill
  // Payload: { paymentMethod: 'CREDIT_CARD' | 'UPI' | 'WALLET', amount: number }
  payBill: async (billId, paymentData) => {
    const response = await apiClient.post(`/api/billing/${billId}/pay`, paymentData);
    return response.data;
  },

  // Manual bill generation if needed
  generateBill: async (data) => {
    const response = await apiClient.post('/api/billing/generate', data);
    return response.data;
  },
};
