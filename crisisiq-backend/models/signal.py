from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional, Dict, Any
from enum import Enum

class SignalSource(str, Enum):
    SOCIAL_MEDIA = "SOCIAL_MEDIA"
    WEATHER_STATION = "WEATHER_STATION"
    TRAFFIC_API = "TRAFFIC_API"
    EMERGENCY_CALL = "EMERGENCY_CALL"

class Signal(BaseModel):
    id: str = Field(..., description="Unique identifier for the signal")
    source: SignalSource
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    lat: float = Field(..., description="Latitude of signal location")
    lng: float = Field(..., description="Longitude of signal location")
    content: str = Field(..., description="Text content or reading summary")
    credibility_score: float = Field(default=0.5, description="Computed credibility score between 0.0 and 1.0")
    urgency_level: int = Field(default=5, description="Urgency rating from 1 to 10")
    is_suspicious: bool = Field(default=False, description="Flag for suspicious or low confidence signal")
    metadata: Dict[str, Any] = Field(default_factory=dict, description="Metadata like follower count, traffic congestion index, etc.")

    @field_validator("credibility_score")
    @classmethod
    def validate_credibility(cls, v):
        if not (0.0 <= v <= 1.0):
            raise ValueError("Credibility score must be between 0.0 and 1.0")
        return v

    @field_validator("urgency_level")
    @classmethod
    def validate_urgency(cls, v):
        if not (1 <= v <= 10):
            raise ValueError("Urgency level must be between 1 and 10")
        return v
