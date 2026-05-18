import React from 'react';
import { useCrisisStore } from './store/crisisStore';
import Dashboard from './pages/Dashboard';
import CrisisDetail from './pages/CrisisDetail';
import ResourceManagement from './pages/ResourceManagement';
import SignalAnalysis from './pages/SignalAnalysis';
import AgentTraces from './pages/AgentTraces';
import SimulationPage from './pages/SimulationPage';

export default function App() {
  const { activeTab } = useCrisisStore();

  // Fast responsive Zustand SPA routing
  switch (activeTab) {
    case 'detail':
      return <CrisisDetail />;
    case 'resources':
      return <ResourceManagement />;
    case 'signals':
      return <SignalAnalysis />;
    case 'traces':
      return <AgentTraces />;
    case 'simulate':
      return <SimulationPage />;
    case 'dashboard':
    default:
      return <Dashboard />;
  }
}
