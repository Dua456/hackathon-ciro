from pydantic import BaseModel, Field, field_validator
from datetime import datetime
from typing import Optional, List, Dict, Any
from enum import Enum
from models.signal import Signal

class CrisisType(str, Enum):
    FLOOD = "FLOOD"
    HEATWAVE = "HEATWAVE"
    ACCIDENT = "ACCIDENT"
    POWER_OUTAGE = "POWER_OUTAGE"
    INFRASTRUCTURE = "INFRASTRUCTURE"
    PROTEST = "PROTEST"
    DISEASE_CLUSTER = "DISEASE_CLUSTER"

class CrisisStatus(str, Enum):
    UNVERIFIED = "UNVERIFIED"
    PROBABLE = "PROBABLE"
    CONFIRMED = "CONFIRMED"
    RESOLVED = "RESOLVED"
    RETRACTED = "RETRACTED"

class UncertaintyRange(BaseModel):
    min_radius_km: float
    max_radius_km: float
    min_population: int
    max_population: int
    min_duration_hours: float
    max_duration_hours: float

class Crisis(BaseModel):
    id: str = Field(..., description="Unique crisis identifier")
    crisis_type: CrisisType
    status: CrisisStatus = Field(default=CrisisStatus.UNVERIFIED)
    severity: float = Field(..., description="Severity score from 1.0 to 10.0")
    confidence: float = Field(..., description="Classification confidence from 0.0 to 1.0")
    affected_radius_km: float = Field(..., description="Radius of impact in km")
    affected_population: int = Field(..., description="Number of people affected")
    expected_duration_hours: float = Field(..., description="Estimated duration in hours")
    peak_impact_time: datetime = Field(..., description="Predicted time of peak impact")
    spread_risk: str = Field(..., description="Risk of spread: LOW, MEDIUM, HIGH")
    uncertainty_range: Optional[UncertaintyRange] = None
    
    # Location
    lat: float
    lng: float
    location_name: str
    
    # Association
    signals: List[Signal] = Field(default_factory=list, description="Associated signals triggering this crisis")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    
    # Flags & Verification
    triggered_escalation: bool = Field(default=False, description="Has human escalation alert been triggered?")
    human_escalated: bool = Field(default=False, description="Escalated by human operator")
    verification_notes: Optional[str] = None
    contradictory_signals: List[Dict[str, Any]] = Field(default_factory=list, description="Contradictory signals detected")

    @field_validator("severity")
    @classmethod
    def validate_severity(cls, v):
        if not (1.0 <= v <= 10.0):
            raise ValueError("Severity must be between 1.0 and 10.0")
        return v

    @field_validator("confidence")
    @classmethod
    def validate_confidence(cls, v):
        if not (0.0 <= v <= 1.0):
            raise ValueError("Confidence must be between 0.0 and 1.0")
        return v
