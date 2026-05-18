import { useState, useCallback } from 'react';
import { useCrisisStore } from '../store/crisisStore';
import { signalAPI } from '../utils/api';

export const useAntigravityTraces = () => {
  const { agentTraces, setAgentTraces } = useCrisisStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTraces = useCallback(async () => {
    try {
      setLoading(true);
      const data = await signalAPI.getTraces();
      setAgentTraces(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch agent traces');
    } finally {
      setLoading(false);
    }
  }, [setAgentTraces]);

  const simulateScenario = useCallback(async (scenarioName) => {
    try {
      setLoading(true);
      const data = await signalAPI.simulateScenario(scenarioName);
      
      // Update traces with newly generated entries
      if (data.trace) {
        setAgentTraces([data.trace, ...agentTraces]);
      }
      return data;
    } catch (err) {
      setError(err.message || 'Failed to simulate scenario run');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [agentTraces, setAgentTraces]);

  return {
    traces: agentTraces,
    loading,
    error,
    fetchTraces,
    simulateScenario
  };
};
