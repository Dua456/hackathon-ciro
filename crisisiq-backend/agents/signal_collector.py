import asyncio
from datetime import datetime, timezone
import uuid
from typing import List, Dict, Any
from models.signal import Signal, SignalSource
from services.weather_service import weather_service
from services.maps_service import maps_service
from utils.mock_data import MOCK_SOCIAL_POSTS, MOCK_EMERGENCY_CALLS
from utils.helpers import logger, haversine_distance

class SignalCollectorAgent:
    def __init__(self):
        logger.info("Signal Collector Agent initialized.")

    async def collect_from_sources(self, lat: float, lng: float, neighborhood: str) -> List[Dict[str, Any]]:
        """
        Gathers raw data from all 4 sources simultaneously using asyncio.gather.
        """
        # Execute concurrent tasks
        tasks = [
            self._collect_social_media(lat, lng),
            self._collect_weather_sensor(lat, lng, neighborhood),
            self._collect_traffic_sensor(lat, lng, neighborhood),
            self._collect_emergency_dispatch(lat, lng)
        ]
        
        results = await asyncio.gather(*tasks, return_exceptions=True)
        
        raw_signals = []
        for res in results:
            if isinstance(res, Exception):
                logger.error(f"Error gathering from source task: {res}")
            elif isinstance(res, list):
                raw_signals.extend(res)
            elif isinstance(res, dict):
                raw_signals.append(res)
                
        return raw_signals

    async def process_signals(self, raw_signals: List[Dict[str, Any]]) -> List[Signal]:
        """
        Fuses, scores credibility, and builds Pydantic models for raw signals.
        """
        processed_signals = []
        
        for sig in raw_signals:
            try:
                # Calculate Credibility Score
                credibility = self._calculate_credibility(sig)
                
                # Check for suspicious flags
                is_suspicious = credibility < 0.5
                
                # Setup proper timestamp
                ts = sig.get("timestamp")
                if not ts:
                    ts = datetime.now(timezone.utc)
                elif isinstance(ts, str):
                    ts = datetime.fromisoformat(ts.replace("Z", "+00:00"))

                # Standardize as Signal Model
                signal_obj = Signal(
                    id=sig.get("id") or f"sig_{uuid.uuid4().hex[:8]}",
                    source=sig["source"],
                    timestamp=ts,
                    lat=sig["lat"],
                    lng=sig["lng"],
                    content=sig["content"],
                    credibility_score=round(credibility, 2),
                    urgency_level=sig.get("urgency_level", 5),
                    is_suspicious=is_suspicious,
                    metadata=sig.get("metadata", {})
                )
                processed_signals.append(signal_obj)
            except Exception as e:
                logger.error(f"Failed to process raw signal {sig.get('id')}: {e}")
                
        return processed_signals

    async def _collect_social_media(self, lat: float, lng: float) -> List[Dict[str, Any]]:
        """
        Filters and returns mock social media posts within a 5km radius of coordinates.
        """
        await asyncio.sleep(0.1) # Simulate network IO
        nearby_posts = []
        for post in MOCK_SOCIAL_POSTS:
            dist = haversine_distance(lat, lng, post["lat"], post["lng"])
            if dist <= 5.0:  # 5km radius
                nearby_posts.append(post.copy())
        return nearby_posts

    async def _collect_weather_sensor(self, lat: float, lng: float, neighborhood: str) -> Dict[str, Any]:
        """
        Pulls current weather metrics via Weather Service.
        """
        weather = await weather_service.get_weather(lat, lng, scenario_hint=neighborhood)
        content = f"Weather Alert: Temp {weather['temp_c']}°C, Humidity {weather['humidity']}%, Rainfall {weather['precipitation_mm_hr']} mm/hr. Status: {weather['summary']}."
        
        return {
            "id": f"weather_{uuid.uuid4().hex[:8]}",
            "source": SignalSource.WEATHER_STATION,
            "lat": lat,
            "lng": lng,
            "content": content,
            "urgency_level": 7 if weather["precipitation_mm_hr"] > 30 or weather["temp_c"] > 42 else 3,
            "metadata": weather
        }

    async def _collect_traffic_sensor(self, lat: float, lng: float, neighborhood: str) -> Dict[str, Any]:
        """
        Pulls congestion index via Google Maps.
        """
        # Calculate routing to nearby dispatch hub (e.g. adding offset to coordinates)
        dest_lat, dest_lng = lat + 0.02, lng + 0.02
        traffic = await maps_service.calculate_travel_time(lat, lng, dest_lat, dest_lng, neighborhood)
        
        content = f"Traffic Update: Congestion Index {traffic['congestion_index']:.2f}, Est. travel time {traffic['duration_minutes']} mins for {traffic['distance_km']} km."
        if traffic["congestion_index"] > 0.8:
            content += " Extreme gridlocks detected."
            
        return {
            "id": f"traffic_{uuid.uuid4().hex[:8]}",
            "source": SignalSource.TRAFFIC_API,
            "lat": lat,
            "lng": lng,
            "content": content,
            "urgency_level": 8 if traffic["congestion_index"] > 0.8 else 4,
            "metadata": traffic
        }

    async def _collect_emergency_dispatch(self, lat: float, lng: float) -> List[Dict[str, Any]]:
        """
        Filters active emergency calls within 5km.
        """
        await asyncio.sleep(0.1) # Simulate DB lookup
        nearby_calls = []
        for call in MOCK_EMERGENCY_CALLS:
            dist = haversine_distance(lat, lng, call["lat"], call["lng"])
            if dist <= 5.0:
                nearby_calls.append(call.copy())
        return nearby_calls

    def _calculate_credibility(self, signal: Dict[str, Any]) -> float:
        """
        Advanced Source Credibility Scorer.
        Factors: verification badge, mention velocity, geographical trust, source type base values.
        """
        source = signal["source"]
        
        # 1. Base Score
        if source == SignalSource.WEATHER_STATION:
            return 0.98  # Hard sensors are trusted
        elif source == SignalSource.TRAFFIC_API:
            return 0.95  # Official traffic feeds are highly reliable
        elif source == SignalSource.EMERGENCY_CALL:
            # Caller metrics can scale credibility
            meta = signal.get("metadata", {})
            caller_count = meta.get("caller_count", 1)
            base = 0.75
            if caller_count > 15:
                base += 0.15
            elif caller_count > 5:
                base += 0.08
            return min(0.95, base)
            
        elif source == SignalSource.SOCIAL_MEDIA:
            # Social media scoring algorithm
            score = 0.40  # Low starting trust
            meta = signal.get("metadata", {})
            
            # Factor A: Verification status
            if meta.get("is_verified", False):
                score += 0.30
            else:
                # High follower count gives marginal trust boosts
                followers = meta.get("followers", 0)
                if followers > 50000:
                    score += 0.10
                elif followers > 5000:
                    score += 0.05
            
            # Factor B: Mention Velocity (how fast is this spreading)
            velocity = meta.get("mention_velocity", 0.0)
            if velocity > 8.0:
                score += 0.15
            elif velocity > 3.0:
                score += 0.08
                
            # Factor C: Geolocation confidence
            geo_conf = meta.get("geolocation_confidence", 0.5)
            score += (geo_conf * 0.15)
            
            # Factor D: Contradiction penalty
            if meta.get("contradictory", False):
                score -= 0.30
                
            # Restrict bounds
            return max(0.10, min(0.95, score))
            
        return 0.50

# Create singleton instance
signal_collector_agent = SignalCollectorAgent()
