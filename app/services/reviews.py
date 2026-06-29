import uuid
from datetime import datetime, timezone

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import selectinload

from app.models.document import DocumentChunk
from app.models.review import ReviewJob, ReviewStatus, RiskFinding, RiskSeverity, SourceAttribution
from app.services.audit import write_audit_log


async def create_review(session: AsyncSession, document_id: uuid.UUID) -> ReviewJob:
    review = ReviewJob(document_id=document_id, status=ReviewStatus.queued)
    session.add(review)
    await session.flush()
    await write_audit_log(
        session,
        action="review.queued",
        entity_type="review",
        entity_id=str(review.id),
        payload={"document_id": str(document_id)},
    )
    await session.commit()
    await session.refresh(review)
    return review


async def get_review(session: AsyncSession, review_id: uuid.UUID) -> ReviewJob | None:
    result = await session.execute(
        select(ReviewJob)
        .options(selectinload(ReviewJob.findings).selectinload(RiskFinding.sources))
        .where(ReviewJob.id == review_id)
    )
    return result.scalar_one_or_none()


async def list_reviews(session: AsyncSession) -> list[ReviewJob]:
    result = await session.execute(
        select(ReviewJob)
        .options(selectinload(ReviewJob.findings).selectinload(RiskFinding.sources))
        .order_by(ReviewJob.created_at.desc())
    )
    return list(result.scalars().all())


async def run_draft_review(session: AsyncSession, review: ReviewJob) -> ReviewJob:
    review.status = ReviewStatus.running
    chunks = await _get_document_chunks(session, review.document_id)

    findings = _draft_findings(chunks)
    for finding_data in findings:
        source_chunk = finding_data.pop("source_chunk")
        finding = RiskFinding(review_id=review.id, **finding_data)
        session.add(finding)
        await session.flush()
        session.add(
            SourceAttribution(
                finding_id=finding.id,
                document_chunk_id=source_chunk.id,
                quote=source_chunk.text[:500],
                source_metadata={
                    "chunk_index": source_chunk.chunk_index,
                    "page_number": source_chunk.page_number,
                    "mode": "draft-placeholder",
                },
            )
        )

    review.status = ReviewStatus.completed
    review.completed_at = datetime.now(timezone.utc)
    review.review_metadata = {
        "mode": "draft-placeholder",
        "finding_count": len(findings),
        "note": "Replace with RAG, vector search, and OpenAI structured review.",
    }
    await write_audit_log(
        session,
        action="review.completed",
        entity_type="review",
        entity_id=str(review.id),
        payload=review.review_metadata,
    )
    await session.commit()
    refreshed = await get_review(session, review.id)
    if refreshed is None:
        raise RuntimeError("Review disappeared after commit")
    return refreshed


async def _get_document_chunks(session: AsyncSession, document_id: uuid.UUID) -> list[DocumentChunk]:
    result = await session.execute(
        select(DocumentChunk)
        .where(DocumentChunk.document_id == document_id)
        .order_by(DocumentChunk.chunk_index)
    )
    return list(result.scalars().all())


def _draft_findings(chunks: list[DocumentChunk]) -> list[dict]:
    if not chunks:
        return []

    joined = " ".join(chunk.text.lower() for chunk in chunks)
    source_chunk = chunks[0]

    if any(term in joined for term in ["liability", "penalty", "breach", "termination", "non-compliance"]):
        severity = RiskSeverity.high
        category = "contractual_risk"
        explanation = "The document contains terms that may indicate elevated compliance or contractual risk."
        recommendation = "Review the highlighted clause with legal or compliance stakeholders and confirm mitigation steps."
    else:
        severity = RiskSeverity.low
        category = "general_review"
        explanation = "No high-risk compliance keywords were detected by the draft rules engine."
        recommendation = "Run the full RAG and LLM review once embeddings and OpenAI integration are configured."

    return [
        {
            "category": category,
            "severity": severity,
            "explanation": explanation,
            "recommendation": recommendation,
            "confidence": "draft",
            "source_chunk": source_chunk,
        }
    ]
