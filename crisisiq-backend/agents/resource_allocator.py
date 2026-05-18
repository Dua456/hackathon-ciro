import asyncio
from typing import Dict, Any, List, Tuple
from datetime import datetime, timezone
from models.resource import ResourceType, ResourceAllocation, ResourceContentionReport
from services.maps_service import maps_service
from services.firebase_service import firebase_service
from utils.helpers import logger

# Global in-memory resource state to track available, deployed, and returning resources
RESOURCE_STATE: Dict[str, Dict[str, int]] = {
    "ambulances": {"total": 10, "available": 10, "deployed": 0, "returning": 0},
    "police_units": {"total": 15, "available": 15, "deployed": 0, "returning": 0},
    "rescue_teams": {"total": 5, "available": 5, "deployed": 0, "returning": 0},
    "shelters": {"total": 3, "available": 3, "deployed": 0, "returning": 0},
    "generators": {"total": 8, "available": 8, "deployed": 0, "returning": 0},
    "water_tankers": {"total": 6, "available": 6, "deployed": 0, "returning": 0},
    "drones": {"total": 4, "available": 4, "deployed": 0, "returning": 0}
}

# Base coordination locations (dispatch stations) for calculating travel times
DISPATCH_STATION_COORDS = {"lat": 24.8800, "lng": 67.0500} # Civic Centre Karachi

class ResourceAllocatorAgent:
    def __init__(self):
        logger.info("Resource Allocator Agent initialized.")

    async def get_status(self) -> Dict[str, Any]:
        """
        Returns status of all resources.
        """
        return RESOURCE_STATE

    async def allocate_resources_for_crisis(self, crisis_info: Dict[str, Any]) -> Dict[str, Any]:
        """
        Allocates resources dynamically for a crisis based on calculated priority score.
        """
        crisis_id = crisis_info["id"]
        severity = float(crisis_info.get("severity", 5.0))
        population = int(crisis_info.get("affected_population", 10000))
        urgency = float(crisis_info.get("urgency", 5.0))
        lat = float(crisis_info.get("lat", 24.86))
        lng = float(crisis_info.get("lng", 67.0))
        
        # 1. Calculate travel time from Civic Centre Dispatch Station
        routing = await maps_service.calculate_travel_time(
            DISPATCH_STATION_COORDS["lat"], DISPATCH_STATION_COORDS["lng"],
            lat, lng,
            neighborhood_hint=crisis_info.get("crisis_type", "POWER_OUTAGE")
        )
        travel_time = routing["duration_minutes"]
        
        # 2. Calculate priority score using formula
        # priority score = (severity * 0.4) + (population * 0.3) + (urgency * 0.2) + (1/travel_time * 0.1)
        # Normalize inputs to 1-10 scale for consistency
        normalized_population = min(10.0, population / 10000.0) # 100k pop is max weight
        normalized_travel_factor = min(10.0, 100.0 / (travel_time + 1.0)) # closer is higher score
        
        priority_score = (severity * 0.4) + (normalized_population * 0.3) + (urgency * 0.2) + (normalized_travel_factor * 0.1)
        
        # 3. Determine ideal resources based on crisis type
        ideal_demands = self._get_ideal_demands(crisis_info["crisis_type"], severity)
        
        # 4. Perform actual allocation checking state
        allocated_units = {}
        rationale_parts = []
        trade_offs_logged = []
        
        for r_type_name, ideal_qty in ideal_demands.items():
            state = RESOURCE_STATE[r_type_name]
            available = state["available"]
            
            if available >= ideal_qty:
                # Fully met
                state["available"] -= ideal_qty
                state["deployed"] += ideal_qty
                allocated_units[r_type_name] = ideal_qty
            elif available > 0:
                # Partially met
                state["available"] = 0
                state["deployed"] += available
                allocated_units[r_type_name] = available
                trade_offs_logged.append(
                    f"Contention: Required {ideal_qty} {r_type_name}, but only {available} were available. Capped allocation."
                )
            else:
                # Depleted
                allocated_units[r_type_name] = 0
                trade_offs_logged.append(
                    f"Deficit: Required {ideal_qty} {r_type_name}, but resource pool is completely depleted."
                )
                
        # 5. Formulate allocation rationale
        if not trade_offs_logged:
            rationale = f"Dispatched full contingent of {len(allocated_units)} resource types with priority score {priority_score:.2f}."
        else:
            rationale = f"Partial dispatch due to resource contention. Priority score {priority_score:.2f}. Trade-offs: " + "; ".join(trade_offs_logged)
            
        result = {
            "crisis_id": crisis_id,
            "priority_score": round(priority_score, 2),
            "travel_time_minutes": travel_time,
            "allocated_units": allocated_units,
            "rationale": rationale,
            "trade_offs": trade_offs_logged
        }
        
        # Log update to Firebase
        await firebase_service.save_resources(crisis_id, {
            "crisis_id": crisis_id,
            "allocated_units": allocated_units,
            "priority_score": priority_score,
            "timestamp": datetime.now(timezone.utc).isoformat()
        })
        
        return result

    async def handle_simultaneous_contention(
        self, 
        crisis_a: Dict[str, Any], 
        crisis_b: Dict[str, Any]
    ) -> ResourceContentionReport:
        """
        Solves severe resource contention when two crises happen at the same time.
        Rations available units proportionally using relative priority scores.
        """
        # 1. Run single allocations to compute priorities
        alloc_a = await self.allocate_resources_for_crisis(crisis_a)
        alloc_b = await self.allocate_resources_for_crisis(crisis_b)
        
        score_a = alloc_a["priority_score"]
        score_b = alloc_b["priority_score"]
        total_score = score_a + score_b
        
        # Reset allocations to state pools for proportional calculation
        self._reset_allocations(alloc_a["allocated_units"])
        self._reset_allocations(alloc_b["allocated_units"])
        
        contended_types = []
        final_alloc_a = {}
        final_alloc_b = {}
        
        demands_a = self._get_ideal_demands(crisis_a["crisis_type"], crisis_a.get("severity", 5.0))
        demands_b = self._get_ideal_demands(crisis_b["crisis_type"], crisis_b.get("severity", 5.0))
        
        # Proportional rationing
        for r_type in RESOURCE_STATE.keys():
            total_req = demands_a.get(r_type, 0) + demands_b.get(r_type, 0)
            avail = RESOURCE_STATE[r_type]["available"]
            
            if total_req > avail:
                contended_types.append(r_type)
                # Proportional split based on priority weight
                weight_a = score_a / total_score if total_score > 0 else 0.5
                weight_b = score_b / total_score if total_score > 0 else 0.5
                
                share_a = int(avail * weight_a)
                share_b = min(avail - share_a, int(avail * weight_b))
                
                # Make sure if we rounded down, remainder is allocated to highest priority
                remainder = avail - (share_a + share_b)
                if remainder > 0:
                    if score_a >= score_b:
                        share_a += remainder
                    else:
                        share_b += remainder
                        
                final_alloc_a[r_type] = share_a
                final_alloc_b[r_type] = share_b
                
                # Commit state
                RESOURCE_STATE[r_type]["available"] -= avail
                RESOURCE_STATE[r_type]["deployed"] += avail
            else:
                # No contention for this type, allocate fully
                qty_a = demands_a.get(r_type, 0)
                qty_b = demands_b.get(r_type, 0)
                
                RESOURCE_STATE[r_type]["available"] -= (qty_a + qty_b)
                RESOURCE_STATE[r_type]["deployed"] += (qty_a + qty_b)
                
                final_alloc_a[r_type] = qty_a
                final_alloc_b[r_type] = qty_b
                
        resolving_rationale = (
            f"Contention identified for resource pools: {', '.join(contended_types)}. "
            f"Resolved via relative priority proportional split: Crisis A score {score_a:.2f} "
            f"received larger share than Crisis B score {score_b:.2f}."
        )
        
        report = ResourceContentionReport(
            crisis_a_id=crisis_a["id"],
            crisis_b_id=crisis_b["id"],
            priority_score_a=score_a,
            priority_score_b=score_b,
            contended_resources=[ResourceType(c) for c in contended_types],
            resolving_rationale=resolving_rationale,
            allocations={
                crisis_a["id"]: final_alloc_a,
                crisis_b["id"]: final_alloc_b
            }
        )
        
        return report

    async def release_resources(self, crisis_id: str, allocated_units: Dict[str, int]) -> None:
        """
        Transitions resources from deployed back to returning, and eventually to available.
        """
        for r_type, qty in allocated_units.items():
            if r_type in RESOURCE_STATE:
                state = RESOURCE_STATE[r_type]
                # Transition deployed to returning
                state["deployed"] = max(0, state["deployed"] - qty)
                state["returning"] += qty
                
        # Simulate transition from returning to available asynchronously
        async def replenish():
            await asyncio.sleep(5.0) # 5 seconds simulating return trip
            for r_type, qty in allocated_units.items():
                if r_type in RESOURCE_STATE:
                    state = RESOURCE_STATE[r_type]
                    state["returning"] = max(0, state["returning"] - qty)
                    state["available"] = min(state["total"], state["available"] + qty)
                    logger.info(f"Replenished {qty} {r_type} back into the available pool.")
                    
        asyncio.create_task(replenish())

    def _get_ideal_demands(self, crisis_type: str, severity: float) -> Dict[str, int]:
        """
        Determines baseline requirements for each specific crisis category scaled by severity.
        """
        sev_factor = severity / 5.0 # scale based on severity
        
        if crisis_type == "FLOOD":
            return {
                "ambulances": int(3 * sev_factor),
                "police_units": int(2 * sev_factor),
                "rescue_teams": int(4 * sev_factor),
                "shelters": int(2 * sev_factor),
                "water_tankers": int(1 * sev_factor),
                "drones": int(2 * sev_factor)
            }
        elif crisis_type == "HEATWAVE":
            return {
                "ambulances": int(5 * sev_factor),
                "police_units": int(1 * sev_factor),
                "shelters": int(2 * sev_factor),
                "water_tankers": int(4 * sev_factor),
                "generators": int(2 * sev_factor)
            }
        elif crisis_type == "POWER_OUTAGE":
            return {
                "police_units": int(3 * sev_factor),
                "generators": int(4 * sev_factor),
                "drones": int(1 * sev_factor)
            }
        elif crisis_type == "ACCIDENT":
            return {
                "ambulances": int(4 * sev_factor),
                "police_units": int(4 * sev_factor),
                "rescue_teams": int(2 * sev_factor)
            }
        else: # Default
            return {
                "ambulances": int(1 * sev_factor),
                "police_units": int(2 * sev_factor),
                "drones": int(1 * sev_factor)
            }

    def _reset_allocations(self, allocated_units: Dict[str, int]) -> None:
        """
        Helper to return resources back to available pools.
        """
        for r_type, qty in allocated_units.items():
            if r_type in RESOURCE_STATE:
                state = RESOURCE_STATE[r_type]
                state["deployed"] = max(0, state["deployed"] - qty)
                state["available"] = min(state["total"], state["available"] + qty)

# Create singleton instance
resource_allocator_agent = ResourceAllocatorAgent()
