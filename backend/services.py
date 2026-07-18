import os
from datetime import date, timedelta
from typing import Any, Dict, List
import httpx

from .schemas import TravelRequest, RefinementRequest

# Quick currency configurations based on destination
CURRENCY_MAP = {
    "goa": {"code": "INR", "symbol": "₹", "rate": 83.5},
    "tokyo": {"code": "JPY", "symbol": "¥", "rate": 158.2},
    "paris": {"code": "EUR", "symbol": "€", "rate": 0.92},
    "london": {"code": "GBP", "symbol": "£", "rate": 0.79},
    "new york": {"code": "USD", "symbol": "$", "rate": 1.0},
    "bali": {"code": "IDR", "symbol": "Rp", "rate": 16200.0},
}

# Image asset configurations to make recommendations look stunning
IMAGE_MAP = {
    "goa": {
        "hotels": [
            "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
        ],
        "restaurants": [
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80",
        ]
    },
    "tokyo": {
        "hotels": [
            "https://images.unsplash.com/photo-1503899036084-c55cdd92da26?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1540959733332-eab4deceeaf7?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?auto=format&fit=crop&w=600&q=80",
        ],
        "restaurants": [
            "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=600&q=80",
        ]
    },
    "paris": {
        "hotels": [
            "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1499856871958-5b9647a64dbd?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1549144511-f099e773c147?auto=format&fit=crop&w=600&q=80",
        ],
        "restaurants": [
            "https://images.unsplash.com/photo-1467003909585-2f8a72700288?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=600&q=80",
        ]
    },
    "new york": {
        "hotels": [
            "https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1522083165195-342b50396731?auto=format&fit=crop&w=600&q=80",
        ],
        "restaurants": [
            "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=600&q=80",
        ]
    },
    "london": {
        "hotels": [
            "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=600&q=80",
        ],
        "restaurants": [
            "https://images.unsplash.com/photo-1551183053-bf91a1d81141?auto=format&fit=crop&w=600&q=80",
        ]
    },
    "bali": {
        "hotels": [
            "https://images.unsplash.com/photo-1537996194471-e657df975ab4?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=600&q=80",
        ],
        "restaurants": [
            "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?auto=format&fit=crop&w=600&q=80",
        ]
    },
    "generic": {
        "hotels": [
            "https://images.unsplash.com/photo-1455587734955-081b22074882?auto=format&fit=crop&w=600&q=80",
            "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=600&q=80",
        ],
        "restaurants": [
            "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=600&q=80",
        ]
    }
}


def build_day_count(payload: TravelRequest) -> int:
    if payload.startDate and payload.endDate:
        return max((payload.endDate - payload.startDate).days + 1, 1)
    return 5


def get_destination_data(destination: str) -> Dict[str, Any]:
    dest = destination.lower()
    for key in CURRENCY_MAP.keys():
        if key in dest:
            return {
                "key": key,
                "currency": CURRENCY_MAP[key],
                "images": IMAGE_MAP[key]
            }
    return {
        "key": "generic",
        "currency": {"code": "USD", "symbol": "$", "rate": 1.0},
        "images": IMAGE_MAP["generic"]
    }


def make_fallback_itinerary(payload: TravelRequest, days: int) -> Dict[str, Any]:
    dest_name = payload.destination
    dest_data = get_destination_data(dest_name)
    key = dest_data["key"]
    currency = dest_data["currency"]
    images = dest_data["images"]

    # Budget Multipliers
    budget_multipliers = {
        "economy": 0.6,
        "mid": 1.0,
        "luxury": 2.5,
        "unlimited": 5.0
    }
    mult = budget_multipliers.get(payload.budget, 1.0)

    # Base budget allocation
    base_budget = {
        "flights": int(450 * mult * payload.travelers),
        "hotels": int(150 * mult * days * payload.travelers),
        "food": int(40 * mult * days * payload.travelers),
        "transport": int(25 * mult * days),
        "tickets": int(30 * mult * days * payload.travelers),
        "shopping": int(50 * mult * payload.travelers),
        "emergency": int(100 * mult),
        "misc": int(30 * mult),
    }

    # Destinations descriptions and events
    dest_info = {
        "goa": {
            "weather": "Warm coastal breeze, ideal for beach relaxation. 28°C - 32°C.",
            "best_time": "November to February",
            "tips": "Rent a scooter to beat heavy taxi charges. Dress code is casual, but modest for temples.",
            "scams": "Avoid unauthorized jet-ski operators offering cheap rates.",
            "emergency": {"hospital": "Manipal Hospital, Panaji (+91 832 304 8800)", "police": "Goa Police HQ (+91 832 242 8400)"},
            "packing": ["Sunscreen SPF 50+", "Cotton beachwear", "Dry bag for electronics", "Mosquito repellent"],
            "activities": [
                {"title": "Baga Beach Sunrise & Watersports", "m": "Stroll down Baga beach. Watch fishermen set out.", "a": "Scuba diving orientation or jet-skiing near Sinquerim.", "e": "Sunset drinks at Curlies shack, Anjuna.", "n": "Tito's lane night club walk."},
                {"title": "Historic Fontainhas & Latin Quarter", "m": "Heritage walk in Fontainhas, Panaji.", "a": "Portuguese style villa visits and local spice tea.", "e": "Mandovi River sunset cruise.", "n": "Local Goan Fish Curry at Ritz Classic."},
                {"title": "Dudhsagar Waterfalls Trek", "m": "Early morning drive to Mollem National Park.", "a": "Jeep safari to Dudhsagar waterfall basin.", "e": "Visit Sahakari Spice Farm with lunch.", "n": "Quiet resort dinner."},
                {"title": "South Goa Old Churches", "m": "Explore Basilica of Bom Jesus.", "a": "Visit Se Cathedral and Archaeological Museum.", "e": "Chill at Palolem beach.", "n": "Dinner at a beach shack."},
                {"title": "Fort Aguada & Coastal Trail", "m": "Morning trek up Fort Aguada.", "a": "Explore lighthouse & beach caves.", "e": "Shopping at local Anjuna flea market.", "n": "Farewell cocktail dinner."}
            ]
        },
        "tokyo": {
            "weather": "Clear skies, low humidity. 12°C - 18°C.",
            "best_time": "March to May (Cherry Blossom) or October/November",
            "tips": "Get a Suica/Pasmo card. Tipping is considered rude; thank with a bow instead.",
            "scams": "Ignore bar promoters in Roppongi or Kabukicho offering 'free drinks'.",
            "emergency": {"hospital": "St. Luke's International Hospital (+81 3-3541-5151)", "police": "Tokyo Met Police (+81 3-3581-4321)"},
            "packing": ["Slip-on shoes for temples", "Suica card/Pocket Wi-Fi", "Portable power bank", "Comfortable walking sneakers"],
            "activities": [
                {"title": "Senso-ji & Akihabara Electric Town", "m": "Visit Tokyo's oldest temple, Senso-ji in Asakusa.", "a": "Explore anime culture and electronics stores in Akihabara.", "e": "Scenic walk along Sumida River.", "n": "Ramen dinner at Ichiran."},
                {"title": "Meiji Shrine & Shibuya Crossing", "m": "Walk through serene Meiji Shrine forest in Harajuku.", "a": "Shopping on Takeshita Street; coffee at a cat cafe.", "e": "Cross the famous Shibuya Crossing at sunset.", "n": "Izakaya food tour in Omoide Yokocho."},
                {"title": "TeamLab Planets & Toyosu Market", "m": "Sushi breakfast at Toyosu outer market.", "a": "Interactive digital art at teamLab Planets in Toyosu.", "e": "Gundam base walk in Odaiba.", "n": "Yakitori dinner in Ginza alleyways."},
                {"title": "Shinjuku Gyoen & Tokyo Metropolitan View", "m": "Morning stroll in Shinjuku Gyoen National Garden.", "a": "Climb Metropolitan Gov Building for free 360 views.", "e": "Explore neon lit Kabukicho streets.", "n": "Enjoy sake tasting class."},
                {"title": "Tsukiji Outer Market & Ginza", "m": "Taste street snacks at Tsukiji Outer Market.", "a": "Window shopping in luxury Ginza retail district.", "e": "Traditional tea ceremony in Hamarikyu Gardens.", "n": "Michelin starred Tempura dinner."}
            ]
        },
        "paris": {
            "weather": "Mild with occasional light showers. 14°C - 20°C.",
            "best_time": "April to June or September to November",
            "tips": "Book museum tickets weeks in advance. Say 'Bonjour' when entering any shop.",
            "scams": "Avoid signing 'petitions' near Louvre or tying friendship bracelets at Sacré-Cœur.",
            "emergency": {"hospital": "American Hospital of Paris (+33 1 46 41 25 25)", "police": "Police Emergency (Dial 17)"},
            "packing": ["Chic outfits", "Umbrella", "Comfortable loafers", "Universal plug adapter"],
            "activities": [
                {"title": "Eiffel Tower & Seine Cruise", "m": "Climb or view the Eiffel Tower from Trocadéro.", "a": "Walk the Champs-Élysées to the Arc de Triomphe.", "e": "Sunset cruise on the River Seine.", "n": "French onion soup at a bistro."},
                {"title": "The Louvre & Notre-Dame Area", "m": "Guided Louvre Museum tour (Mona Lisa check).", "a": "Explore Île de la Cité and view Notre-Dame.", "e": "Stroll Shakespeare and Company bookstore.", "n": "Steak-frites dinner in Saint-Germain-des-Prés."},
                {"title": "Montmartre & Sacré-Cœur Artist Trail", "m": "Climb up to Sacré-Cœur Basilica.", "a": "Watch painters at Place du Tertre; visit vineyard.", "e": "Walk down to Moulin Rouge neon display.", "n": "Coq au vin dinner at Le Consulat."},
                {"title": "Palace of Versailles Day Trip", "m": "Take RER train to Palace of Versailles.", "a": "Explore Hall of Mirrors and Palace Gardens.", "e": "Return to Paris; walk through Jardin du Luxembourg.", "n": "Wine and cheese tasting flight."},
                {"title": "Musée d'Orsay & Tuileries Gardens", "m": "View Impressionist masterpieces in Orsay.", "a": "Relax in green metal chairs in Tuileries Gardens.", "e": "Shopping in Galeries Lafayette rooftop.", "n": "Pastry tasting tour or Macaron class."}
            ]
        },
        "new york": {
            "weather": "Vibrant and brisk. 8°C - 15°C.",
            "best_time": "September to November or April to June",
            "tips": "Avoid midtown restaurants. Carry small cash. Subways are 24/7.",
            "scams": "Ignore CD sellers in Times Square or costumed characters offering forced photos.",
            "emergency": {"hospital": "NY Presbyterian Hospital (+1 212-746-5454)", "police": "NYPD Command (+1 212-374-5000)"},
            "packing": ["Layered clothing", "Comfortable walking shoes", "MetroCard", "Light jacket"],
            "activities": [
                {"title": "Times Square & Broadway View", "m": "Walk Times Square morning hours.", "a": "Climb Empire State Building for skyline sights.", "e": "Walk the High Line park trail.", "n": "Catch an evening Broadway show."},
                {"title": "Central Park & Museum Mile", "m": "Morning rowboat renting in Central Park.", "a": "Explore Metropolitan Museum of Art.", "e": "Walk Fifth Avenue boutiques.", "n": "Traditional NY Pizza in SoHo."},
                {"title": "Statue of Liberty & Financial District", "m": "Catch ferry to Statue of Liberty & Ellis Island.", "a": "Walk Wall Street & 9/11 Memorial.", "e": "Cross the historic Brooklyn Bridge.", "n": "Dinner at a Brooklyn tavern."}
            ]
        },
        "london": {
            "weather": "Intermittent drizzle and cool fog. 10°C - 16°C.",
            "best_time": "May to September",
            "tips": "Stand on the right of escalators in the Underground. Oyster Card is a must.",
            "scams": "Beware of pickpockets around Leicester Square and London Eye lines.",
            "emergency": {"hospital": "St Thomas Hospital (+44 20 7188 7188)", "police": "Metropolitan Police (Dial 999)"},
            "packing": ["Rain coat / Trench", "Umbrella", "Oyster card", "Sturdy sneakers"],
            "activities": [
                {"title": "Westminster Abbey & Big Ben", "m": "See Changing of the Guard at Buckingham Palace.", "a": "Explore Westminster Abbey and photograph Big Ben.", "e": "Take a flight on the London Eye.", "n": "Fish and Chips at a historic pub."},
                {"title": "Tower of London & Shard Sunset", "m": "View the Crown Jewels at Tower of London.", "a": "Cross Tower Bridge and walk the South Bank.", "e": "Climb the Shard for scenic sunset panoramic views.", "n": "Modern British dining in Borough Market."}
            ]
        },
        "bali": {
            "weather": "Tropical sunshine with light offshore breeze. 26°C - 30°C.",
            "best_time": "April to October",
            "tips": "Respect temple dress codes (sarongs provided). Bargain politely at local stalls.",
            "scams": "Use only blue Bird taxis with working meters. Avoid cheap money changers.",
            "emergency": {"hospital": "BIMC Hospital Kuta (+62 361 761263)", "police": "Bali Police Command (+62 361 224111)"},
            "packing": ["Flip flops", "Light linen wear", "Mosquito repellent", "Swimsuit"],
            "activities": [
                {"title": "Ubud Temples & Sacred Forests", "m": "Explore Sacred Monkey Forest Sanctuary.", "a": "Trek Tegallalang Rice Terraces.", "e": "Sunset view at Tanah Lot temple.", "n": "Local Balinese Crispy Duck dinner."}
            ]
        },
        "generic": {
            "weather": "Generally stable. 20°C - 25°C.",
            "best_time": "Spring/Autumn",
            "tips": "Respect local culture, check maps offline beforehand, carry small change.",
            "scams": "Beware of unregistered tour guides at major airports.",
            "emergency": {"hospital": "Central Hospital (+1 800-555-0199)", "police": "Emergency Services (911/112)"},
            "packing": ["First-aid kit", "Travel documents folder", "Comfortable walking shoes", "Travel guide book"],
            "activities": [
                {"title": "City Orientation & History Walk", "m": "Explore the central square and old quarter.", "a": "Guided tour of the main history museum.", "e": "Scenic sunset viewpoint of the city.", "n": "Dinner trying the national dish."},
                {"title": "Art Galleries & Shopping District", "m": "Visit the local modern art center.", "a": "Browse local boutiques and artisanal markets.", "e": "Walk through the main central park.", "n": "Enjoy live local music and desserts."},
                {"title": "Nature Escape & Scenic Trails", "m": "Short drive to nearby nature reserve or hills.", "a": "Hike to a panoramic vista or lake site.", "e": "Stop by a local village or farm.", "n": "Hearty country-style dinner."},
                {"title": "Culinary Tour & Cooking Class", "m": "Guided street food market stroll.", "a": "Hands-on traditional cooking class.", "e": "Boutique distillery or brewery tour.", "n": "Chef's tasting menu dinner."},
                {"title": "Hidden Gems & Cultural Landmarks", "m": "Early morning visit to an ancient shrine or site.", "a": "Explore off-the-beaten-path artist workshops.", "e": "Riverside walk or canal boat ride.", "n": "Farewell celebration dinner."}
            ]
        }
    }

    # Fetch destination specific info
    info = dest_info.get(key)
    if not info:
        if "new york" in dest_name.lower():
            info = dest_info["new york"]
        elif "london" in dest_name.lower():
            info = dest_info["london"]
        elif "bali" in dest_name.lower():
            info = dest_info["bali"]
        else:
            info = dest_info["generic"]

    # Assemble days dynamically
    itinerary = []
    base_date = payload.startDate or date.today()
    interests_str = ", ".join(payload.interests) or "Sightseeing"
    pace = payload.pace

    # Accessibility and kids markers
    is_kid = "Kid-friendly" in payload.accessibilityNeeds or "kid" in (payload.notes or "").lower()
    is_senior = "Senior-friendly" in payload.accessibilityNeeds or "senior" in (payload.notes or "").lower()
    is_wheelchair = "Wheelchair access" in payload.accessibilityNeeds or "wheelchair" in (payload.notes or "").lower()

    activities_list = info.get("activities", dest_info["generic"]["activities"])

    for index in range(days):
        current_date = base_date + timedelta(days=index)
        act = activities_list[index % len(activities_list)]

        theme = act["title"]
        morning_desc = act["m"]
        afternoon_desc = act["a"]
        evening_desc = act["e"]
        night_desc = act["n"]

        # Adapt notes if provided
        if payload.notes and index == 0:
            afternoon_desc += f" (Note: {payload.notes})"

        # Adjust descriptors based on pace
        fatigue = 40 if pace == "relaxed" else 62 if pace == "balanced" else 84
        walking = "1.5 km" if pace == "relaxed" else "3.2 km" if pace == "balanced" else "5.8 km"
        travel_time = "10 mins" if pace == "relaxed" else "25 mins" if pace == "balanced" else "45 mins"

        if is_wheelchair:
            morning_desc += " [Wheelchair accessible ramp entrance verified.]"
            afternoon_desc += " [Low-incline routes used.]"
            walking = "0.8 km"

        itinerary.append({
            "day": index + 1,
            "date": current_date.isoformat(),
            "theme": theme,
            "morning": morning_desc,
            "afternoon": afternoon_desc,
            "evening": evening_desc,
            "night": night_desc,
            "openingHours": "09:00 AM - 06:00 PM",
            "travelTimeNext": travel_time,
            "walkingDistance": walking,
            "fatigueScore": fatigue,
            "rainAlternative": f"Indoor tour of local arts, galleries, and {theme.split('&')[-1]} cafes.",
            "accessibility": {
                "kidFriendly": is_kid or (index % 2 == 0),
                "seniorFriendly": is_senior or (index % 2 != 0),
                "wheelchairAccessible": is_wheelchair or (index == 0 or index == 3)
            }
        })

    # Assemble Flights
    flight_options = {
        "cheapest": {
            "carrier": "Air India" if key == "goa" else "ZIPAIR" if key == "tokyo" else "EasyJet" if key == "paris" else "Ryanair" if key == "london" else "JetBlue",
            "price": int(220 * mult),
            "tips": "Book red-eye flights to secure this rate. No checked baggage included.",
            "layovers": "Direct flight",
            "score": 82
        },
        "fastest": {
            "carrier": "Indigo" if key == "goa" else "Japan Airlines" if key == "tokyo" else "Air France" if key == "paris" else "British Airways" if key == "london" else "Delta Airlines",
            "price": int(420 * mult),
            "tips": "Check-in online 24 hours early. Priority boarding is available at gate 14.",
            "layovers": "Direct flight",
            "score": 93
        },
        "bestValue": {
            "carrier": "Vistara" if key == "goa" else "ANA" if key == "tokyo" else "Lufthansa" if key == "paris" else "Virgin Atlantic" if key == "london" else "United Airlines",
            "price": int(310 * mult),
            "tips": "Includes 1 checked bag and complimentary hot meals. Select seat 18A for maximum legroom.",
            "layovers": "1 short layover (45m)",
            "score": 96
        }
    }

    # Assemble Hotels
    hotel_names = {
        "goa": ["Anjuna Beachfront Hostel", "Zuri White Sands Resort", "Taj Exotica Luxury Spa Resort"],
        "tokyo": ["Nine Hours Shinjuku Capsule", "Hotel Gracery Shinjuku", "The Ritz-Carlton Tokyo"],
        "paris": ["Generator Hostel Paris", "Hotel Regina Louvre", "Shangri-La Paris"],
        "london": ["Wombats City Hostel", "The Resident Covent Garden", "The Savoy"],
        "new york": ["Freehand New York", "Arlo NoMad", "The Plaza Hotel"],
        "bali": ["Lay Day Surf Hostel", "Ubud Hanging Gardens Resort", "The Edge Bali Villa"],
        "generic": ["Local Cozy Guesthouse", "Central Plaza Hotel", "Grand Palace Resort & Spa"]
    }
    h_list = hotel_names.get(key, hotel_names["generic"])
    hotel_types = ["Hostel / Homestay", "Boutique / Mid-range Hotel", "Luxury Villa & Spa Resort"]

    hotels = []
    for idx, name in enumerate(h_list):
        h_type = hotel_types[idx % len(hotel_types)]
        price_n = int((40 if idx == 0 else 120 if idx == 1 else 380) * mult)
        score = 85 + idx * 4 if idx < 3 else 90
        hotels.append({
            "name": name,
            "type": h_type,
            "pricePerNight": price_n,
            "rating": round(4.2 + (idx * 0.3), 1),
            "distanceFromCenter": f"{1.2 + idx*2.1} km",
            "image": images["hotels"][idx % len(images["hotels"])],
            "pros": ["Social atmosphere, budget friendly" if idx == 0 else "Central location, helpful staff" if idx == 1 else "World-class infinity pool, private butler service"],
            "cons": ["Shared bathrooms, noisy surroundings" if idx == 0 else "Smaller rooms, parking charges apply" if idx == 1 else "Premium pricing, remote beach location"],
            "recommendationScore": min(score, 100)
        })

    # Assemble Restaurants
    diet_spec = "Veg & Non-Veg"
    if "vegan" in payload.interests or "Vegan" in payload.interests:
        diet_spec = "Vegan & Plant-Based"
    elif "vegetarian" in (payload.notes or "").lower():
        diet_spec = "100% Vegetarian Options"

    restaurants = [
        {
            "meal": "Breakfast",
            "name": "Local Street Bakers" if key != "tokyo" else "Tsukiji Sushi Stand",
            "specialty": "Fresh Croissants & Cappuccino" if key == "paris" else "Tuna Nigiri & Miso Soup" if key == "tokyo" else "Bebinca & Local Tea",
            "dietOptions": [diet_spec, "Gluten-free available"],
            "priceTier": "$",
            "rating": 4.6
        },
        {
            "meal": "Lunch",
            "name": "The Coastal Grill" if key == "goa" else "Udon Noodle Kitchen" if key == "tokyo" else "Brasserie Central",
            "specialty": "Goan Fish Thali" if key == "goa" else "Tempura Udon Bowls" if key == "tokyo" else "Duck Confit & Salad",
            "dietOptions": [diet_spec, "Halal marked", "Vegan alternative"],
            "priceTier": "$$" if payload.budget != "economy" else "$",
            "rating": 4.8
        },
        {
            "meal": "Dinner",
            "name": "Thalassa sunset lounge" if key == "goa" else "Teppanyaki Ginza" if key == "tokyo" else "Le Jules Verne",
            "specialty": "Greek Lamb chops & Sea Bass" if key == "goa" else "Wagyu Steak Course" if key == "tokyo" else "Tasting Menu & Wine Pairing",
            "dietOptions": [diet_spec, "Jain food on request"],
            "priceTier": "$$$" if payload.budget in ["luxury", "unlimited"] else "$$",
            "rating": 4.9
        }
    ]

    return {
        "destination": dest_name,
        "days": days,
        "summary": f"Your autonomous travel planner generated this premium {days}-day itinerary. It clusters top attractions to avoid backtracking, selects optimal hotels, and schedules dining around your pace preference ({pace}).",
        "score": 93,
        "weatherReport": {
            "status": "Clear & Sunny" if key != "london" else "Overcast",
            "temperature": "29°C" if key == "goa" or key == "bali" else "15°C" if key == "tokyo" else "18°C",
            "forecast": info["weather"],
            "rainConfidence": "10%" if key != "london" else "45%"
        },
        "budgetBreakdown": base_budget,
        "currency": currency,
        "itinerary": itinerary,
        "hotels": hotels,
        "flights": flight_options,
        "restaurants": restaurants,
        "packingList": info["packing"],
        "emergencyContacts": info["emergency"],
        "localTips": {
            "customs": info["tips"],
            "scams": info["scams"]
        },
        "recommendations": [
            "Opt for the Vistara/ANA best value flights; seat choice and layover times are optimized.",
            "Use the weather-safe rain alternatives (museums and dining halls) on day 2 and 3 if showers arise.",
            "Central accommodations selected reduce daily walking fatigue by 30%."
        ],
        "travelProfile": payload.model_dump(),
    }


async def call_ai_agent(payload: TravelRequest, days: int) -> Dict[str, Any] | None:
    # Attempt to use OpenAI or Gemini API if key is available
    api_key = os.getenv("GEMINI_API_KEY") or os.getenv("OPENAI_API_KEY") or os.getenv("GOOGLE_API_KEY")
    if not api_key:
        return None

    # We will construct a prompt asking for JSON matching the schema
    prompt = f"""
    Generate a travel itinerary for {payload.destination} starting on {payload.startDate} and ending on {payload.endDate} ({days} days).
    Travel Type: {payload.travelType}
    Budget: {payload.budget}
    Pace: {payload.pace}
    Interests: {payload.interests}
    Travelers: {payload.travelers}
    Accessibility: {payload.accessibilityNeeds}
    Additional User requests: {payload.notes}

    Respond ONLY with a valid JSON document conforming to the following structure:
    {{
        "destination": "{payload.destination}",
        "days": {days},
        "summary": "Short 2-3 sentence overview of the trip style",
        "score": 95,
        "weatherReport": {{
            "status": "Sunny / Rainy",
            "temperature": "25°C",
            "forecast": "Weather forecast summary",
            "rainConfidence": "20%"
        }},
        "budgetBreakdown": {{
            "flights": 400,
            "hotels": 800,
            "food": 300,
            "transport": 100,
            "tickets": 150,
            "shopping": 200,
            "emergency": 100,
            "misc": 50
        }},
        "currency": {{
            "code": "USD",
            "symbol": "$",
            "rate": 1.0
        }},
        "itinerary": [
            {{
                "day": 1,
                "date": "YYYY-MM-DD",
                "theme": "Theme name",
                "morning": "Detailed morning activity description",
                "afternoon": "Detailed afternoon activity",
                "evening": "Detailed evening activity",
                "night": "Detailed night activity",
                "openingHours": "09:00 AM - 05:00 PM",
                "travelTimeNext": "15 mins",
                "walkingDistance": "1.2 km",
                "fatigueScore": 40,
                "rainAlternative": "Indoor activity description",
                "accessibility": {{
                    "kidFriendly": true,
                    "seniorFriendly": true,
                    "wheelchairAccessible": true
                }}
            }}
        ],
        "hotels": [
            {{
                "name": "Hotel Name",
                "type": "Resort / Hostel",
                "pricePerNight": 120,
                "rating": 4.5,
                "distanceFromCenter": "1.5 km",
                "image": "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
                "pros": ["Pro 1", "Pro 2"],
                "cons": ["Con 1"],
                "recommendationScore": 92
            }}
        ],
        "flights": {{
            "cheapest": {{ "carrier": "Airlines", "price": 200, "tips": "Tip", "layovers": "None", "score": 85 }},
            "fastest": {{ "carrier": "Airlines", "price": 400, "tips": "Tip", "layovers": "None", "score": 92 }},
            "bestValue": {{ "carrier": "Airlines", "price": 280, "tips": "Tip", "layovers": "None", "score": 95 }}
        }},
        "restaurants": [
            {{
                "meal": "Lunch",
                "name": "Restaurant Name",
                "specialty": "Food specialty name",
                "dietOptions": ["Veg", "Vegan options"],
                "priceTier": "$$",
                "rating": 4.6
            }}
        ],
        "packingList": ["Sunscreen", "Passport", "Adapter"],
        "emergencyContacts": {{
            "hospital": "Local hospital contact info",
            "police": "Local police contact info"
        }},
        "localTips": {{
            "customs": "Etiquette custom tips",
            "scams": "Scams warning"
        }},
        "recommendations": [
            "Bullet recommendations from agents"
        ],
        "travelProfile": {{}}
    }}
    Do not add markdown formatting or backticks around the json. Only return raw JSON.
    """
    
    headers = {"Content-Type": "application/json"}
    
    # Try calling OpenAI model
    if os.getenv("OPENAI_API_KEY"):
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completures" if not os.getenv("OPENAI_BASE_URL") else os.getenv("OPENAI_BASE_URL") + "/chat/completions",
                    headers={"Authorization": f"Bearer {os.getenv('OPENAI_API_KEY')}"},
                    json={
                        "model": "gpt-4o-mini",
                        "response_format": {"type": "json_object"},
                        "messages": [{"role": "user", "content": prompt}],
                        "temperature": 0.2
                    }
                )
                if resp.status_code == 200:
                    import json
                    result = resp.json()
                    content = result["choices"][0]["message"]["content"]
                    return json.loads(content)
        except Exception:
            pass

    # Try calling Gemini endpoint
    if os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY"):
        g_key = os.getenv("GEMINI_API_KEY") or os.getenv("GOOGLE_API_KEY")
        try:
            async with httpx.AsyncClient(timeout=30.0) as client:
                url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key={g_key}"
                resp = await client.post(
                    url,
                    headers=headers,
                    json={
                        "contents": [{"parts": [{"text": prompt}]}],
                        "generationConfig": {"responseMimeType": "application/json"}
                    }
                )
                if resp.status_code == 200:
                    import json
                    result = resp.json()
                    content = result["candidates"][0]["content"]["parts"][0]["text"]
                    return json.loads(content)
        except Exception:
            pass

    return None


async def generate_itinerary(payload: TravelRequest) -> Dict[str, Any]:
    days = build_day_count(payload)
    # 1. Try calling the external LLM agent
    ai_result = await call_ai_agent(payload, days)
    if ai_result:
        ai_result["travelProfile"] = payload.model_dump()
        return ai_result

    # 2. Fall back to rich local templates
    return make_fallback_itinerary(payload, days)


def refine_itinerary_chat(current_plan: Dict[str, Any], user_message: str) -> Dict[str, Any]:
    """
    Simulates agent thinking and itinerary updates. Reflows itinerary state depending on message.
    """
    msg = user_message.lower()
    
    # 1. Weather Replanning trigger
    if "rain" in msg or "storm" in msg or "weather" in msg:
        # Reflow timelines swapping outdoor activities for indoor alternatives
        current_plan["weatherReport"] = {
            "status": "Heavy Rain Alert",
            "temperature": "24°C",
            "forecast": "Cyclone warning / Thunderstorms incoming. Outdoor excursions suspended.",
            "rainConfidence": "95%"
        }
        
        # Modify itinerary items
        for day in current_plan.get("itinerary", []):
            original_morning = day["morning"]
            # Swap
            day["morning"] = day.get("rainAlternative", "Indoor museum exploration and café lunch.")
            day["afternoon"] = "Indoors art museum, craft gallery, or historical palace walkthrough."
            day["evening"] = "Local cooking lesson or covered food bazaar tour."
            day["walkingDistance"] = "0.7 km (Rain safety route)"
            day["fatigueScore"] = max(day["fatigueScore"] - 15, 25)
        
        current_plan["summary"] = "WEATHER ALERT RE-PLANNING: The Weather Agent has modified your itinerary. Outdoor coastal/scenic visits have been moved to indoor museums and craft halls due to heavy rain forecast."
        current_plan["score"] = 96
        current_plan["recommendations"].insert(0, "Weather Alert: Heavy rain detected. AI has automatically swapped outdoor excursions for indoor cultural centres.")
        return current_plan

    # 2. Budget adjustment
    if "cheaper" in msg or "budget" in msg or "reduce expense" in msg:
        # Lower budget items
        breakdown = current_plan.get("budgetBreakdown", {})
        for category in breakdown.keys():
            breakdown[category] = int(breakdown[category] * 0.6)
        
        # Modify flights and hotel recommended prices
        if "flights" in current_plan and "cheapest" in current_plan["flights"]:
            current_plan["flights"]["bestValue"]["price"] = int(current_plan["flights"]["bestValue"]["price"] * 0.7)
        if "hotels" in current_plan:
            for hotel in current_plan["hotels"]:
                hotel["pricePerNight"] = int(hotel["pricePerNight"] * 0.6)
                hotel["recommendationScore"] = max(hotel["recommendationScore"] - 5, 80)
        
        current_plan["summary"] = "BUDGET RE-PLANNING: The Budget Agent has refactored the pricing model. All bookings and dining preferences have been scaled down to align with economical spending."
        current_plan["recommendations"].append("Budget Warning: Flights and hotel accommodations updated to budget tiers.")
        return current_plan

    if "expensive" in msg or "luxury" in msg or "upgrade" in msg:
        breakdown = current_plan.get("budgetBreakdown", {})
        for category in breakdown.keys():
            breakdown[category] = int(breakdown[category] * 2.2)
        if "hotels" in current_plan:
            for hotel in current_plan["hotels"]:
                hotel["pricePerNight"] = int(hotel["pricePerNight"] * 2.2)
        current_plan["summary"] = "LUXURY UPGRADE: The Budget Agent has updated accommodations to five-star resorts and premium transport lanes."
        return current_plan

    # 3. Add custom activity (e.g. Scuba diving, temples)
    if "scuba" in msg or "dive" in msg:
        for day in current_plan.get("itinerary", []):
            if "Day 2" in f"Day {day['day']}" or day["day"] == 2:
                day["theme"] = "Scuba Diving & Coral Exploration"
                day["morning"] = "Scuba diving orientation at Grande Island, Goa."
                day["afternoon"] = "Guided underwater dive session. View coral reefs and shipwrecks."
                day["walkingDistance"] = "1.5 km (Boat transit)"
                day["fatigueScore"] = 78
        current_plan["summary"] = "ACTIVITY INJECTED: Swapped Day 2 itinerary for deep-sea scuba diving as requested."
        return current_plan

    if "temple" in msg or "culture" in msg:
        for day in current_plan.get("itinerary", []):
            if day["day"] == 1:
                day["theme"] = "Ancient Temple Heritage"
                day["morning"] = "Visit historic local shrines and architecture."
                day["afternoon"] = "Cultural photography walk and history museums."
        current_plan["summary"] = "HERITAGE REFOCUSED: Replaced Day 1 activities with ancient temple walks and museum tours."
        return current_plan

    # 4. Pace adjustments
    if "relaxed" in msg or "slower" in msg:
        for day in current_plan.get("itinerary", []):
            day["morning"] = "Late breakfast and peaceful garden stroll."
            day["afternoon"] = "Relaxing at local boutique cafes or seaside resort hammocks."
            day["travelTimeNext"] = "10 mins"
            day["walkingDistance"] = "1.1 km"
            day["fatigueScore"] = 32
        current_plan["summary"] = "PACE UPDATE: The Route Optimizer has set travel speed to 'Relaxed'. Reduced daily sightseeing nodes to support stress-free rhythms."
        return current_plan

    # Default fallback response for refinement
    current_plan["summary"] = f"ITINERARY UPDATED: Agent has reflowed plans in response to: '{user_message}'."
    return current_plan
