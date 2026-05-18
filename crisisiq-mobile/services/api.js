import axios from 'axios';

// 10.0.2.2 points to local dev machine localhost from Android Emulator
const API_BASE_URL = 'http://127.0.0.1:8000/api';

const client = axios.create({
  baseURL: API_BASE_URL,
  timeout: 8000,
  headers: {
    'Content-Type': 'application/json'
  }
});

export const crisisAPI = {
  getActive: async () => {
    try {
      const res = await client.get('/crisis/active');
      return res.data;
    } catch (e) {
      console.warn("REST active crises fetch fallback mocks triggered.", e.message);
      return [
        {
          id: "Flood_Gulshan_2108",
          crisis_type: "FLOOD",
          status: "CONFIRMED",
          severity: 8.8,
          confidence: 0.94,
          location_name: "Gulshan-e-Iqbal",
          lat: 24.9008,
          lng: 67.0800,
          affected_population: 58000,
          affected_radius_km: 1.5,
          resources_allocated: { ambulances: 4, rescue_teams: 2 }
        },
        {
          id: "Heatwave_Lyari_88921",
          crisis_type: "HEATWAVE",
          status: "UNVERIFIED",
          severity: 7.2,
          confidence: 0.82,
          location_name: "Lyari Area",
          lat: 24.8600,
          lng: 66.9900,
          affected_population: 42000,
          affected_radius_km: 0.8,
          resources_allocated: { water_tankers: 2 }
        }
      ];
    }
  },
  
  verify: async (id, status, notes) => {
    const res = await client.post(`/crisis/verify/${id}`, { status, notes });
    return res.data;
  },
  
  retract: async (id, rationale) => {
    const res = await client.post(`/crisis/retract/${id}`, { rationale });
    return res.data;
  }
};

export const resourceAPI = {
  getStatus: async () => {
    try {
      const res = await client.get('/resource/status');
      return res.data;
    } catch (e) {
      return {
        ambulances: { total: 10, available: 6, deployed: 4 },
        police_units: { total: 15, available: 15, deployed: 0 },
        rescue_teams: { total: 5, available: 3, deployed: 2 },
        water_tankers: { total: 6, available: 4, deployed: 2 }
      };
    }
  }
};

export const simulationAPI = {
  trigger: async (scenario) => {
    const res = await client.post('/signal/simulate', { scenario });
    return res.data;
  }
};
