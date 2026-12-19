import pytest
from embedding_engine import embedding_engine

def test_generate_embedding():
    vector = embedding_engine.generate_embedding("React E-Commerce Project")
    assert isinstance(vector, list)
    assert len(vector) > 0

def test_batch_embeddings():
    texts = ["React App", "Express Backend API", "FastAPI AI Engine"]
    vectors = embedding_engine.generate_batch_embeddings(texts)
    assert len(vectors) == 3
    assert len(vectors[0]) == len(vectors[1])
