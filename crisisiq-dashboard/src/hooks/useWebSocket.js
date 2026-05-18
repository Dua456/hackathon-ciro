import { useEffect, useRef, useCallback } from 'react';
import { useCrisisStore } from '../store/crisisStore';
import { resourceAPI } from '../utils/api';

export const useWebSocket = () => {
  const ws = useRef(null);
  const reconnectTimeout = useRef(null);
  const { 
    addCrisis, 
    updateCrisis, 
    addTrace, 
    setConnectionStatus,
    setResourcePools
  } = useCrisisStore();

  const syncResourcePools = async () => {
    try {
      const status = await resourceAPI.getStatus();
      setResourcePools(status);
    } catch (e) {
      console.warn("Failed to sync resources:", e);
    }
  };

  const connect = useCallback(() => {
    setConnectionStatus('CONNECTING');
    
    // Connect to native FastAPI WebSocket Gateway
    const wsUrl = 'ws://localhost:8000/ws/dashboard';
    ws.current = new WebSocket(wsUrl);

    ws.current.onopen = () => {
      console.log('Connected to CrisisIQ Live Operations WebSocket Gateway');
      setConnectionStatus('CONNECTED');
      syncResourcePools();
    };

    ws.current.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        console.log('WebSocket Message Received:', payload);

        switch (payload.event) {
          case 'CRISIS_DETECTED':
            if (payload.crisis) {
              addCrisis(payload.crisis);
            }
            if (payload.trace) {
              addTrace(payload.trace);
            }
            syncResourcePools();
            break;
          
          case 'CRISIS_VERIFIED':
            if (payload.crisis_id && payload.status) {
              updateCrisis(payload.crisis_id, {
                status: payload.status,
                verification_notes: payload.notes,
                ...payload.crisis
              });
            }
            syncResourcePools();
            break;

          case 'CRISIS_RETRACTED':
            if (payload.crisis_id) {
              updateCrisis(payload.crisis_id, {
                status: 'RETRACTED',
                verification_notes: `RETRACTED: ${payload.rationale}`,
                ...payload.crisis
              });
            }
            syncResourcePools();
            break;

          case 'RESOURCES_MANUALLY_ALLOCATED':
            if (payload.crisis_id && payload.resources_allocated) {
              updateCrisis(payload.crisis_id, {
                resources_allocated: payload.resources_allocated
              });
            }
            syncResourcePools();
            break;

          default:
            console.log('Unhandled WebSockets Broadcast Event:', payload);
        }
      } catch (err) {
        console.error('Error parsing WebSocket frame content:', err);
      }
    };

    ws.current.onclose = () => {
      console.log('Disconnected from CrisisIQ Operations Gateway. Reconnecting in 3s...');
      setConnectionStatus('DISCONNECTED');
      
      // Auto-reconnection logic
      reconnectTimeout.current = setTimeout(() => {
        connect();
      }, 3000);
    };

    ws.current.onerror = (err) => {
      console.error('WebSocket Error:', err);
      ws.current.close();
    };
  }, [addCrisis, updateCrisis, addTrace, setConnectionStatus, setResourcePools]);

  useEffect(() => {
    connect();

    return () => {
      if (ws.current) {
        ws.current.close();
      }
      if (reconnectTimeout.current) {
        clearTimeout(reconnectTimeout.current);
      }
    };
  }, [connect]);

  return {
    sendMessage: (msg) => {
      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        ws.current.send(JSON.stringify(msg));
      }
    }
  };
};
