export type TravelBudget = "economy" | "mid" | "luxury" | "unlimited";
export type TravelType = "solo" | "couple" | "friends" | "family" | "business";
export type TravelPace = "relaxed" | "balanced" | "packed";

export type TravelFormState = {
  destination: string;
  startDate: string;
  endDate: string;
  budget: TravelBudget;
  travelType: TravelType;
  pace: TravelPace;
  interests: string[];
  travelers: number;
  accessibilityNeeds: string[];
  notes: string;
};

export type ItineraryDay = {
  day: number;
  date: string;
  theme: string;
  morning: string;
  afternoon: string;
  evening: string;
  night: string;
  openingHours: string;
  travelTimeNext: string;
  walkingDistance: string;
  fatigueScore: number;
  rainAlternative: string;
  routeAlert?: string;
  transitMethod?: string;
  accessibility: {
    kidFriendly: boolean;
    seniorFriendly: boolean;
    wheelchairAccessible: boolean;
  };
};

export type RecommendedHotel = {
  name: string;
  type: string;
  pricePerNight: number;
  rating: number;
  distanceFromCenter: string;
  image: string;
  pros: string[];
  cons: string[];
  recommendationScore: number;
};

export type RecommendedFlight = {
  carrier: string;
  price: number;
  tips: string;
  layovers: string;
  score: number;
};

export type RecommendedRestaurant = {
  meal: string;
  name: string;
  specialty: string;
  dietOptions: string[];
  priceTier: string;
  rating: number;
};

export type TripPlan = {
  destination: string;
  days: number;
  summary: string;
  score: number;
  weatherReport: {
    status: string;
    temperature: string;
    forecast: string;
    rainConfidence: string;
  };
  budgetBreakdown: Record<string, number>;
  currency: {
    code: string;
    symbol: string;
    rate: number;
  };
  itinerary: ItineraryDay[];
  hotels: RecommendedHotel[];
  flights: Record<string, RecommendedFlight>;
  restaurants: RecommendedRestaurant[];
  packingList: string[];
  emergencyContacts: Record<string, string>;
  localTips: {
    customs: string;
    scams: string;
  };
  recommendations: string[];
  travelProfile: TravelFormState;
};

const API_BASE = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export async function generateTripPlan(payload: Partial<TravelFormState>): Promise<TripPlan> {
  const response = await fetch(`${API_BASE}/api/plan`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error("Trip planning request failed");
  }

  return response.json() as Promise<TripPlan>;
}

export async function refineTripPlan(plan: TripPlan, message: string): Promise<TripPlan> {
  const response = await fetch(`${API_BASE}/api/plan/refine`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ plan, message }),
  });

  if (!response.ok) {
    throw new Error("Trip refinement request failed");
  }

  return response.json() as Promise<TripPlan>;
}

export async function updateMemorySnapshot(userId: string, profile: Record<string, any>): Promise<any> {
  const response = await fetch(`${API_BASE}/api/memory/snapshot`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ userId, profile }),
  });

  if (!response.ok) {
    throw new Error("Memory snapshot update failed");
  }

  return response.json();
}

export function formatCurrency(value: number, symbol = "$", rate = 1.0): string {
  const localVal = value * rate;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: symbol === "₹" ? "INR" : symbol === "¥" ? "JPY" : symbol === "€" ? "EUR" : symbol === "£" ? "GBP" : "USD",
    maximumFractionDigits: 0,
  }).format(localVal);
}
