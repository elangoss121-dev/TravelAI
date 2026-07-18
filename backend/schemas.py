from datetime import date
from typing import Any, Literal

from pydantic import BaseModel, Field



TravelBudget = Literal["economy", "mid", "luxury", "unlimited"]
TravelType = Literal["solo", "couple", "friends", "family", "business"]
TravelPace = Literal["relaxed", "balanced", "packed"]


class TravelRequest(BaseModel):
    destination: str = Field(min_length=2)
    startDate: date | None = None
    endDate: date | None = None
    budget: TravelBudget = "mid"
    travelType: TravelType = "solo"
    pace: TravelPace = "balanced"
    interests: list[str] = Field(default_factory=list)
    travelers: int = Field(default=1, ge=1, le=12)
    accessibilityNeeds: list[str] = Field(default_factory=list)
    notes: str | None = None


class MemoryRequest(BaseModel):
    userId: str
    profile: dict[str, Any] = Field(default_factory=dict)


class PlannerSignal(BaseModel):
    destination: str
    note: str
    severity: Literal["info", "warning", "critical"] = "info"


class RefinementRequest(BaseModel):
    plan: dict[str, Any]
    message: str

