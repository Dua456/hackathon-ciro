import axios from 'axios';

const API_BASE_URL = 'http://localhost:8000';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

export const crisisAPI = {
  getActive: async () => {
    const res = await api.get('/api/crisis/active');
    return res.data;
  },
  
  detect: async (lat, lng, neighborhood, customSignals = null) => {
    const res = await api.post('/api/crisis/detect', {
      lat,
      lng,
      neighborhood,
      custom_signals: customSignals
    });
    return res.data;
  },

  verify: async (crisisId, status, notes) => {
    const res = await api.post(`/api/crisis/${crisisId}/verify`, {
      status,
      notes
    });
    return res.data;
  },

  retract: async (crisisId, rationale) => {
    const res = await api.post(`/api/crisis/${crisisId}/retract`, {
      rationale
    });
    return res.data;
  }
};

export const resourceAPI = {
  getStatus: async () => {
    const res = await api.get('/api/resources/status');
    return res.data;
  },

  allocateOverride: async (crisisId, allocations) => {
    const res = await api.post('/api/resources/allocate', {
      crisis_id: crisisId,
      allocations
    });
    return res.data;
  }
};

export const signalAPI = {
  getTraces: async () => {
    const res = await api.get('/api/antigravity/traces');
    return res.data;
  },

  simulateScenario: async (scenarioName) => {
    const res = await api.post(`/api/simulate/scenario?scenario_name=${scenarioName}`);
    return res.data;
  }
};
