import { apiClient } from './apiClient';

export const authApi = {
  // Register a new user (Customer or Admin)
  // Payload: { name, email, password, phone, role }
  register: async (userData) => {
    const response = await apiClient.post('/api/users/register', userData);
    return response.data;
  },

  // User Login
  // Payload: { email, password }
  login: async (credentials) => {
    const response = await apiClient.post('/api/users/login', credentials);
    return response.data;
  },

  // Get all users (Admin view)
  getAllUsers: async () => {
    const response = await apiClient.get('/api/users');
    return response.data;
  },

  // Get user by ID
  getUserById: async (userId) => {
    const response = await apiClient.get(`/api/users/${userId}`);
    return response.data;
  },
};
