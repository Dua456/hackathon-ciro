import uuid
from datetime import datetime
import time

class MockAntigravityOrchestrator:
    """
    Mock Google Antigravity orchestrator for CrisisIQ.
    Coordinates 6 specialized agents with realistic delays for demo purposes.
    """
    def collect_and_fuse_signals(self, city_name: str, time_window_minutes: int) -> dict:
        time.sleep(0.1)
        return {
            "sources_checked": ["SOCIAL_MEDIA", "WEATHER_SENSOR", "EMERGENCY_CALLS"],
            "signals_found": 8,
            "suspicious_count": 0,
            "fused_signals": [
                {"id": "ms1", "source": "SOCIAL_MEDIA", "content": "Water is entering shops near University Road! Help!", "neighborhood": "Gulshan-e-Iqbal"},
                {"id": "ms2", "source": "WEATHER_SENSOR", "content": "Rainfall spike: 42mm in 30 mins", "neighborhood": "Gulshan-e-Iqbal"},
                {"id": "ms3", "source": "EMERGENCY_CALL", "content": "12 calls reporting gridlock near Saddar district.", "neighborhood": "Saddar District"}
            ],
            "credibility_scores": {"ms1": 0.88, "ms2": 0.98, "ms3": 0.92},
            "conflict_flags": []
        }

    def classify_crisis(self, fused_signals: list, location: str) -> dict:
        time.sleep(0.1)
        return {
            "crisis_type": "FLOOD",
            "severity": 8.8,
            "confidence": 0.94,
            "conflicting_hypothesis": "Water-main rupture near Gulshan blocks.",
            "gemini_reasoning": "Vigorous storm reports validated by rainfall sensor triggers.",
            "alternatives_considered": ["ACCIDENT"]
        }

    def predict_severity_evolution(self, crisis_classification: dict, weather_forecast: dict, historical_data: dict) -> dict:
        time.sleep(0.1)
        return {
            "affected_radius_km": 1.5,
            "population_at_risk": 58000,
            "duration_hours": 12,
            "spread_risk": "HIGH",
            "uncertainty_range": "+/- 15%",
            "prediction_model_used": "Dynamic Karachi Vulnerability Index v1.0",
            "key_factors": ["Narrow streets", "Inadequate drainage anchors"]
        }

    def optimize_resource_allocation(self, active_crises: list, available_resources: dict, constraints: list) -> dict:
        time.sleep(0.1)
        return {
            "allocation_plan": {
                "flood_gulshan_1": {
                    "ambulances": 4,
                    "rescue_teams": 2,
                    "water_tankers": 0
                }
            },
            "trade_offs": ["Preserved ambulances reserves for central Saddar district."],
            "unmet_needs": [],
            "optimization_iterations": 12,
            "resource_conflicts_resolved": 1
        }

    def coordinate_stakeholders(self, crisis_info: dict, response_plan: dict, affected_zones: list) -> dict:
        time.sleep(0.1)
        return {
            "notifications": [
                {
                    "recipient": "PUBLIC",
                    "channel": "SMS_RADIO",
                    "en_message": "🚨 EMERGENCY MONSOON WARNING: Severe flooding near University Road, Gulshan. Evacuate safely.",
                    "ur_message": "🚨 شدید سیلابی وارننگ: گلشن اقبال یونیورسٹی روڈ پر طغیانی۔ محفوظ مقامات پر منتقل ہو جائیں۔",
                    "urgency": "HIGH",
                    "action_required": "EVACUATE"
                }
            ],
            "messages_generated": 2,
            "languages_used": ["English", "Urdu"]
        }

    def handle_false_alarm(self, conflicting_signals: list, current_classification: dict, verification_result: str) -> dict:
        time.sleep(0.1)
        return {
            "updated_classification": "FLOOD",
            "retraction_needed": False,
            "correction_messages": [],
            "contradiction_analysis": "Radar rainfall matches flooding inputs perfectly.",
            "confidence_change": 0.0
        }

    def run_karachi_flood_scenario(self) -> dict:
        start_time = datetime.now()
        trace_id = str(uuid.uuid4())
        
        t1 = self.collect_and_fuse_signals("Karachi", 15)
        t2 = self.classify_crisis(t1["fused_signals"], "Gulshan-e-Iqbal")
        t3 = self.predict_severity_evolution(t2, {"rain": "42mm"}, {})
        t4 = self.optimize_resource_allocation([t2], {}, [])
        t5 = self.coordinate_stakeholders(t2, t4, ["Gulshan C"])
        t6 = self.handle_false_alarm([], t2, "CONFIRMED")
        
        exec_ms = int((datetime.now() - start_time).total_seconds() * 1000)

        return {
            "trace_id": trace_id,
            "timestamp": datetime.utcnow().isoformat(),
            "degraded_mode": False,
            "overall_confidence": 0.94,
            "crisis_detected": True,
            "total_execution_time_ms": exec_ms,
            "agent_pipeline": [
                {
                    "agent_name": "signal_collector",
                    "status": "COMPLETED",
                    "execution_time_ms": int(exec_ms / 6),
                    "input": {"city_name": "Karachi", "time_window_minutes": 15},
                    "output": t1,
                    "reasoning": "Fuses social posts and rainfall sensors in parallel.",
                    "confidence": 0.92
                },
                {
                    "agent_name": "crisis_classifier",
                    "status": "COMPLETED",
                    "execution_time_ms": int(exec_ms / 6),
                    "input": {"fused_signals": t1["fused_signals"]},
                    "output": t2,
                    "reasoning": t2["gemini_reasoning"],
                    "confidence": t2["confidence"]
                },
                {
                    "agent_name": "severity_predictor",
                    "status": "COMPLETED",
                    "execution_time_ms": int(exec_ms / 6),
                    "input": {"classification": t2},
                    "output": t3,
                    "reasoning": "Vulnerability calculation based on drainage factors.",
                    "confidence": 0.88
                },
                {
                    "agent_name": "resource_allocator",
                    "status": "COMPLETED",
                    "execution_time_ms": int(exec_ms / 6),
                    "input": {"available_resources": {"ambulances": 10}},
                    "output": t4,
                    "reasoning": "Proportional fleet distribution avoids zero reserves alerts.",
                    "confidence": 0.95
                },
                {
                  "agent_name": "stakeholder_notifier",
                  "status": "COMPLETED",
                  "execution_time_ms": int(exec_ms / 6),
                  "input": {"crisis_info": {"crisis_type": t2["crisis_type"]}},
                  "output": t5,
                  "reasoning": "Bilingual English + Urdu SMS drafts registered.",
                  "confidence": 0.90
                },
                {
                  "agent_name": "false_alarm_handler",
                  "status": "COMPLETED",
                  "execution_time_ms": int(exec_ms / 6),
                  "input": {"verification_result": "CONFIRMED"},
                  "output": t6,
                  "reasoning": "SLA timer validated. Incident confirmed.",
                  "confidence": 0.94
                }
            ]
        }
