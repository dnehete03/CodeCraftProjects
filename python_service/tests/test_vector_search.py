import pytest
from chroma_store import chroma_store

def test_chroma_store_operations():
    docs = [
        {
            "id": "test_doc_1",
            "content": "CodeCraft Marketplace supports Node.js and React stack.",
            "metadata": {"category": "Web Development", "source": "test"}
        }
    ]
    upsert_ok = chroma_store.add_documents(docs)
    assert upsert_ok is True

    results = chroma_store.query("Node.js React stack", top_k=1)
    assert isinstance(results, list)

    stats = chroma_store.get_stats()
    assert "provider" in stats or "total_documents" in stats
