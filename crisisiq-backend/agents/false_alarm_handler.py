from typing import List, Dict, Any, Optional
from datetime import datetime, timezone, timedelta
from models.signal import Signal
from models.crisis import CrisisStatus
from services.firebase_service import firebase_service
from utils.helpers import logger

# Store dynamic unverified timers to track human operator escalations (10 min threshold)
UNVERIFIED_ESCALATION_TIMERS: Dict[str, datetime] = {}

class FalseAlarmHandlerAgent:
    def __init__(self):
        logger.info("False Alarm Handler Agent initialized.")

    async def verify_credibility_gap(self, signals: List[Signal], classification: Dict[str, Any]) -> Dict[str, Any]:
        """
        Cross-examines signals and classification confidence parameters to assign a dynamic status.
        Triggers field validation requests or escalations upon discovering stark contradictions.
        """
        base_confidence = classification.get("confidence", 0.5)
        contradiction_detected = classification.get("contradiction_detected", False)
        
        # 1. Penalize confidence if severe structural contradictions are flagged
        if contradiction_detected:
            adjusted_confidence = max(0.1, base_confidence - 0.25)
            logger.warning(f"Contradictory signals detected! Confidence reduced from {base_confidence} to {adjusted_confidence}.")
        else:
            adjusted_confidence = base_confidence

        # 2. Determine Verification Status
        # Threshold: Below 0.6 = UNVERIFIED, 0.6-0.8 = PROBABLE, Above 0.8 = CONFIRMED
        if adjusted_confidence < 0.6:
            status = CrisisStatus.UNVERIFIED
            action = "Dispatch field verification units immediately. Hold off full public mobilization alerts."
        elif adjusted_confidence <= 0.8:
            status = CrisisStatus.PROBABLE
            action = "Prepare deployment assets. Send warning notices to utility and transit operators."
        else:
            status = CrisisStatus.CONFIRMED
            action = "Full scale public emergency response dispatched. Coordinate municipal entities."
            
        # 3. Check for immediate human operator escalation triggers
        # If confidence is extremely low (<0.40) or contradictions are active, raise immediate operator alarms.
        escalate = adjusted_confidence < 0.40 or contradiction_detected
        
        return {
            "status": status.value,
            "adjusted_confidence": round(adjusted_confidence, 2),
            "recommended_action": action,
            "escalate": escalate,
            "field_verification_triggered": status == CrisisStatus.UNVERIFIED
        }

    async def start_escalation_timer(self, crisis_id: str) -> None:
        """
        Begins tracking a crisis. If verification is not updated within 10 minutes,
        it escalates the case directly to the human operations console.
        """
        UNVERIFIED_ESCALATION_TIMERS[crisis_id] = datetime.now(timezone.utc)
        logger.info(f"Registered 10-minute human escalation timer for crisis: {crisis_id}")

    async def check_escalation_status(self, crisis_id: str) -> bool:
        """
        Checks if the unverified crisis has exceeded its 10-minute timeline limit.
        """
        start_time = UNVERIFIED_ESCALATION_TIMERS.get(crisis_id)
        if not start_time:
            return False
            
        elapsed = datetime.now(timezone.utc) - start_time
        # For simulation purposes, we can trigger escalation if elapsed > 10 minutes (or > 10 seconds for instant validation)
        # We will use 10 minutes (600 seconds) in code, but allow manual simulation triggers.
        if elapsed.total_seconds() > 600:
            logger.critical(f"UNVERIFIED SLA BREACH: Crisis {crisis_id} has been unverified for over 10 minutes! Escalating to Human Operator.")
            return True
        return False

    async def execute_retraction(self, crisis_id: str, operator_rationale: str) -> Dict[str, Any]:
        """
        Formulates crisis retraction instructions. Upgrades status to RETRACTED,
        initiates active resource recall, and drafts warning corrections.
        """
        logger.warning(f"Initiating retraction protocol for false alarm crisis: {crisis_id}")
        
        # 1. Fetch crisis details from database
        crisis_data = await firebase_service.get_crisis(crisis_id)
        if not crisis_data:
            return {"status": "ERROR", "message": f"Crisis {crisis_id} not found."}
            
        # 2. Update DB status
        crisis_data["status"] = CrisisStatus.RETRACTED.value
        crisis_data["verification_notes"] = f"RETRACTED BY OPERATOR: {operator_rationale}"
        crisis_data["updated_at"] = datetime.now(timezone.utc).isoformat()
        await firebase_service.save_crisis(crisis_id, crisis_data)
        
        # Remove timer
        UNVERIFIED_ESCALATION_TIMERS.pop(crisis_id, None)
        
        # 3. Recall active resources
        from agents.resource_allocator import resource_allocator_agent
        allocated = crisis_data.get("resources_allocated", {})
        if allocated:
            await resource_allocator_agent.release_resources(crisis_id, allocated)
            
        # 4. Formulate retraction broadcast messages
        retraction_alerts = {
            "PUBLIC": {
                "channel": "SMS",
                "en": "CORRECTION ALERT: The previous emergency report has been identified as a false alarm. No threat exists. Apologies for any inconvenience.",
                "ur": "تصحیح الرٹ: پچھلی ہنگامی اطلاع غلط الارم ثابت ہوئی۔ کوئی خطرہ نہیں ہے۔ زحمت کے لیے معذرت خواہ ہیں۔"
            },
            "EMERGENCY_SERVICES": {
                "channel": "Radio",
                "en": f"RECALL DISPATCH: Incident {crisis_id} retracted. Discontinue response. Return all units to stations.",
                "ur": f"واپسی کا حکم: واقعہ {crisis_id} منسوخ۔ تمام یونٹس واپس مراکز پر رپورٹ کریں۔"
            }
        }
        
        return {
            "status": "RETRACTED",
            "crisis_id": crisis_id,
            "operator_rationale": operator_rationale,
            "corrections_dispatched": retraction_alerts
        }

# Create singleton instance
false_alarm_agent = FalseAlarmHandlerAgent()
