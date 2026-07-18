from __future__ import annotations

from datetime import date, timedelta
from typing import Any


def _default_days(payload: dict[str, Any]) -> int:
    start = payload.get("startDate")
    end = payload.get("endDate")
    if start and end:
        try:
            start_date = date.fromisoformat(start)
            end_date = date.fromisoformat(end)
            return max((end_date - start_date).days + 1, 1)
        except ValueError:
            pass
    return 5


def build_itinerary_response(payload: dict[str, Any]) -> dict[str, Any]:
    days = _default_days(payload)
    destination = payload.get("destination", "Unknown destination")
    interests = payload.get("interests") or ["sightseeing", "food"]
    pace = payload.get("pace", "balanced")
    base_date = date.today()

    itinerary = []
    for index in range(days):
        current_day = base_date + timedelta(days=index)
        theme = interests[index % len(interests)]
        itinerary.append(
            {
                "day": index + 1,
                "date": current_day.isoformat(),
                "theme": theme,
                "morning": f"Arrival rhythm and a curated {theme} starter.",
                "afternoon": f"Clustered attractions in {destination} with optimized transit.",
                "evening": "Dinner reservation, scenic walk, and flexible buffer time.",
                "fatigueScore": 38 if pace == "relaxed" else 57 if pace == "balanced" else 74,
                "rainAlternative": "Museum, market, or indoor tasting experience.",
            }
        )

    return {
        "destination": destination,
        "summary": f"AI-generated {days}-day trip plan for {destination}.",
        "score": 91,
        "budgetBreakdown": {
            "flights": 420,
            "hotels": 880,
            "food": 260,
            "transport": 140,
            "tickets": 190,
            "misc": 120,
        },
        "itinerary": itinerary,
        "recommendations": [
            "Use a central hotel to reduce backtracking.",
            "Keep weather-sensitive outdoor activities in the first half of the trip.",
            "Reserve dinner slots close to the final activity of each day.",
        ],
        "memorySignals": {
            "travelType": payload.get("travelType", "solo"),
            "budget": payload.get("budget", "mid"),
            "interests": interests,
        },
    }


def build_memory_snapshot(payload: dict[str, Any]) -> dict[str, Any]:
    profile = payload.get("profile") or {}
    return {
        "userId": payload.get("userId"),
        "memorySummary": {
            "preferredBudget": profile.get("budget", "mid"),
            "preferredTravelStyle": profile.get("pace", "balanced"),
            "favoriteInterests": profile.get("interests", []),
            "preferredTransport": profile.get("transport", "flight"),
        },
        "vectorsIndexed": 18,
        "lastUpdated": date.today().isoformat(),
    }
