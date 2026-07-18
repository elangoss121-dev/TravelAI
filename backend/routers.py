from typing import Any
from fastapi import APIRouter

from .schemas import MemoryRequest, PlannerSignal, TravelRequest, RefinementRequest
from .services import build_memory_snapshot, refine_itinerary_chat
from .agent_graph import run_agentic_workflow

router = APIRouter()


@router.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok", "service": "smarttrip-ai"}


@router.post("/api/plan")
async def plan_trip(payload: TravelRequest) -> dict[str, Any]:
    return await run_agentic_workflow(payload.model_dump())


@router.post("/api/plan/refine")
def refine_trip(payload: RefinementRequest) -> dict[str, Any]:
    return refine_itinerary_chat(payload.plan, payload.message)


@router.post("/api/memory/snapshot")
def memory_snapshot(payload: MemoryRequest) -> dict[str, Any]:
    return build_memory_snapshot(payload)


@router.get("/api/dashboard")
def dashboard() -> dict[str, Any]:
    return {
        "countriesVisited": 12,
        "citiesVisited": 38,
        "moneySpent": 8420,
        "travelScore": 94,
        "upcomingTrips": 3,
        "carbonFootprintKg": 1080,
        "badges": ["Explorer", "Foodie", "World Traveler", "Beach Hunter", "Adventure Seeker"],
        "recentAchievements": [
            {"title": "Jetsetter", "desc": "Visited 3 continents", "xp": 1200},
            {"title": "Beach Bummer", "desc": "Planned 5 beach trips", "xp": 800},
            {"title": "Food Explorer", "desc": "Selected vegan/halal culinary choices", "xp": 600}
        ]
    }


@router.get("/api/notifications")
def notifications() -> list[dict[str, Any]]:
    return [
        {"type": "weather", "message": "Heavy Rain forecast for Goa tomorrow. Indoor plan auto-loaded.", "severity": "warning"},
        {"type": "flight", "message": "Delta flight DL108 gate changed to B22. Baggage claim at Carousel 4.", "severity": "info"},
        {"type": "budget", "message": "Hotel rates in Tokyo increased by 14%. Recommending alternative dates.", "severity": "info"},
    ]


@router.get("/api/signals")
def signals() -> list[PlannerSignal]:
    return [
        PlannerSignal(destination="Goa", note="Weather alert: Heavy rain detected. AI has automatically reflowed the schedule.", severity="warning"),
        PlannerSignal(destination="Tokyo", note="Cherry blossom peak: crowd congestion index high (92/100).", severity="info"),
        PlannerSignal(destination="Paris", note="Louvre Museum closed next Tuesday. Rescheduling Day 2.", severity="critical")
    ]
