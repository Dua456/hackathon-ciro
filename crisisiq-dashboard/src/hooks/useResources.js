import { useState, useCallback } from 'react';
import { useCrisisStore } from '../store/crisisStore';
import { resourceAPI } from '../utils/api';

export const useResources = () => {
  const { resourcePools, setResourcePools, updateCrisis } = useCrisisStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchResources = useCallback(async () => {
    try {
      setLoading(true);
      const data = await resourceAPI.getStatus();
      setResourcePools(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch resource statuses');
    } finally {
      setLoading(false);
    }
  }, [setResourcePools]);

  const allocateOverride = useCallback(async (crisisId, allocations) => {
    try {
      setLoading(true);
      const res = await resourceAPI.allocateOverride(crisisId, allocations);
      
      // Update specific crisis resource lists
      updateCrisis(crisisId, { resources_allocated: res.allocated_units });
      
      // Re-poll general pools
      const pools = await resourceAPI.getStatus();
      setResourcePools(pools);
      
      return res;
    } catch (err) {
      setError(err.message || 'Failed to allocate resource overrides');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [setResourcePools, updateCrisis]);

  return {
    resources: resourcePools,
    loading,
    error,
    fetchResources,
    allocateOverride
  };
};
