from routes.crisis_routes import router as crisis_router
from routes.resource_routes import router as resource_router
from routes.signal_routes import router as signal_router

__all__ = [
    "crisis_router",
    "resource_router",
    "signal_router",
]
