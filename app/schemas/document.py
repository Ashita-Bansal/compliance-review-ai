from datetime import datetime
from uuid import UUID

from pydantic import BaseModel

from app.models.document import DocumentStatus


class DocumentRead(BaseModel):
    id: UUID
    filename: str
    content_type: str
    status: DocumentStatus
    document_metadata: dict
    created_at: datetime

    model_config = {"from_attributes": True}


class DocumentChunkRead(BaseModel):
    id: UUID
    chunk_index: int
    text: str
    page_number: int | None
    vector_id: str | None
    chunk_metadata: dict

    model_config = {"from_attributes": True}
