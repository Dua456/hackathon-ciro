import { create } from 'zustand';

export const useCrisisStore = create((set, get) => ({
  activeCrises: [],
  resourcePools: {
    ambulances: { total: 10, available: 10, deployed: 0, returning: 0 },
    police_units: { total: 15, available: 15, deployed: 0, returning: 0 },
    rescue_teams: { total: 5, available: 5, deployed: 0, returning: 0 },
    shelters: { total: 3, available: 3, deployed: 0, returning: 0 },
    generators: { total: 8, available: 8, deployed: 0, returning: 0 },
    water_tankers: { total: 6, available: 6, deployed: 0, returning: 0 },
    drones: { total: 4, available: 4, deployed: 0, returning: 0 }
  },
  signalFeed: [],
  agentTraces: [],
  selectedCrisisId: null,
  activeScenario: null,
  isSimulating: false,
  connectionStatus: 'DISCONNECTED', // CONNECTED, CONNECTING, DISCONNECTED
  activeTab: 'dashboard', // dashboard, detail, resources, signals, traces, simulate

  setActiveTab: (tab) => set({ activeTab: tab }),

  setConnectionStatus: (status) => set({ connectionStatus: status }),
  
  setCrises: (crises) => set({ activeCrises: crises }),
  
  updateCrisis: (crisisId, updatedData) => set((state) => ({
    activeCrises: state.activeCrises.map((c) => 
      c.id === crisisId ? { ...c, ...updatedData } : c
    )
  })),

  addCrisis: (crisis) => set((state) => {
    if (state.activeCrises.some(c => c.id === crisis.id)) {
      return {
        activeCrises: state.activeCrises.map(c => c.id === crisis.id ? crisis : c)
      };
    }
    return { activeCrises: [crisis, ...state.activeCrises] };
  }),

  setResourcePools: (pools) => set({ resourcePools: pools }),

  addSignal: (signal) => set((state) => {
    const exists = state.signalFeed.some(s => s.id === signal.id);
    if (exists) return {};
    return { signalFeed: [signal, ...state.signalFeed].slice(0, 50) };
  }),

  setSignalFeed: (signals) => set({ signalFeed: signals }),

  addTrace: (trace) => set((state) => {
    const filtered = state.agentTraces.filter(t => t.id !== trace.id);
    return { agentTraces: [trace, ...filtered] };
  }),

  setAgentTraces: (traces) => set({ agentTraces: traces }),

  setSelectedCrisisId: (id) => set({ selectedCrisisId: id }),

  setActiveScenario: (scenario) => set({ activeScenario: scenario }),

  setIsSimulating: (isSimulating) => set({ isSimulating }),

  retractCrisisLocal: (crisisId, rationale) => set((state) => ({
    activeCrises: state.activeCrises.map((c) => 
      c.id === crisisId ? { ...c, status: 'RETRACTED', verification_notes: `RETRACTED BY OPERATOR: ${rationale}` } : c
    ),
    selectedCrisisId: state.selectedCrisisId === crisisId ? null : state.selectedCrisisId
  }))
}));
