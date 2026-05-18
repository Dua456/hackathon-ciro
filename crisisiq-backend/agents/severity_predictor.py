from typing import Dict, Any
from datetime import datetime, timezone
from services.gemini_service import gemini_service
from utils.mock_data import NEIGHBORHOOD_VULNERABILITY
from utils.helpers import logger

class SeverityPredictorAgent:
    def __init__(self):
        logger.info("Severity Predictor Agent initialized.")

    async def predict(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Predicts long-term severity trends, affected radius/population ranges, and compounding risks
        by integrating historical vulnerability records with active weather metrics.
        """
        crisis_type = context.get("crisis_type", "POWER_OUTAGE")
        base_severity = context.get("base_severity", 5.0)
        neighborhood = context.get("neighborhood", "Saddar")
        
        # 1. Retrieve Historical Vulnerability
        vulnerability_profile = self._get_vulnerability_profile(neighborhood, crisis_type)
        
        # 2. Enrich with Time of Day and Infrastructure Status
        now = datetime.now(timezone.utc)
        hour = now.hour
        time_context = "NIGHT_PEAK" if (18 <= hour <= 23) else "DAYTIME_WORKING" if (9 <= hour <= 17) else "OFF_PEAK"
        
        enriched_context = {
            "crisis_type": crisis_type,
            "base_severity": base_severity,
            "neighborhood": neighborhood,
            "vulnerability_score": vulnerability_profile["vulnerability_score"],
            "population_density": vulnerability_profile["population"],
            "infrastructure_age_years": vulnerability_profile["infrastructure_age_years"],
            "time_of_day_context": time_context,
            "current_hour": hour
        }
        
        # 3. Formulate Fallback ranges
        fallback = self._get_fallback_predictions(enriched_context)
        
        # 4. Invoke Gemini AI analysis
        predicted_report = await gemini_service.predict_severity(enriched_context, fallback)
        
        # 5. Build final structured prediction model
        final_prediction = {
            "severity_progression": predicted_report.get("severity_progression", fallback["severity_progression"]),
            "uncertainty_range": {
                "min_radius_km": float(predicted_report.get("uncertainty_range", {}).get("min_radius_km", fallback["uncertainty_range"]["min_radius_km"])),
                "max_radius_km": float(predicted_report.get("uncertainty_range", {}).get("max_radius_km", fallback["uncertainty_range"]["max_radius_km"])),
                "min_population": int(predicted_report.get("uncertainty_range", {}).get("min_population", fallback["uncertainty_range"]["min_population"])),
                "max_population": int(predicted_report.get("uncertainty_range", {}).get("max_population", fallback["uncertainty_range"]["max_population"])),
                "min_duration_hours": float(predicted_report.get("uncertainty_range", {}).get("min_duration_hours", fallback["uncertainty_range"]["min_duration_hours"])),
                "max_duration_hours": float(predicted_report.get("uncertainty_range", {}).get("max_duration_hours", fallback["uncertainty_range"]["max_duration_hours"]))
            },
            "vulnerability_analysis": predicted_report.get("vulnerability_analysis", fallback["vulnerability_analysis"]),
            "compounding_risks": predicted_report.get("compounding_risks", fallback["compounding_risks"])
        }
        
        return final_prediction

    def _get_vulnerability_profile(self, neighborhood: str, crisis_type: str) -> Dict[str, Any]:
        """
        Looks up neighborhood profiling metrics, using baseline Karachi averages if area not found.
        """
        for name, profile in NEIGHBORHOOD_VULNERABILITY.items():
            if name.lower() in neighborhood.lower():
                return profile
                
        # Base fallback profile
        return {
            "name": "Karachi Urban Baseline",
            "vulnerability_score": 6.5,
            "primary_risk": crisis_type,
            "population": 250000,
            "infrastructure_age_years": 40
        }

    def _get_fallback_predictions(self, context: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calculates mathematical risk progression and confidence bounds based on vulnerability weights.
        """
        vuln = context["vulnerability_score"]
        base_sev = context["base_severity"]
        infra_age = context["infrastructure_age_years"]
        pop = context["population_density"]
        
        # Scale radius based on vulnerability and severity
        base_radius = (base_sev * 0.5) * (vuln / 5.0)
        min_radius = round(max(0.5, base_radius * 0.7), 2)
        max_radius = round(base_radius * 1.5, 2)
        
        # Scale population at risk
        base_pop_at_risk = int(pop * (base_sev / 10.0) * (vuln / 10.0))
        min_pop = int(base_pop_at_risk * 0.6)
        max_pop = int(base_pop_at_risk * 1.8)
        
        # Scale expected duration (higher infrastructure age = longer duration)
        base_duration = (base_sev * 3.0) * (infra_age / 30.0)
        min_dur = round(max(1.0, base_duration * 0.8), 1)
        max_dur = round(base_duration * 2.0, 1)
        
        # Generate progress timeline
        severity_timeline = [
            {"hour": 1, "predicted_severity": round(min(10.0, base_sev * 1.1), 1)},
            {"hour": 3, "predicted_severity": round(min(10.0, base_sev * 1.25), 1)},
            {"hour": 6, "predicted_severity": round(min(10.0, base_sev * 1.3), 1)},
            {"hour": 12, "predicted_severity": round(max(1.0, base_sev * 0.85), 1)},
            {"hour": 24, "predicted_severity": round(max(1.0, base_sev * 0.4), 1)}
        ]
        
        compounding = ["Secondary traffic congestion", "Delayed emergency dispatch routing"]
        if context["crisis_type"] == "FLOOD":
            compounding.extend(["Electrocution via exposed cabling", "Waterborne pathogen contamination in standing water"])
        elif context["crisis_type"] == "HEATWAVE":
            compounding.extend(["Dehydration gridlocks at hospital wards", "Power grid stress causing massive transformer failures"])
        elif context["crisis_type"] == "POWER_OUTAGE":
            compounding.extend(["Critical backup generator failures at hospitals", "Security and safety incidents in unlit commercial zones"])
            
        analysis = f"Vulnerability profile reveals high risk due to infrastructure age ({infra_age} yrs) and vulnerability coefficient ({vuln}/10)."

        return {
            "severity_progression": severity_timeline,
            "uncertainty_range": {
                "min_radius_km": min_radius,
                "max_radius_km": max_radius,
                "min_population": min_pop,
                "max_population": max_pop,
                "min_duration_hours": min_dur,
                "max_duration_hours": max_dur
            },
            "vulnerability_analysis": analysis,
            "compounding_risks": compounding
        }

# Create singleton instance
severity_predictor_agent = SeverityPredictorAgent()
