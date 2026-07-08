import json
from pathlib import Path
from typing import TypeVar

from pydantic import BaseModel

from backend.app.models import (
    EnergyMetric,
    EnergyResource,
    GeoEnergyFeature,
    LearningMarker,
    Source,
)

DATA_DIR = Path(__file__).resolve().parents[1] / "data"
ModelT = TypeVar("ModelT", bound=BaseModel)


def _load_json_file(file_name: str) -> list[dict]:
    path = DATA_DIR / file_name
    with path.open("r", encoding="utf-8") as file:
        return json.load(file)


def _load_models(file_name: str, model: type[ModelT]) -> list[ModelT]:
    return [model.model_validate(item) for item in _load_json_file(file_name)]


def get_sources() -> list[Source]:
    return _load_models("sources.json", Source)


def get_metrics() -> list[EnergyMetric]:
    return _load_models("energy_metrics.json", EnergyMetric)


def get_resources() -> list[EnergyResource]:
    return _load_models("energy_resources.json", EnergyResource)


def get_features() -> list[GeoEnergyFeature]:
    return _load_models("geo_features.json", GeoEnergyFeature)


def get_learning_markers() -> list[LearningMarker]:
    return _load_models("learning_markers.json", LearningMarker)
