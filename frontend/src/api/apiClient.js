import axios from 'axios';

// The API Gateway coordinates all microservices on port 8080
const BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  timeout: 60000,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request Interceptor: Attach JWT Token if available
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('voltgrid_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle errors cleanly
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (!error.config?.suppressErrorLog) {
      const message = error.response?.data?.message || error.response?.data?.error || error.message;
      console.warn(`[VoltGrid API Error]: ${error.config?.url} -> ${message}`);
    }
    return Promise.reject(error);
  }
);

// Health check utility: tests API Gateway (:8080) and core services
export const checkGatewayHealth = async () => {
  const start = performance.now();
  try {
    const res = await apiClient.get('/api/users', { timeout: 15000, suppressErrorLog: true });
    const latencyMs = Math.round(performance.now() - start);
    return { online: true, status: res.status, latencyMs, service: 'user-service' };
  } catch (err) {
    const latencyMs = Math.round(performance.now() - start);
    if (err.response) {
      const status = err.response.status;
      // 502/503/504 means Render proxy or upstream microservice is still waking up
      if (status >= 502 && status <= 504) {
        return { online: false, waking: true, status, latencyMs, service: 'api-gateway' };
      }
      return { online: true, status, latencyMs, service: 'api-gateway' };
    }
    // Connection refused / Network error (backend server is not running)
    return { online: false, error: err.message || 'Connection refused', latencyMs };
  }
};

