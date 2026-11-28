import axios from 'axios';

// Service Port & Topology Definitions
export const MICROSERVICES = [
  {
    id: 'eureka-server',
    name: 'Eureka Discovery Server',
    port: 8761,
    url: 'http://localhost:8761',
    description: 'Dynamic Service Registry & Instance Catalog',
    protocol: 'Netflix Eureka',
    category: 'INFRASTRUCTURE',
  },
  {
    id: 'api-gateway',
    name: 'API Gateway',
    port: 8080,
    url: 'http://localhost:8080',
    description: 'Spring Cloud Gateway, Global CORS & Routing to lb://',
    protocol: 'HTTP / WebFlux',
    category: 'GATEWAY',
  },
  {
    id: 'user-service',
    name: 'User & Auth Service',
    port: 8081,
    url: 'http://localhost:8080/api/users',
    description: 'JWT Authentication, RBAC (ROLE_CUSTOMER, ROLE_ADMIN), User Registry',
    protocol: 'REST / Spring Data JPA',
    category: 'CORE_SERVICE',
  },
  {
    id: 'station-service',
    name: 'Station & Grid Service',
    port: 8082,
    url: 'http://localhost:8080/api/stations',
    description: 'Station CRUD, Max Power (kW), Atomic Slot & Power Allocation',
    protocol: 'REST / Spring Data JPA',
    category: 'CORE_SERVICE',
  },
  {
    id: 'booking-service',
    name: 'Booking & Session Service',
    port: 8083,
    url: 'http://localhost:8080/api/bookings',
    description: 'Plug-in, Real-time Telemetry (kWh, SoC%), Feign Orchestrator',
    protocol: 'REST / OpenFeign',
    category: 'CORE_SERVICE',
  },
  {
    id: 'billing-service',
    name: 'Billing & Tariff Service',
    port: 8084,
    url: 'http://localhost:8080/api/billing',
    description: 'Dynamic Session Tariffs, Surcharges & Payment Settlement',
    protocol: 'REST / Spring Data JPA',
    category: 'CORE_SERVICE',
  },
  {
    id: 'reservation-service',
    name: 'Reservation Service',
    port: 8085,
    url: 'http://localhost:8085/api/reservations',
    description: 'Advance Time-Slot & Charging Bay Reservations',
    protocol: 'REST / Spring Data JPA',
    category: 'CORE_SERVICE',
  },
  {
    id: 'feedback-support-service',
    name: 'Feedback & Support Service',
    port: 8086,
    url: 'http://localhost:8086/api/feedback',
    description: 'Driver Ratings, Reviews & 24/7 Support Ticketing',
    protocol: 'REST / Spring Data JPA',
    category: 'CORE_SERVICE',
  },
];

export const eurekaApi = {
  // Probe a single microservice health
  checkServiceHealth: async (service) => {
    const startTime = performance.now();
    try {
      // Ping via gateway or direct
      const response = await axios.get(service.url, { 
        timeout: 2500,
        headers: { Accept: 'application/json, text/html' }
      });
      const latencyMs = Math.round(performance.now() - startTime);
      return {
        ...service,
        status: 'UP',
        statusCode: response.status,
        latencyMs,
        instances: 1,
        lastChecked: new Date().toISOString(),
      };
    } catch (err) {
      const latencyMs = Math.round(performance.now() - startTime);
      if (err.response) {
        // Returned HTTP status (e.g. 401/403/404) -> service is UP and responding
        return {
          ...service,
          status: 'UP',
          statusCode: err.response.status,
          latencyMs,
          instances: 1,
          lastChecked: new Date().toISOString(),
        };
      }
      // Offline / Unreachable
      return {
        ...service,
        status: 'DOWN',
        error: err.message,
        latencyMs,
        instances: 0,
        lastChecked: new Date().toISOString(),
      };
    }
  },

  // Probe all microservices simultaneously
  checkAllServices: async () => {
    const results = await Promise.all(
      MICROSERVICES.map((srv) => eurekaApi.checkServiceHealth(srv))
    );
    const onlineCount = results.filter((r) => r.status === 'UP').length;
    return {
      services: results,
      totalCount: MICROSERVICES.length,
      onlineCount,
      allHealthy: onlineCount === MICROSERVICES.length,
      eurekaRegistered: results.find((r) => r.id === 'eureka-server')?.status === 'UP',
      timestamp: new Date().toISOString(),
    };
  },
};
