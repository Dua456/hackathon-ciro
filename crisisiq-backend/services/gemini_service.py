import os
import json
import asyncio
from typing import Dict, Any, Optional
import google.generativeai as genai
from utils.helpers import logger

class GeminiService:
    def __init__(self):
        self.api_key = os.getenv("GEMINI_API_KEY")
        self.simulate_downtime = os.getenv("SIMULATE_DOWNTIME", "False").lower() == "true"
        
        if self.api_key and not self.simulate_downtime:
            try:
                genai.configure(api_key=self.api_key)
                self.model = genai.GenerativeModel("gemini-1.5-pro")
                logger.info("Google Gemini 1.5 Pro Client initialized successfully.")
                self.is_active = True
            except Exception as e:
                logger.error(f"Failed to initialize Gemini Client: {e}. Falling back to Mock Engine.")
                self.is_active = False
        else:
            logger.warning("GEMINI_API_KEY not found or SIMULATE_DOWNTIME is True. Operating in Mock mode.")
            self.is_active = False

    async def call_gemini(self, prompt: str, fallback_response: Dict[str, Any]) -> Dict[str, Any]:
        """
        Calls the Gemini API with standard retry and failure recovery, falling back to rich mock data.
        """
        if not self.is_active:
            # Add a small simulated async latency to represent network hops
            await asyncio.sleep(0.5)
            return fallback_response

        try:
            # Run the blocking API call in an executor to avoid locking the event loop
            loop = asyncio.get_running_loop()
            
            # Request JSON output structure if supported
            generation_config = {"response_mime_type": "application/json"}
            
            response = await loop.run_in_executor(
                None,
                lambda: self.model.generate_content(
                    prompt, 
                    generation_config=generation_config
                )
            )
            
            # Parse response content
            text_content = response.text.strip()
            # Clean up potential markdown blocks like ```json ... ```
            if text_content.startswith("```"):
                lines = text_content.splitlines()
                if lines[0].startswith("```json") or lines[0].startswith("```"):
                    text_content = "\n".join(lines[1:-1])
            
            return json.loads(text_content)
            
        except Exception as e:
            logger.error(f"Gemini API invocation failed: {str(e)}. Triggering mock fallback.")
            return fallback_response

    async def classify_crisis(self, content: str, fallback_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Classifies signals into FLOOD, HEATWAVE, ACCIDENT, etc., returning structured outputs.
        """
        prompt = f"""
        Analyze the following incident report/signal content and classify the crisis.
        
        CRISIS TYPES: FLOOD, HEATWAVE, ACCIDENT, POWER_OUTAGE, INFRASTRUCTURE, PROTEST, DISEASE_CLUSTER
        
        INCIDENT REPORT:
        "{content}"
        
        OUTPUT FORMAT (JSON ONLY):
        {{
            "crisis_type": "FLOOD | HEATWAVE | ACCIDENT | POWER_OUTAGE | INFRASTRUCTURE | PROTEST | DISEASE_CLUSTER",
            "severity": float (1.0 to 10.0),
            "confidence": float (0.0 to 1.0),
            "affected_radius_km": float,
            "affected_population": int,
            "expected_duration_hours": float,
            "peak_impact_time_delay_hours": float (e.g. 2.5),
            "spread_risk": "LOW | MEDIUM | HIGH",
            "contradiction_detected": bool,
            "contradiction_rationale": "Description if signals conflict, else empty string"
        }}
        
        Ensure valid JSON. Do not include markdown or explanations.
        """
        return await self.call_gemini(prompt, fallback_data)

    async def predict_severity(self, context: Dict[str, Any], fallback_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Predicts crisis progression, risk of spread, and confidence intervals based on weather and environment.
        """
        prompt = f"""
        Forecast the progression of the crisis based on current variables and environmental metadata.
        
        CONTEXT:
        {json.dumps(context, indent=2)}
        
        OUTPUT FORMAT (JSON ONLY):
        {{
            "severity_progression": [
                {{"hour": 1, "predicted_severity": 5.2}},
                {{"hour": 3, "predicted_severity": 6.8}},
                {{"hour": 6, "predicted_severity": 8.0}},
                {{"hour": 12, "predicted_severity": 4.5}}
            ],
            "uncertainty_range": {{
                "min_radius_km": float,
                "max_radius_km": float,
                "min_population": int,
                "max_population": int,
                "min_duration_hours": float,
                "max_duration_hours": float
            }},
            "vulnerability_analysis": "Detailed rationale describing neighborhood specific factors",
            "compounding_risks": ["Risk list e.g. electrocution, disease vector spread"]
        }}
        
        Ensure valid JSON. Do not include markdown or explanations.
        """
        return await self.call_gemini(prompt, fallback_data)

    async def generate_stakeholder_notifications(self, crisis_info: Dict[str, Any], fallback_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Generates tailored messages for specific stakeholders in English and Urdu.
        """
        prompt = f"""
        Construct emergency alert notifications for the following crisis:
        {json.dumps(crisis_info, indent=2)}
        
        RECIPIENTS:
        - PUBLIC (SMS/Push, informative, calm, actionable)
        - EMERGENCY_SERVICES (Radio/SMS, high-urgency, precise coordinates, dispatched requirements)
        - HOSPITALS (Push/Email, triage advice, heatstroke/trauma prep level)
        - UTILITY_COMPANIES (Email/SMS, grid/drainage isolation needs)
        - TRANSPORT_AUTHORITY (SMS/Push, route closures, diversions)
        - MEDIA (Email, public facts, safety advice, official contact)
        - COMMAND_CENTER (Audit view, risk assessment)
        
        For each recipient, construct the alert in English and Urdu.
        
        OUTPUT FORMAT (JSON ONLY):
        {{
            "PUBLIC": {{
                "channel": "SMS",
                "urgency": "HIGH | MEDIUM | LOW",
                "en": "English message",
                "ur": "Urdu message",
                "action_required": "Actionable public guideline"
            }},
            "EMERGENCY_SERVICES": {{
                "channel": "Radio",
                "urgency": "CRITICAL",
                "en": "English message",
                "ur": "Urdu message",
                "action_required": "Actionable guidance"
            }},
            ...
            [Repeat for all 7 stakeholders]
        }}
        
        Ensure valid JSON. Do not include markdown or explanations.
        """
        return await self.call_gemini(prompt, fallback_data)

# Create singleton instance
gemini_service = GeminiService()
