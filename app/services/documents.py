import shutil
import uuid
from pathlib import Path

from fastapi import UploadFile
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.models.document import Document, DocumentChunk, DocumentStatus
from app.services.audit import write_audit_log


async def create_document(session: AsyncSession, upload: UploadFile) -> Document:
    settings.upload_dir.mkdir(parents=True, exist_ok=True)
    suffix = Path(upload.filename or "document.txt").suffix
    stored_name = f"{uuid.uuid4()}{suffix}"
    storage_path = settings.upload_dir / stored_name

    with storage_path.open("wb") as output:
        shutil.copyfileobj(upload.file, output)

    document = Document(
        filename=upload.filename or stored_name,
        content_type=upload.content_type or "application/octet-stream",
        storage_path=str(storage_path),
        document_metadata={"original_filename": upload.filename},
    )
    session.add(document)
    await session.flush()
    await write_audit_log(
        session,
        action="document.uploaded",
        entity_type="document",
        entity_id=str(document.id),
        payload={"filename": document.filename},
    )
    await session.commit()
    await session.refresh(document)
    return document


async def get_document(session: AsyncSession, document_id: uuid.UUID) -> Document | None:
    return await session.get(Document, document_id)


async def list_documents(session: AsyncSession) -> list[Document]:
    result = await session.execute(select(Document).order_by(Document.created_at.desc()))
    return list(result.scalars().all())


async def index_document(session: AsyncSession, document: Document) -> list[DocumentChunk]:
    path = Path(document.storage_path)
    raw_bytes = path.read_bytes()
    text = raw_bytes.decode("utf-8", errors="ignore").strip()
    if not text:
        text = f"Unable to extract text from {document.filename}. Add PDF parsing in the next implementation pass."

    chunks = [
        DocumentChunk(
            document_id=document.id,
            chunk_index=index,
            text=chunk,
            page_number=None,
            vector_id=f"{document.id}:{index}",
            chunk_metadata={"extractor": "draft-text-decoder"},
        )
        for index, chunk in enumerate(_chunk_text(text), start=1)
    ]

    for chunk in chunks:
        session.add(chunk)

    document.status = DocumentStatus.indexed
    await write_audit_log(
        session,
        action="document.indexed",
        entity_type="document",
        entity_id=str(document.id),
        payload={"chunk_count": len(chunks)},
    )
    await session.commit()
    return chunks


async def list_chunks(session: AsyncSession, document_id: uuid.UUID) -> list[DocumentChunk]:
    result = await session.execute(
        select(DocumentChunk)
        .where(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.chunk_index)
    )
    return list(result.scalars().all())


def _chunk_text(text: str, chunk_size: int = 900) -> list[str]:
    words = text.split()
    chunks: list[str] = []
    current: list[str] = []
    current_size = 0

    for word in words:
        if current and current_size + len(word) + 1 > chunk_size:
            chunks.append(" ".join(current))
            current = []
            current_size = 0
        current.append(word)
        current_size += len(word) + 1

    if current:
        chunks.append(" ".join(current))

    return chunks or [text[:chunk_size]]
