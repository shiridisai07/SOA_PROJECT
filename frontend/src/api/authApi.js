import axios from 'axios';
import { apiClient } from './apiClient';

const GATEWAY_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';
const DIRECT_USER_SERVICE_URL = 'https://chargeflow-user.onrender.com';

const isTransientGatewayFailure = (err) => {
  const status = err?.response?.status;
  return !err?.response || status === 502 || status === 503 || status === 504;
};

const requestWithFallback = async (method, path, data) => {
  try {
    const response = await apiClient.request({
      method,
      url: path,
      data,
      suppressErrorLog: true,
    });
    return response.data;
  } catch (err) {
    if (!isTransientGatewayFailure(err)) {
      throw err;
    }

    // If deployed gateway returned 502/503/504 while waking up, retry directly against user-service
    if (GATEWAY_URL.includes('chargeflow-gateway.onrender.com')) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      const token = localStorage.getItem('voltgrid_token');
      const fallbackRes = await axios.request({
        method,
        url: `${DIRECT_USER_SERVICE_URL}${path}`,
        data,
        timeout: 60000,
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });
      return fallbackRes.data;
    }

    throw err;
  }
};

export const authApi = {
  // Register a new user (Customer or Admin)
  // Payload: { name, email, password, phone, role }
  register: async (userData) => requestWithFallback('post', '/api/users/register', userData),

  // User Login
  // Payload: { email, password }
  login: async (credentials) => requestWithFallback('post', '/api/users/login', credentials),

  // Get all users (Admin view)
  getAllUsers: async () => requestWithFallback('get', '/api/users'),

  // Get user by ID
  getUserById: async (userId) => requestWithFallback('get', `/api/users/${userId}`),
};
