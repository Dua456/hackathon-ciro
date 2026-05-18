from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, Field
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional
import uuid

from models.crisis import Crisis, CrisisStatus, CrisisType, UncertaintyRange
from services.firebase_service import firebase_service
from services.antigravity_service import antigravity_orchestrator
from agents.false_alarm_handler import false_alarm_agent
from agents.signal_collector import signal_collector_agent
from utils.helpers import logger, manager

router = APIRouter(prefix="/api/crisis", tags=["Crisis"])

class DetectCrisisRequest(BaseModel):
    lat: float = Field(..., example=24.9008)
    lng: float = Field(..., example=67.0800)
    neighborhood: str = Field(..., example="Gulshan-e-Iqbal")
    custom_signals: Optional[List[Dict[str, Any]]] = None

class VerifyCrisisRequest(BaseModel):
    status: str = Field(..., description="CONFIRMED | PROBABLE | RESOLVED")
    notes: str = Field(..., example="Ground inspection teams confirmed water flow from University Road is receding.")

class RetractCrisisRequest(BaseModel):
    rationale: str = Field(..., example="False alarm triggered by a localized broken pipe, not rain flooding.")

@router.post("/detect")
async def detect_crisis(req: DetectCrisisRequest, background_tasks: BackgroundTasks):
    """
    Trigger the complete Google Antigravity crisis detection, classification, 
    and resource allocation multi-agent pipeline.
    """
    try:
        logger.info(f"Triggering crisis detection pipeline for zone: {req.neighborhood}")
        
        # 1. Gather signals (use collector if no custom signals are sent)
        if req.custom_signals:
            raw_signals = req.custom_signals
        else:
            raw_signals = await signal_collector_agent.collect_from_sources(req.lat, req.lng, req.neighborhood)
            
        if not raw_signals:
            raise HTTPException(status_code=400, detail="No active signals detected in proximity coordinates.")

        # 2. Execute multi-agent Antigravity pipeline
        trace = await antigravity_orchestrator.execute_pipeline(raw_signals, req.neighborhood)
        
        # 3. Formulate and persist the new Crisis document
        fused = trace["steps"]["signal_interpretation"]["outputs"]["fused_signals"]
        scoring = trace["steps"]["confidence_scoring"]["outputs"]
        classification = scoring["classification"]
        false_alarm = scoring["false_alarm_check"]
        priority = trace["steps"]["priority_ranking"]["outputs"]
        allocations = trace["steps"]["resource_tradeoffs"]["outputs"]
        
        crisis_id = f"crisis_{uuid.uuid4().hex[:8]}"
        
        # Map uncertainty values
        u_range = None
        if "uncertainty_range" in priority:
            u_range = UncertaintyRange(
                min_radius_km=priority["uncertainty_range"]["min_radius_km"],
                max_radius_km=priority["uncertainty_range"]["max_radius_km"],
                min_population=priority["uncertainty_range"]["min_population"],
                max_population=priority["uncertainty_range"]["max_population"],
                min_duration_hours=priority["uncertainty_range"]["min_duration_hours"],
                max_duration_hours=priority["uncertainty_range"]["max_duration_hours"]
            )
            
        contradictory = []
        if classification.get("contradiction_rationale"):
            contradictory.append({
                "source": "discrepancy_detector",
                "rationale": classification["contradiction_rationale"]
            })

        crisis = Crisis(
            id=crisis_id,
            crisis_type=CrisisType(classification["crisis_type"]),
            status=CrisisStatus(false_alarm["status"]),
            severity=classification["severity"],
            confidence=classification["confidence"],
            affected_radius_km=classification["affected_radius_km"],
            affected_population=classification["affected_population"],
            expected_duration_hours=classification["expected_duration_hours"],
            peak_impact_time=datetime.fromisoformat(classification["peak_impact_time"]),
            spread_risk=classification["spread_risk"],
            uncertainty_range=u_range,
            lat=req.lat,
            lng=req.lng,
            location_name=req.neighborhood,
            signals=fused,
            triggered_escalation=false_alarm["escalate"],
            human_escalated=False,
            verification_notes=false_alarm["recommended_action"],
            contradictory_signals=contradictory
        )
        
        # Convert models to dictionaries for persistence
        crisis_dict = crisis.model_dump()
        crisis_dict["resources_allocated"] = allocations.get("allocated_units", {})
        
        # Store in database
        await firebase_service.save_crisis(crisis_id, crisis_dict)
        
        # If unverified, register SLA human escalation timer
        if crisis.status == CrisisStatus.UNVERIFIED:
            await false_alarm_agent.start_escalation_timer(crisis_id)
            
        # 4. Broadcast update to WebSockets
        ws_payload = {
            "event": "CRISIS_DETECTED",
            "crisis": crisis_dict,
            "trace_id": trace["id"]
        }
        background_tasks.add_task(manager.broadcast, ws_payload)
        
        return {
            "message": "Crisis detection pipeline executed successfully.",
            "crisis_id": crisis_id,
            "status": crisis.status.value,
            "priority_score": allocations.get("priority_score", 0.0),
            "trace": trace
        }
    except Exception as e:
        logger.error(f"Error in detect_crisis route: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/active")
async def get_active_crises():
    """
    Get all active crises that are not resolved or retracted.
    """
    try:
        crises = await firebase_service.get_all_crises()
        active = [
            c for c in crises 
            if c.get("status") not in [CrisisStatus.RESOLVED.value, CrisisStatus.RETRACTED.value]
        ]
        return active
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{id}/verify")
async def verify_crisis(id: str, req: VerifyCrisisRequest, background_tasks: BackgroundTasks):
    """
    Field verification update. Operator confirms, elevates, or resolves the incident.
    """
    try:
        crisis_data = await firebase_service.get_crisis(id)
        if not crisis_data:
            raise HTTPException(status_code=404, detail="Crisis incident not found.")
            
        # Update status
        old_status = crisis_data["status"]
        crisis_data["status"] = req.status
        crisis_data["verification_notes"] = req.notes
        crisis_data["updated_at"] = datetime.now(timezone.utc).isoformat()
        
        # If transitioning away from unverified, stop timer
        if old_status == CrisisStatus.UNVERIFIED.value:
            # Pop timer
            from agents.false_alarm_handler import UNVERIFIED_ESCALATION_TIMERS
            UNVERIFIED_ESCALATION_TIMERS.pop(id, None)
            
        if req.status == CrisisStatus.RESOLVED.value:
            # Release allocated units
            from agents.resource_allocator import resource_allocator_agent
            allocated = crisis_data.get("resources_allocated", {})
            if allocated:
                await resource_allocator_agent.release_resources(id, allocated)
                
        await firebase_service.save_crisis(id, crisis_data)
        
        # Push real-time WS update
        ws_payload = {
            "event": "CRISIS_VERIFIED",
            "crisis_id": id,
            "status": req.status,
            "notes": req.notes,
            "crisis": crisis_data
        }
        background_tasks.add_task(manager.broadcast, ws_payload)
        
        return {"message": f"Crisis verified and updated to {req.status}.", "crisis": crisis_data}
    except Exception as e:
        logger.error(f"Error in verify_crisis route: {e}")
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/{id}/retract")
async def retract_crisis(id: str, req: RetractCrisisRequest, background_tasks: BackgroundTasks):
    """
    Retract false alarm. De-allocates active resources, updates status, and issues correction notices.
    """
    try:
        retraction_report = await false_alarm_agent.execute_retraction(id, req.rationale)
        if retraction_report.get("status") == "ERROR":
            raise HTTPException(status_code=404, detail=retraction_report["message"])
            
        # Get latest document
        latest_crisis = await firebase_service.get_crisis(id)
        
        # Push WS update
        ws_payload = {
            "event": "CRISIS_RETRACTED",
            "crisis_id": id,
            "rationale": req.rationale,
            "crisis": latest_crisis,
            "corrections": retraction_report["corrections_dispatched"]
        }
        background_tasks.add_task(manager.broadcast, ws_payload)
        
        return retraction_report
    except Exception as e:
        logger.error(f"Error retracting crisis: {e}")
        raise HTTPException(status_code=500, detail=str(e))
