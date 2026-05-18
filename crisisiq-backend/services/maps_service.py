import os
import httpx
from typing import Dict, Any
from utils.helpers import logger, haversine_distance
from utils.mock_data import MOCK_TRAFFIC_DATA

class MapsService:
    def __init__(self):
        self.api_key = os.getenv("GOOGLE_MAPS_API_KEY")
        self.simulate_downtime = os.getenv("SIMULATE_DOWNTIME", "False").lower() == "true"
        
        if self.api_key and not self.simulate_downtime:
            logger.info("Google Maps Service initialized.")
            self.is_active = True
        else:
            logger.warning("GOOGLE_MAPS_API_KEY not found or SIMULATE_DOWNTIME is True. Operating in Mock mode.")
            self.is_active = False

    async def calculate_travel_time(
        self, 
        start_lat: float, 
        start_lng: float, 
        end_lat: float, 
        end_lng: float, 
        neighborhood_hint: str = "Saddar"
    ) -> Dict[str, Any]:
        """
        Query Google Maps Distance Matrix API to calculate travel distance and time under traffic,
        falling back to a smart haversine traffic-adjusted calculation.
        """
        if not self.is_active:
            return self._calculate_fallback_routing(start_lat, start_lng, end_lat, end_lng, neighborhood_hint)

        try:
            url = "https://maps.googleapis.com/maps/api/distancematrix/json"
            params = {
                "origins": f"{start_lat},{start_lng}",
                "destinations": f"{end_lat},{end_lng}",
                "departure_time": "now",
                "traffic_model": "best_guess",
                "key": self.api_key
            }
            
            async with httpx.AsyncClient(timeout=5.0) as client:
                response = await client.get(url, params=params)
                
                if response.status_code == 200:
                    data = response.json()
                    
                    if data.get("status") == "OK" and len(data["rows"]) > 0 and len(data["rows"][0]["elements"]) > 0:
                        element = data["rows"][0]["elements"][0]
                        
                        if element.get("status") == "OK":
                            distance_km = element["distance"]["value"] / 1000.0
                            # prefer duration_in_traffic if available
                            duration_seconds = element.get("duration_in_traffic", element["duration"])["value"]
                            duration_minutes = duration_seconds / 60.0
                            
                            return {
                                "distance_km": distance_km,
                                "duration_minutes": duration_minutes,
                                "congestion_index": self._estimate_congestion(duration_minutes, distance_km),
                                "source": "GOOGLE_MAPS_API"
                            }
                
                logger.error("Google Maps API returned error status or empty results. Triggering fallback.")
                return self._calculate_fallback_routing(start_lat, start_lng, end_lat, end_lng, neighborhood_hint)
                
        except Exception as e:
            logger.error(f"Google Maps API request error: {str(e)}. Triggering fallback.")
            return self._calculate_fallback_routing(start_lat, start_lng, end_lat, end_lng, neighborhood_hint)

    def _calculate_fallback_routing(
        self, 
        start_lat: float, 
        start_lng: float, 
        end_lat: float, 
        end_lng: float, 
        neighborhood_hint: str
    ) -> Dict[str, Any]:
        """
        Geometrically calculates distance using Haversine formula, and scales travel speed based on 
        scenario congestion indexes in Karachi zones.
        """
        distance_km = haversine_distance(start_lat, start_lng, end_lat, end_lng)
        
        # Determine average speed based on Karachi Traffic Data
        congestion_index = 0.5
        avg_speed_kmh = 30.0  # Default clear city speed
        
        # Match neighborhood hint
        for area, details in MOCK_TRAFFIC_DATA.items():
            if area.lower() in neighborhood_hint.lower():
                congestion_index = details["congestion_index"]
                avg_speed_kmh = details["average_speed_kmh"]
                break
                
        # Calculate time: hours = distance / speed
        if avg_speed_kmh <= 0:
            avg_speed_kmh = 5.0 # Avoid zero division, walking pace
            
        duration_hours = distance_km / avg_speed_kmh
        duration_minutes = duration_hours * 60.0
        
        # Add buffer for signal lights, intersections (base 2 mins)
        duration_minutes += 2.0
        
        return {
            "distance_km": round(distance_km, 2),
            "duration_minutes": round(duration_minutes, 1),
            "congestion_index": congestion_index,
            "source": "FALLBACK_HAVERSINE_TRAFFIC_ESTIMATOR"
        }

    def _estimate_congestion(self, duration_mins: float, distance_km: float) -> float:
        """
        Estimates a congestion score between 0.0 and 1.0 based on travel speed.
        """
        if distance_km == 0:
            return 0.0
        speed = (distance_km / (duration_mins / 60.0))
        if speed >= 50:
            return 0.1
        elif speed >= 30:
            return 0.4
        elif speed >= 15:
            return 0.7
        else:
            return 0.95

# Create singleton instance
maps_service = MapsService()
