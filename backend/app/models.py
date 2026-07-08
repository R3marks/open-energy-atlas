from typing import Literal

from pydantic import BaseModel, Field, HttpUrl


class Source(BaseModel):
    id: str
    title: str
    publisher: str
    url: HttpUrl
    accessed_at: str
    notes: str | None = None


class EnergyMetric(BaseModel):
    id: str
    name: str
    value: float
    unit: str
    year: int
    geography: str
    category: Literal["demand", "supply", "mix", "price", "emissions", "capacity"]
    source_ids: list[str] = Field(default_factory=list)
    uncertainty: Literal["low", "medium", "high"] = "medium"
    notes: str | None = None


class EnergyResource(BaseModel):
    id: str
    name: str
    resource_type: Literal["solar", "wind", "nuclear", "hydro", "tide", "geothermal", "fossil", "abstract"]
    theoretical_power_tw: float | None = None
    technical_power_tw: float | None = None
    practical_notes: str
    geography: str
    source_ids: list[str] = Field(default_factory=list)
    uncertainty: Literal["low", "medium", "high"] = "high"


class GeoEnergyFeature(BaseModel):
    id: str
    name: str
    feature_type: Literal["country", "region", "resource", "site", "orbit"]
    latitude: float
    longitude: float
    radius_km: float = 250
    color: str = "#22c55e"
    metric_ids: list[str] = Field(default_factory=list)
    resource_ids: list[str] = Field(default_factory=list)
    description: str
    learning_marker_ids: list[str] = Field(default_factory=list)


class LearningMarker(BaseModel):
    id: str
    title: str
    concept: str
    summary: str
    status: Literal["active", "learned"] = "active"
    anchors: list[str] = Field(default_factory=list)


class AtlasOverview(BaseModel):
    sources: list[Source]
    metrics: list[EnergyMetric]
    resources: list[EnergyResource]
    features: list[GeoEnergyFeature]
    learning_markers: list[LearningMarker]
