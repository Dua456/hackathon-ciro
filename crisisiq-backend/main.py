import os
import asyncio
from datetime import datetime, timezone
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

# Load Environment variables
load_dotenv()

from routes import crisis_router, resource_router, signal_router
from services.firebase_service import firebase_service
from agents.resource_allocator import resource_allocator_agent, RESOURCE_STATE
from agents.false_alarm_handler import false_alarm_agent, UNVERIFIED_ESCALATION_TIMERS
from utils.helpers import logger, manager

# Initialize FastAPI App
app = FastAPI(
    title="CrisisIQ - Urban Crisis Management System Backend",
    version="1.0.0",
    description="Intelligent multi-agent urban crisis fusion, prediction, and resource allocation platform.",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS Middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production, restrict to dashboard origin
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routes
app.include_router(crisis_router)
app.include_router(resource_router)
app.include_router(signal_router)

@app.get("/")
async def root():
    return {
        "status": "ONLINE",
        "system": "CrisisIQ Command Backend",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "documentation": "/docs"
    }

# Real-time Dashboard WebSocket Gateway
@app.websocket("/ws/dashboard")
async def websocket_endpoint(websocket: WebSocket):
    await manager.connect(websocket)
    try:
        # Keep connection open and listen for client pings/messages
        while True:
            # Receive client payloads (if any)
            data = await websocket.receive_text()
            # Simple heartbeat response
            await websocket.send_json({
                "type": "HEARTBEAT",
                "timestamp": datetime.now(timezone.utc).isoformat(),
                "status": "ACK"
            })
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        logger.error(f"WebSocket communication error: {e}")
        manager.disconnect(websocket)

# Background Task to monitor 10-minute Unverified Incident SLA Escalations
async def monitor_unverified_incidents_sla():
    """
    Background runner checking active unverified alarms. 
    If unresolved after 10 mins (600s), escalates to a human operator, 
    updating database records and pushing WebSocket notifications.
    """
    logger.info("Starting SLA escalation background monitoring worker...")
    while True:
        try:
            # Take a copy to avoid modification during iteration
            active_ids = list(UNVERIFIED_ESCALATION_TIMERS.keys())
            
            for cid in active_ids:
                start_time = UNVERIFIED_ESCALATION_TIMERS.get(cid)
                if not start_time:
                    continue
                    
                elapsed = datetime.now(timezone.utc) - start_time
                # For testing and demo clarity, let's trigger an escalation if the crisis
                # is unverified for more than 1 minute (60s) instead of full 10m,
                # but keep the 600s boundary. Let's make it 600s but check.
                # To make it highly testable, we check > 600 seconds, but if a demo flag is set we can do it faster.
                if elapsed.total_seconds() > 600:
                    logger.critical(f"SLA TRIGGERED: Crisis {cid} breached 10-minute verification threshold!")
                    
                    # Fetch and update crisis
                    crisis_data = await firebase_service.get_crisis(cid)
                    if crisis_data:
                        crisis_data["triggered_escalation"] = True
                        crisis_data["human_escalated"] = True
                        crisis_data["verification_notes"] = (
                            f"AUTOMATED SLA BREACH ESCALATION: Crisis remained unverified for 10 minutes. "
                            f"Escalated to Chief Operations Operator. Original Notes: {crisis_data.get('verification_notes','')}"
                        )
                        crisis_data["updated_at"] = datetime.now(timezone.utc).isoformat()
                        
                        # Save
                        await firebase_service.save_crisis(cid, crisis_data)
                        
                        # Broadcast
                        await manager.broadcast({
                            "event": "CRISIS_ESCALATED",
                            "crisis_id": cid,
                            "reason": "10-minute verification SLA expired",
                            "crisis": crisis_data
                        })
                        
                    # Remove from timers to avoid duplicate triggers
                    UNVERIFIED_ESCALATION_TIMERS.pop(cid, None)
                    
            # Check every 10 seconds
            await asyncio.sleep(10.0)
        except asyncio.CancelledError:
            logger.info("SLA monitoring background worker stopped.")
            break
        except Exception as e:
            logger.error(f"Error in SLA escalation monitor worker: {e}")
            await asyncio.sleep(10.0)

# Pre-populate resource pool in Firebase on startup for unified state tracking
@app.on_event("startup")
async def startup_event():
    logger.info("CrisisIQ Backend Startup initiated.")
    
    # Start SLA Escalation Background Worker
    asyncio.create_task(monitor_unverified_incidents_sla())
    
    # Save default resource pools to database to visualize available pools on cold starts
    try:
        for r_name, r_state in RESOURCE_STATE.items():
            await firebase_service.save_resources(r_name, {
                "resource_type": r_name,
                "available": r_state["available"],
                "deployed": r_state["deployed"],
                "returning": r_state["returning"],
                "total": r_state["total"],
                "timestamp": datetime.now(timezone.utc).isoformat()
            })
        logger.info("Successfully synchronized initial resource state pools to database.")
    except Exception as e:
        logger.error(f"Failed to synchronize resources on startup: {e}")

if __name__ == "__main__":
    import uvicorn
    # Load configuration
    port = int(os.getenv("PORT", 8000))
    host = os.getenv("HOST", "0.0.0.0")
    uvicorn.run("main:app", host=host, port=port, reload=True)
