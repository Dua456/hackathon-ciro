from typing import List, Dict, Any
from datetime import datetime, timedelta, timezone
from models.signal import Signal
from services.gemini_service import gemini_service
from utils.helpers import logger

class CrisisClassifierAgent:
    def __init__(self):
        logger.info("Crisis Classifier Agent initialized.")

    async def classify(self, signals: List[Signal], scenario_hint: str = "POWER_OUTAGE") -> Dict[str, Any]:
        """
        Aggregates content from all active signals and uses Gemini to classify the crisis type,
        severity, impact, and conflicting signals. Falls back to a deterministic model if API fails.
        """
        # Aggregate signal contents
        aggregated_text = "\n".join([
            f"[Source: {s.source.value}, Credibility: {s.credibility_score}] Content: {s.content}" 
            for s in signals
        ])
        
        # Build dynamic Karachi fallback classification based on coordinates & keywords
        fallback = self._get_deterministic_classification(signals, scenario_hint)
        
        # Call Gemini Service
        classified_data = await gemini_service.classify_crisis(aggregated_text, fallback)
        
        # Sanitize and convert output fields
        # Re-verify fields exist, if not apply defaults
        final_classification = {
            "crisis_type": classified_data.get("crisis_type", fallback["crisis_type"]),
            "severity": float(classified_data.get("severity", fallback["severity"])),
            "confidence": float(classified_data.get("confidence", fallback["confidence"])),
            "affected_radius_km": float(classified_data.get("affected_radius_km", fallback["affected_radius_km"])),
            "affected_population": int(classified_data.get("affected_population", fallback["affected_population"])),
            "expected_duration_hours": float(classified_data.get("expected_duration_hours", fallback["expected_duration_hours"])),
            "spread_risk": classified_data.get("spread_risk", fallback["spread_risk"]),
            "contradiction_detected": bool(classified_data.get("contradiction_detected", fallback["contradiction_detected"])),
            "contradiction_rationale": classified_data.get("contradiction_rationale", fallback["contradiction_rationale"])
        }
        
        # Calculate Peak Impact Time (Add delay in hours to current utc timestamp)
        delay_hours = float(classified_data.get("peak_impact_time_delay_hours", 2.0))
        peak_time = datetime.now(timezone.utc) + timedelta(hours=delay_hours)
        final_classification["peak_impact_time"] = peak_time.isoformat()
        
        # If contradiction is found manually, override
        manual_contradictions = self._detect_manual_contradictions(signals)
        if manual_contradictions:
            final_classification["contradiction_detected"] = True
            final_classification["contradiction_rationale"] = "; ".join(manual_contradictions)
            
        return final_classification

    def _get_deterministic_classification(self, signals: List[Signal], scenario_hint: str) -> Dict[str, Any]:
        """
        Rule-based classifier serving as a reliable fallback when Gemini is unavailable.
        """
        hint = scenario_hint.upper()
        content_block = " ".join([s.content.lower() for s in signals])
        
        # Default
        crisis_type = "POWER_OUTAGE"
        severity = 5.0
        radius = 2.0
        population = 10000
        duration = 6.0
        spread = "LOW"
        
        if "flood" in content_block or "rain" in content_block or "water" in content_block or "FLOOD" in hint:
            crisis_type = "FLOOD"
            severity = 8.5
            radius = 4.5
            population = 25000
            duration = 48.0
            spread = "HIGH"
        elif "heat" in content_block or "garmi" in content_block or "sun" in content_block or "HEAT" in hint:
            crisis_type = "HEATWAVE"
            severity = 9.0
            radius = 8.0
            population = 75000
            duration = 72.0
            spread = "MEDIUM"
        elif "accident" in content_block or "blast" in content_block or "crash" in content_block or "ACCIDENT" in hint:
            crisis_type = "ACCIDENT"
            severity = 7.0
            radius = 1.0
            population = 2000
            duration = 4.0
            spread = "LOW"
        elif "outage" in content_block or "blackout" in content_block or "light" in content_block or "POWER" in hint:
            crisis_type = "POWER_OUTAGE"
            severity = 6.5
            radius = 3.0
            population = 15000
            duration = 12.0
            spread = "LOW"
        elif "protest" in content_block or "dharna" in content_block or "crowd" in content_block or "PROTEST" in hint:
            crisis_type = "PROTEST"
            severity = 6.0
            radius = 1.5
            population = 8000
            duration = 8.0
            spread = "MEDIUM"

        return {
            "crisis_type": crisis_type,
            "severity": severity,
            "confidence": 0.85,
            "affected_radius_km": radius,
            "affected_population": population,
            "expected_duration_hours": duration,
            "peak_impact_time_delay_hours": 3.0,
            "spread_risk": spread,
            "contradiction_detected": False,
            "contradiction_rationale": ""
        }

    def _detect_manual_contradictions(self, signals: List[Signal]) -> List[str]:
        """
        Cross-validates signals programmatically. E.g., checks for:
        - Weather station reporting 0.0mm rain vs Social Media reporting extreme flood.
        - Social reports claiming "boats needed in Saddar" vs Traffic API indicating normal speeds.
        """
        contradictions = []
        
        has_flood_reports = False
        weather_rain_mm = 0.0
        has_weather_sensor = False
        
        has_blackout_reports = False
        traffic_offline = False
        
        for s in signals:
            content_lower = s.content.lower()
            if s.source == "WEATHER_STATION":
                has_weather_sensor = True
                weather_rain_mm = s.metadata.get("precipitation_mm_hr", 0.0)
            elif s.source == "SOCIAL_MEDIA" and ("flood" in content_lower or "waist-high" in content_lower):
                has_flood_reports = True
            elif s.source == "SOCIAL_MEDIA" and ("blackout" in content_lower or "power outage" in content_lower):
                has_blackout_reports = True
            elif s.source == "TRAFFIC_API" and s.metadata.get("congestion_index", 0.0) > 0.9:
                traffic_offline = True
                
        # Contradiction A: Flood reported but weather station rain gauge is dry
        if has_flood_reports and has_weather_sensor and weather_rain_mm < 2.0:
            contradictions.append(
                f"Discrepancy: Social media reports severe flooding, but regional weather station records negligible rainfall ({weather_rain_mm} mm/hr)."
            )
            
        # Contradiction B: Blackout reported, but traffic is moving smoothly (or vice versa)
        # In a real blackout in Karachi, traffic signals stop working causing immediate congestion gridlocks (>0.85).
        # If someone reports a total grid collapse but traffic says 0.1 index, it's conflicting.
        has_smooth_traffic = False
        for s in signals:
            if s.source == "TRAFFIC_API" and s.metadata.get("congestion_index", 1.0) < 0.3:
                has_smooth_traffic = True
                
        if has_blackout_reports and has_smooth_traffic:
            contradictions.append(
                "Discrepancy: Social reports claim full power outage in commercial district, but traffic sensors report fluid, normal flow."
            )
            
        return contradictions

# Create singleton instance
crisis_classifier_agent = CrisisClassifierAgent()
