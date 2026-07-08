from pathlib import Path

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from backend.app.calculations import ej_per_year_to_average_tw, ej_per_year_to_twh_per_year
from backend.app.models import AtlasOverview
from backend.app.repository import (
    get_features,
    get_learning_markers,
    get_metrics,
    get_resources,
    get_sources,
)

app = FastAPI(
    title="Open Energy Atlas API",
    description="Phase 0 API for cited energy facts, resource features, and order-of-magnitude calculations.",
    version="0.0.1",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "http://127.0.0.1:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

FRONTEND_DIR = Path(__file__).resolve().parents[2] / "frontend"


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.get("/api/sources")
def sources():
    return get_sources()


@app.get("/api/metrics")
def metrics():
    return get_metrics()


@app.get("/api/resources")
def resources():
    return get_resources()


@app.get("/api/features")
def features():
    return get_features()


@app.get("/api/learning-markers")
def learning_markers():
    return get_learning_markers()


@app.get("/api/overview", response_model=AtlasOverview)
def overview() -> AtlasOverview:
    return AtlasOverview(
        sources=get_sources(),
        metrics=get_metrics(),
        resources=get_resources(),
        features=get_features(),
        learning_markers=get_learning_markers(),
    )


@app.get("/api/convert/ej-year/{value}")
def convert_ej_year(value: float) -> dict[str, float]:
    return {
        "ej_per_year": value,
        "twh_per_year": ej_per_year_to_twh_per_year(value),
        "average_tw": ej_per_year_to_average_tw(value),
    }


app.mount("/", StaticFiles(directory=FRONTEND_DIR, html=True), name="frontend")
