import { useState, useCallback } from 'react';
import { useCrisisStore } from '../store/crisisStore';
import { crisisAPI } from '../utils/api';

export const useCrisisData = () => {
  const { activeCrises, setCrises, updateCrisis } = useCrisisStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCrises = useCallback(async () => {
    try {
      setLoading(true);
      const data = await crisisAPI.getActive();
      setCrises(data);
      setError(null);
    } catch (err) {
      setError(err.message || 'Failed to fetch active crises');
    } finally {
      setLoading(false);
    }
  }, [setCrises]);

  const verifyCrisis = useCallback(async (id, status, notes) => {
    try {
      setLoading(true);
      const res = await crisisAPI.verify(id, status, notes);
      updateCrisis(id, { status: 'CONFIRMED', verification_notes: res.crisis.verification_notes });
      return res;
    } catch (err) {
      setError(err.message || 'Failed to verify crisis');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [updateCrisis]);

  const retractCrisis = useCallback(async (id, rationale) => {
    try {
      setLoading(true);
      const res = await crisisAPI.retract(id, rationale);
      updateCrisis(id, { 
        status: 'RETRACTED', 
        verification_notes: `RETRACTED: ${rationale}`,
        resources_allocated: {}
      });
      return res;
    } catch (err) {
      setError(err.message || 'Failed to retract crisis');
      throw err;
    } finally {
      setLoading(false);
    }
  }, [updateCrisis]);

  return {
    crises: activeCrises,
    loading,
    error,
    fetchCrises,
    verifyCrisis,
    retractCrisis
  };
};
