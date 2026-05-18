from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from enum import Enum
from datetime import datetime

class ResourceType(str, Enum):
    AMBULANCES = "ambulances"
    POLICE_UNITS = "police_units"
    RESCUE_TEAMS = "rescue_teams"
    SHELTERS = "shelters"
    GENERATORS = "generators"
    WATER_TANKERS = "water_tankers"
    DRONES = "drones"

class ResourceStatus(str, Enum):
    AVAILABLE = "AVAILABLE"
    DEPLOYED = "DEPLOYED"
    RETURNING = "RETURNING"

class Resource(BaseModel):
    id: str
    type: ResourceType
    name: str
    status: ResourceStatus = Field(default=ResourceStatus.AVAILABLE)
    lat: float
    lng: float
    current_crisis_id: Optional[str] = None
    capacity: Optional[int] = None  # Relevant for shelters
    last_updated: datetime = Field(default_factory=datetime.utcnow)

class ResourceAllocation(BaseModel):
    crisis_id: str
    allocated_units: Dict[ResourceType, int] = Field(default_factory=dict)
    priority_score: float
    travel_time_minutes: float
    rationale: str
    timestamp: datetime = Field(default_factory=datetime.utcnow)

class ResourceContentionReport(BaseModel):
    crisis_a_id: str
    crisis_b_id: str
    priority_score_a: float
    priority_score_b: float
    contended_resources: List[ResourceType]
    resolving_rationale: str
    allocations: Dict[str, Dict[ResourceType, int]]  # crisis_id -> units
