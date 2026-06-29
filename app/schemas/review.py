from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.models.review import ReviewStatus, RiskSeverity


class ReviewCreate(BaseModel):
    document_id: UUID


class SourceAttributionRead(BaseModel):
    id: UUID
    document_chunk_id: UUID
    quote: str
    source_metadata: dict

    model_config = {"from_attributes": True}


class RiskFindingRead(BaseModel):
    id: UUID
    category: str
    severity: RiskSeverity
    explanation: str
    recommendation: str
    confidence: str
    sources: list[SourceAttributionRead] = []

    model_config = {"from_attributes": True}


class ReviewRead(BaseModel):
    id: UUID
    document_id: UUID
    status: ReviewStatus
    review_metadata: dict
    created_at: datetime
    completed_at: datetime | None
    findings: list[RiskFindingRead] = []

    model_config = {"from_attributes": True}
