# Open Energy Atlas

Phase 0 of a personal energy intuition engine: a tiny full-stack app for comparing human energy use with planetary energy flows.

## What This Is

This is not a polished energy dataset or a finished simulation platform. It is a deliberately small vertical slice:

- JSON seed data with citations
- FastAPI backend with Pydantic validation
- React + TypeScript frontend
- A 3D globe view for energy features
- Embedded learning markers for concepts worth revisiting

## Run The App

```powershell
python -m uvicorn backend.app.main:app --reload --port 8000
```

Open:

- App: http://localhost:8000
- API health: http://localhost:8000/health
- API overview: http://localhost:8000/api/overview
- API docs: http://localhost:8000/docs

The first frontend is a no-build Three.js app served by FastAPI. That keeps phase 0 runnable without a package install and leaves the rendering concepts visible.

## Phase 0 Question

How does available planetary energy compare to the energy civilization actually uses?

The first app should help answer:

- How much energy does the world use today?
- Where does that energy come from?
- How does the UK fit into the picture?
- How large are solar and wind flows compared with human demand?
- Which constraints turn abundant raw energy into scarce useful energy?

## Data Notes

The seed numbers are intentionally approximate and source-linked. They are good enough for order-of-magnitude reasoning, not for policy or investment decisions. Treat every value as a candidate for later replacement by an automated, reproducible data pipeline.
