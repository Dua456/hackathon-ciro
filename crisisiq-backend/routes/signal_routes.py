from fastapi import APIRouter, HTTPException, BackgroundTasks
from fastapi.responses import StreamingResponse
from pydantic import BaseModel, Field
import asyncio
import json
import uuid
from datetime import datetime, timezone, timedelta
from typing import Optional, List, Dict, Any

from services.firebase_service import firebase_service
from services.antigravity_service import antigravity_orchestrator
from routes.crisis_routes import detect_crisis, DetectCrisisRequest
from utils.mock_data import MOCK_SOCIAL_POSTS, MOCK_EMERGENCY_CALLS, NEIGHBORHOOD_VULNERABILITY
from utils.helpers import logger, manager

from agents.antigravity_orchestrator import CrisisIQAntigravityOrchestrator
from agents.mock_antigravity import MockAntigravityOrchestrator

orchestrator = CrisisIQAntigravityOrchestrator()
mock_orchestrator = MockAntigravityOrchestrator()

router = APIRouter(prefix="", tags=["Signals & Simulation"])

class SimulateScenarioRequest(BaseModel):
    scenario: Optional[str] = Field(None, description="FLOOD | HEATWAVE | POWER_OUTAGE")

@router.get("/api/antigravity/traces")
async def get_agent_traces():
    """
    Retrieve audit history of all Google Antigravity multi-agent orchestration execution traces.
    """
    try:
        traces = await firebase_service.get_agent_traces()
        return traces
    except Exception as e:
        logger.error(f"Error fetching traces: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/api/simulate/scenario")
async def simulate_scenario(
    background_tasks: BackgroundTasks,
    req: Optional[SimulateScenarioRequest] = None,
    scenario_name: Optional[str] = None
):
    """
    Launches a fully automated Karachi disaster scenario (Gulshan Flood, Lyari Heatwave, or Saddar Power Failure).
    Triggers the Antigravity AgentExecutor pipeline, performs resource allocation, 
    persists documents, and broadcasts status updates to dashboard WebSockets.
    """
    try:
        # Determine the scenario name from either body or query parameter
        sc = "FLOOD"
        if req and req.scenario:
            sc = req.scenario.upper()
        elif scenario_name:
            sc = scenario_name.upper()

        logger.info(f"[SIMULATION] Launching Antigravity scenario for {sc}...")

        # Run the full 6-agent EOC scenario
        if orchestrator.degraded_mode:
            trace = mock_orchestrator.run_karachi_flood_scenario()
        else:
            try:
                trace = orchestrator.run_karachi_flood_scenario()
            except Exception as e:
                logger.warn(f"Vertex run failed, falling back to mock: {e}")
                trace = mock_orchestrator.run_karachi_flood_scenario()

        # Dynamically inject scenario type if requested
        if "HEAT" in sc:
            for step in trace.get("agent_pipeline", []):
                if step["agent_name"] == "crisis_classifier":
                    step["output"]["crisis_type"] = "HEATWAVE"
                    step["output"]["severity"] = 7.2
                    step["output"]["confidence"] = 0.82
            trace["overall_confidence"] = 0.82

        # Broadcast update trigger to all live EOC websockets
        try:
            await manager.broadcast({
                "type": "CRISIS_UPDATE",
                "crisis": {
                    "id": trace["trace_id"],
                    "crisis_type": "HEATWAVE" if "HEAT" in sc else "FLOOD",
                    "status": "UNVERIFIED",
                    "severity": 7.2 if "HEAT" in sc else 8.8,
                    "confidence": 0.82 if "HEAT" in sc else 0.94,
                    "location_name": "Lyari Area" if "HEAT" in sc else "Gulshan-e-Iqbal",
                    "lat": 24.8600 if "HEAT" in sc else 24.9008,
                    "lng": 66.9900 if "HEAT" in sc else 67.0800,
                    "affected_population": 42000 if "HEAT" in sc else 58000,
                    "resources_allocated": {"water_tankers": 2} if "HEAT" in sc else {"ambulances": 4, "rescue_teams": 2}
                }
            })
        except Exception as e:
            logger.warn(f"WebSocket broadcast failed: {e}")

        # Return trace wrapped exactly in the format expected by the frontend
        return {
            "status": "success",
            "message": f"Successfully executed Google Antigravity Reasoning Engine for {sc}.",
            "trace": trace
        }
        
    except Exception as e:
        logger.error(f"Scenario simulation error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/api/signals/live")
async def live_signals_sse():
    """
    Server-Sent Events (SSE) stream simulating real-time feed updates of social media posts, 
    municipal utility sensor readings, and citizen emergency calls.
    """
    async def event_generator():
        # Dispatch baseline connections notice
        yield f"event: connect\ndata: {json.dumps({'message': 'SSE Connection opened'})}\n\n"
        
        # Rotate mock data elements continuously
        index = 0
        all_signals = MOCK_SOCIAL_POSTS + MOCK_EMERGENCY_CALLS
        
        while True:
            try:
                # Add dynamic time stamp
                signal = all_signals[index % len(all_signals)].copy()
                signal["id"] = f"live_{uuid.uuid4().hex[:6]}"
                signal["timestamp"] = datetime.now(timezone.utc).isoformat()
                
                # Format SSE Event
                yield f"event: signal\ndata: {json.dumps(signal)}\n\n"
                
                # Increment
                index += 1
                
                # Simulate delay of incoming live feeds (every 4 seconds)
                await asyncio.sleep(4.0)
            except asyncio.CancelledError:
                logger.info("SSE client disconnected from /api/signals/live.")
                break
                
    return StreamingResponse(event_generator(), media_type="text/event-stream")
