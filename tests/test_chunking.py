from app.services.documents import _chunk_text


def test_chunk_text_splits_large_text() -> None:
    chunks = _chunk_text("risk " * 400, chunk_size=100)

    assert len(chunks) > 1
    assert all(len(chunk) <= 100 for chunk in chunks)
