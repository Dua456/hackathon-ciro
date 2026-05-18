from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel, Field
from typing import Dict, Any, List
from agents.resource_allocator import resource_allocator_agent, RESOURCE_STATE
from services.firebase_service import firebase_service
from models.resource import ResourceType
from utils.helpers import logger, manager

router = APIRouter(prefix="/api/resources", tags=["Resources"])

class ManualAllocationRequest(BaseModel):
    crisis_id: str = Field(..., example="crisis_a71f0")
    allocated_units: Dict[str, int] = Field(
        ..., 
        example={"ambulances": 2, "rescue_teams": 1, "drones": 1}
    )
    operator_rationale: str = Field(..., example="Escalated medical urgency. Manual dispatch of additional ambulances.")

@router.get("/status")
async def get_resource_status():
    """
    Fetch the live allocation pools of all emergency vehicles and equipment assets.
    """
    try:
        status = await resource_allocator_agent.get_status()
        return status
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/allocate")
async def allocate_resources_manual(req: ManualAllocationRequest, background_tasks: BackgroundTasks):
    """
    Manual dispatch override. Allows a human command coordinator to directly assign 
    resources, updating pools and notifying dashboard WebSockets.
    """
    try:
        crisis_data = await firebase_service.get_crisis(req.crisis_id)
        if not crisis_data:
            raise HTTPException(status_code=404, detail="Target crisis incident not found.")
            
        # 1. Validate availability in pools
        for r_name, qty in req.allocated_units.items():
            if qty < 0:
                raise HTTPException(status_code=400, detail="Cannot allocate negative units.")
            if r_name not in RESOURCE_STATE:
                raise HTTPException(status_code=400, detail=f"Invalid resource type: {r_name}")
                
            available = RESOURCE_STATE[r_name]["available"]
            if available < qty:
                raise HTTPException(
                    status_code=400, 
                    detail=f"Resource conflict: Requested {qty} {r_name}, but only {available} are available."
                )
                
        # 2. Subtract from pools and update state
        for r_name, qty in req.allocated_units.items():
            RESOURCE_STATE[r_name]["available"] -= qty
            RESOURCE_STATE[r_name]["deployed"] += qty
            
            # Record in crisis document (merge or set)
            current_allocated = crisis_data.get("resources_allocated", {})
            current_allocated[r_name] = current_allocated.get(r_name, 0) + qty
            crisis_data["resources_allocated"] = current_allocated
            
        crisis_data["verification_notes"] = (
            f"MANUAL RESOURCE INJECTION BY OPERATOR: {req.operator_rationale}. "
            f"Original notes: {crisis_data.get('verification_notes', '')}"
        )
        
        # 3. Save to database
        await firebase_service.save_crisis(req.crisis_id, crisis_data)
        
        # Save resource logs
        await firebase_service.save_resources(req.crisis_id, {
            "crisis_id": req.crisis_id,
            "allocated_units": crisis_data["resources_allocated"],
            "priority_score": crisis_data.get("severity", 5.0), # Set priority as severity for manual
            "manual_override": True,
            "rationale": req.operator_rationale
        })
        
        # 4. Broadcast real-time WS payload
        ws_payload = {
            "event": "RESOURCES_MANUALLY_ALLOCATED",
            "crisis_id": req.crisis_id,
            "manual_allocations": req.allocated_units,
            "total_allocated": crisis_data["resources_allocated"],
            "resource_state": RESOURCE_STATE,
            "crisis": crisis_data
        }
        background_tasks.add_task(manager.broadcast, ws_payload)
        
        return {
            "message": "Manual resource allocation completed successfully.",
            "crisis_id": req.crisis_id,
            "crisis": crisis_data,
            "resource_state": RESOURCE_STATE
        }
        
    except HTTPException as he:
        raise he
    except Exception as e:
        logger.error(f"Manual resource allocation failed: {e}")
        raise HTTPException(status_code=500, detail=str(e))
