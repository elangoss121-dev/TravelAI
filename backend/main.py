from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .routers import router

app = FastAPI(
    title="SmartTrip AI API",
    description="Autonomous Multi-Agent Travel Planning & Dynamic Itinerary Optimization System",
    version="0.1.0"
)

# Robust CORS configurations to connect to localhost frontend ports
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include core travel agent routes
app.include_router(router)
