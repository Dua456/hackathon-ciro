import os
import httpx
from typing import Dict, Any
from utils.helpers import logger
from utils.mock_data import MOCK_WEATHER_SENSORS

class WeatherService:
    def __init__(self):
        self.api_key = os.getenv("OPENWEATHER_API_KEY")
        self.simulate_downtime = os.getenv("SIMULATE_DOWNTIME", "False").lower() == "true"
        
        if self.api_key and not self.simulate_downtime:
            logger.info("OpenWeatherMap Service initialized.")
            self.is_active = True
        else:
            logger.warning("OPENWEATHER_API_KEY not found or SIMULATE_DOWNTIME is True. Operating in Mock mode.")
            self.is_active = False

    async def get_weather(self, lat: float, lng: float, scenario_hint: str = "POWER_OUTAGE") -> Dict[str, Any]:
        """
        Query real-time weather from OpenWeatherMap, falling back to realistic scenario-based mock data.
        """
        if not self.is_active:
            return self._get_fallback_weather(scenario_hint)

        try:
            # OpenWeatherMap standard current weather URL
            url = f"https://api.openweathermap.org/data/2.5/weather"
            params = {
                "lat": lat,
                "lon": lng,
                "appid": self.api_key,
                "units": "metric"
            }
            
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(url, params=params)
                
                if response.status_code == 200:
                    data = response.json()
                    
                    # OpenWeatherMap maps precipitation under rain.1h or rain.3h
                    precipitation = 0.0
                    if "rain" in data:
                        precipitation = data["rain"].get("1h", data["rain"].get("3h", 0.0))
                    
                    return {
                        "temp_c": data["main"]["temp"],
                        "humidity": data["main"]["humidity"],
                        "precipitation_mm_hr": precipitation,
                        "wind_speed_kmh": data["wind"]["speed"] * 3.6, # m/s to km/h
                        "pressure_hpa": data["main"]["pressure"],
                        "summary": data["weather"][0]["description"].capitalize()
                    }
                else:
                    logger.error(f"OpenWeatherMap returned code {response.status_code}. Triggering fallback.")
                    return self._get_fallback_weather(scenario_hint)
                    
        except Exception as e:
            logger.error(f"Weather API request error: {str(e)}. Triggering fallback.")
            return self._get_fallback_weather(scenario_hint)

    def _get_fallback_weather(self, scenario_hint: str) -> Dict[str, Any]:
        """
        Selects mock weather readings mapped to Karachi scenario profiles.
        """
        hint = scenario_hint.upper()
        if "FLOOD" in hint:
            return MOCK_WEATHER_SENSORS["FLOOD"]
        elif "HEAT" in hint or "LYARI" in hint:
            return MOCK_WEATHER_SENSORS["HEATWAVE"]
        else:
            return MOCK_WEATHER_SENSORS["POWER_OUTAGE"]

# Create singleton instance
weather_service = WeatherService()
