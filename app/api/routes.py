import uuid

from fastapi import APIRouter, Depends, File, HTTPException, UploadFile, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import get_session
from app.schemas.document import DocumentChunkRead, DocumentRead
from app.schemas.review import ReviewCreate, ReviewRead
from app.services.documents import create_document, get_document, index_document, list_chunks, list_documents
from app.services.reviews import create_review, get_review, list_reviews, run_draft_review

router = APIRouter()


@router.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


@router.post("/documents/upload", response_model=DocumentRead, status_code=status.HTTP_201_CREATED)
async def upload_document(
    file: UploadFile = File(...),
    session: AsyncSession = Depends(get_session),
) -> DocumentRead:
    return await create_document(session, file)


@router.get("/documents", response_model=list[DocumentRead])
async def read_documents(session: AsyncSession = Depends(get_session)) -> list[DocumentRead]:
    return await list_documents(session)


@router.get("/documents/{document_id}", response_model=DocumentRead)
async def read_document(
    document_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
) -> DocumentRead:
    document = await get_document(session, document_id)
    if document is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return document


@router.post("/documents/{document_id}/index", response_model=list[DocumentChunkRead])
async def index_document_endpoint(
    document_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
) -> list[DocumentChunkRead]:
    document = await get_document(session, document_id)
    if document is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return await index_document(session, document)


@router.get("/documents/{document_id}/chunks", response_model=list[DocumentChunkRead])
async def read_document_chunks(
    document_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
) -> list[DocumentChunkRead]:
    document = await get_document(session, document_id)
    if document is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")
    return await list_chunks(session, document_id)


@router.post("/reviews", response_model=ReviewRead, status_code=status.HTTP_201_CREATED)
async def start_review(
    payload: ReviewCreate,
    session: AsyncSession = Depends(get_session),
) -> ReviewRead:
    document = await get_document(session, payload.document_id)
    if document is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Document not found")

    chunks = await list_chunks(session, payload.document_id)
    if not chunks:
        await index_document(session, document)

    review = await create_review(session, payload.document_id)
    return await run_draft_review(session, review)


@router.get("/reviews", response_model=list[ReviewRead])
async def read_reviews(session: AsyncSession = Depends(get_session)) -> list[ReviewRead]:
    return await list_reviews(session)


@router.get("/reviews/{review_id}", response_model=ReviewRead)
async def read_review(
    review_id: uuid.UUID,
    session: AsyncSession = Depends(get_session),
) -> ReviewRead:
    review = await get_review(session, review_id)
    if review is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Review not found")
    return review
