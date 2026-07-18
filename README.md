# SmartTrip AI

SmartTrip AI is a premium travel planning platform scaffold built as a full-stack monorepo:

- `frontend/`: Next.js 15, React 19, TypeScript, Tailwind CSS, Framer Motion
- `backend/`: FastAPI runtime with optional LangGraph agent stack for orchestration, itinerary, and budget APIs

## What is included

- Cinematic landing page with premium travel-product styling
- Conversational itinerary wizard UX
- FastAPI backend with health, plan, memory, and notifications endpoints
- Agent workflow scaffold for destination, weather, budget, route, hotel, and packing logic

## Run locally

Install dependencies in each package, then run the apps separately.

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

If you want the optional agent stack, install `requirements-agent.txt` in the same environment.

### Root helper script

From the repo root:

```bash
npm install
npm run dev
```

This expects `frontend` dependencies to be installed already and `uvicorn` available in the active Python environment.

## Architecture

- The frontend is optimized for a premium product feel with animated glass panels, strong typography, and motion-first interactions.
- The backend exposes a deterministic scaffold now, while the module structure is ready to expand into a LangGraph multi-agent system.
- The data model is shaped around persistent traveler memory, itinerary generation, budgets, alerts, and recommendations.
