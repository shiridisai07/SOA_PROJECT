import { apiClient } from './apiClient';

export const stationApi = {
  // Fetch all charging stations
  getAllStations: async () => {
    const response = await apiClient.get('/api/stations');
    return response.data;
  },

  // Fetch station by ID
  getStationById: async (id) => {
    const response = await apiClient.get(`/api/stations/${id}`);
    return response.data;
  },

  // Add new charging station (Admin)
  // Payload: { stationName, location, totalChargers, availableChargers, status, maxPowerCapacityKw, currentLoadKw, pricePerKwh, chargerType }
  addStation: async (stationData) => {
    const response = await apiClient.post('/api/stations', stationData);
    return response.data;
  },

  // Update charging station
  updateStation: async (id, stationData) => {
    const response = await apiClient.put(`/api/stations/${id}`, stationData);
    return response.data;
  },

  // Delete charging station
  deleteStation: async (id) => {
    const response = await apiClient.delete(`/api/stations/${id}`);
    return response.data;
  },

  // Allocate grid power & decrement slot
  allocatePower: async (id, powerKw = 50.0) => {
    const response = await apiClient.post(`/api/stations/${id}/allocate-power`, { powerKw });
    return response.data;
  },

  // Release grid power & increment slot
  releasePower: async (id, powerKw = 50.0) => {
    const response = await apiClient.post(`/api/stations/${id}/release-power`, { powerKw });
    return response.data;
  },

  // Update available charger count directly
  updateAvailability: async (id, availableChargers) => {
    const response = await apiClient.put(`/api/stations/${id}/availability`, null, {
      params: { availableChargers },
    });
    return response.data;
  },

  // Update station status (ACTIVE, MAINTENANCE, OFFLINE)
  updateStatus: async (id, status) => {
    const response = await apiClient.put(`/api/stations/${id}/status`, null, {
      params: { status },
    });
    return response.data;
  },
};
