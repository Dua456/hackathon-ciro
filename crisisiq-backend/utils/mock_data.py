from typing import Dict, Any, List
from datetime import datetime, timedelta

# Historical vulnerability index for Karachi neighborhoods (1.0 to 10.0 scale)
# Derived from drainage capacity, population density, average household income, grid reliability, and green cover.
NEIGHBORHOOD_VULNERABILITY: Dict[str, Dict[str, Any]] = {
    "Gulshan-e-Iqbal": {
        "name": "Gulshan-e-Iqbal",
        "lat": 24.9008,
        "lng": 67.0800,
        "vulnerability_score": 8.5,
        "primary_risk": "FLOOD",
        "description": "High drainage vulnerability due to nearby Lyari River overflowing. Clogged storm sewers and dense residential layout exacerbate flooding during heavy monsoons.",
        "population": 650000,
        "infrastructure_age_years": 35
    },
    "Lyari": {
        "name": "Lyari",
        "lat": 24.8607,
        "lng": 67.0011,
        "vulnerability_score": 9.2,
        "primary_risk": "HEATWAVE",
        "description": "Extreme vulnerability during heatwaves. Characterized by high population density, extremely narrow streets blocking wind passage, lack of green cover, and high load shedding frequency.",
        "population": 900000,
        "infrastructure_age_years": 60
    },
    "Saddar": {
        "name": "Saddar",
        "lat": 24.8607,
        "lng": 67.0104,
        "vulnerability_score": 7.8,
        "primary_risk": "POWER_OUTAGE",
        "description": "High density commercial hub with complex, aging underground electrical grids. Highly prone to accidents and power failure under heavy load or rain.",
        "population": 400000,
        "infrastructure_age_years": 80
    }
}

# Mock social media signals (English + Urdu)
MOCK_SOCIAL_POSTS: List[Dict[str, Any]] = [
    # Gulshan-e-Iqbal Flood Scenario
    {
        "id": "social_001",
        "source": "SOCIAL_MEDIA",
        "lat": 24.9008,
        "lng": 67.0800,
        "content": "Alert! Water has entered homes in Gulshan-e-Iqbal Block 13D near the University Road. Rain water is waist-high now, we need emergency help! #KarachiRain #Flood",
        "metadata": {
            "username": "karachi_citizen99",
            "is_verified": False,
            "followers": 1420,
            "mention_velocity": 4.5,  # posts per minute
            "geolocation_confidence": 0.9
        },
        "urgency_level": 9
    },
    {
        "id": "social_002",
        "source": "SOCIAL_MEDIA",
        "lat": 24.8988,
        "lng": 67.0780,
        "content": "Gulshan block 13D me pani gharon me dakhil ho chuka hai. Nikaasi ka koi intezam nahi hai, light bhi band hai. Koi madad ko pohnchey! #KarachiFloods",
        "metadata": {
            "username": "ali_rahim",
            "is_verified": False,
            "followers": 310,
            "mention_velocity": 5.1,
            "geolocation_confidence": 0.85
        },
        "urgency_level": 9
    },
    {
        "id": "social_003",
        "source": "SOCIAL_MEDIA",
        "lat": 24.9020,
        "lng": 67.0820,
        "content": "Verified: Severe flooding on main University Road near Gulshan-e-Iqbal. Multiple vehicles submerged. Traffic completely gridlocked. Avoid the route.",
        "metadata": {
            "username": "KarachiTrafficUpdate",
            "is_verified": True,
            "followers": 185000,
            "mention_velocity": 12.0,
            "geolocation_confidence": 0.98
        },
        "urgency_level": 8
    },

    # Lyari Heatwave Scenario
    {
        "id": "social_004",
        "source": "SOCIAL_MEDIA",
        "lat": 24.8607,
        "lng": 67.0011,
        "content": "It is 44C in Lyari but feels like 50C due to load shedding. Elderly people are collapsing. Hospitals are running out of beds and water! #KarachiHeatwave",
        "metadata": {
            "username": "lyari_voice",
            "is_verified": False,
            "followers": 2200,
            "mention_velocity": 6.8,
            "geolocation_confidence": 0.95
        },
        "urgency_level": 9
    },
    {
        "id": "social_005",
        "source": "SOCIAL_MEDIA",
        "lat": 24.8590,
        "lng": 67.0030,
        "content": "Lyari me shadeed garmi aur load shedding ki wajah se kai log behosh ho chuke hain. Civil hospital me emergency lag chuki hai. Pani ki shadeed qillat hai.",
        "metadata": {
            "username": "sana_khan",
            "is_verified": False,
            "followers": 850,
            "mention_velocity": 4.9,
            "geolocation_confidence": 0.8
        },
        "urgency_level": 10
    },

    # Saddar Power Outage Scenario
    {
        "id": "social_006",
        "source": "SOCIAL_MEDIA",
        "lat": 24.8607,
        "lng": 67.0104,
        "content": "Massive blackouts reported across Saddar commercial district and surrounding areas. Shopkeepers are protesting on roads as back-up generators are failing. #Saddar #PowerOutage",
        "metadata": {
            "username": "khi_bazaars",
            "is_verified": False,
            "followers": 12400,
            "mention_velocity": 3.2,
            "geolocation_confidence": 0.92
        },
        "urgency_level": 6
    },
    {
        "id": "social_007",
        "source": "SOCIAL_MEDIA",
        "lat": 24.8615,
        "lng": 67.0120,
        "content": "Saddar bazar me mukammal andhera hai. K-Electric ki sub-station me aag lagne ki ittela hai. Police rasta clear karwa rahi hai.",
        "metadata": {
            "username": "saddar_reporter",
            "is_verified": True,
            "followers": 4500,
            "mention_velocity": 8.0,
            "geolocation_confidence": 0.96
        },
        "urgency_level": 7
    },

    # Fake Alarm / Contradictory Signal Scenario (Saddar water leak vs flood)
    {
        "id": "social_008",
        "source": "SOCIAL_MEDIA",
        "lat": 24.8620,
        "lng": 67.0110,
        "content": "URGENT: Entire Saddar is flooded! Water levels are rising fast. Boats are needed immediately!",
        "metadata": {
            "username": "sensationalist_khi",
            "is_verified": False,
            "followers": 90,
            "mention_velocity": 0.2,
            "geolocation_confidence": 0.4
        },
        "urgency_level": 10
    }
]

# Mock emergency calls dataset
MOCK_EMERGENCY_CALLS: List[Dict[str, Any]] = [
    {
        "id": "call_001",
        "source": "EMERGENCY_CALL",
        "lat": 24.9008,
        "lng": 67.0800,
        "content": "Caller reports 3-feet accumulation of water in Gulshan Block 13D. Report of electric wire snapped and hanging close to water. High electrocution hazard.",
        "metadata": {"caller_count": 14, "dispatcher_notes": "Urgent electrical isolation needed from K-Electric."},
        "urgency_level": 10
    },
    {
        "id": "call_002",
        "source": "EMERGENCY_CALL",
        "lat": 24.8607,
        "lng": 67.0011,
        "content": "Lyari Community Center reports 8 elderly citizens collapsed within last hour due to heatstroke. Calling for multiple ambulances and ice packs.",
        "metadata": {"caller_count": 22, "dispatcher_notes": "Lyari field hospital overloaded. Requesting immediate support."},
        "urgency_level": 9
    },
    {
        "id": "call_003",
        "source": "EMERGENCY_CALL",
        "lat": 24.8607,
        "lng": 67.0104,
        "content": "Saddar Electronic Market Union reports an explosion inside K-Electric transformer station, followed by total blackout and dense smoke.",
        "metadata": {"caller_count": 9, "dispatcher_notes": "Fire engines dispatched, police required for crowd management."},
        "urgency_level": 8
    }
]

# Mock weather sensor streams for Karachi
MOCK_WEATHER_SENSORS: Dict[str, Dict[str, Any]] = {
    "FLOOD": {
        "temp_c": 28.5,
        "humidity": 95,
        "precipitation_mm_hr": 48.0,  # Heavy rainfall
        "wind_speed_kmh": 35.0,
        "pressure_hpa": 998,
        "summary": "Thunderstorms with extreme rainfall"
    },
    "HEATWAVE": {
        "temp_c": 44.5,
        "humidity": 65,
        "precipitation_mm_hr": 0.0,
        "wind_speed_kmh": 8.0,
        "pressure_hpa": 1008,
        "summary": "Extreme heat and solar radiation"
    },
    "POWER_OUTAGE": {
        "temp_c": 32.0,
        "humidity": 78,
        "precipitation_mm_hr": 2.0,
        "wind_speed_kmh": 12.0,
        "pressure_hpa": 1012,
        "summary": "Humid and partly cloudy"
    }
}

# Mock traffic congestion levels around Karachi zones
MOCK_TRAFFIC_DATA: Dict[str, Dict[str, Any]] = {
    "Gulshan-e-Iqbal": {
        "congestion_index": 0.95,  # 0.0 (empty) to 1.0 (gridlock)
        "average_speed_kmh": 4.5,
        "incident": "University Road flooded and impassable near Expo Centre",
        "delay_minutes": 55
    },
    "Lyari": {
        "congestion_index": 0.65,
        "average_speed_kmh": 18.0,
        "incident": "Heavy pedestrian volumes near heat clinics, slow-moving traffic",
        "delay_minutes": 15
    },
    "Saddar": {
        "congestion_index": 0.88,
        "average_speed_kmh": 8.0,
        "incident": "Traffic signals offline due to power outage. Major intersections blocked",
        "delay_minutes": 40
    }
}
