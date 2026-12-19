import pytest
from rag_chain import rag_chain

def test_rag_pipeline_process_query():
    response = rag_chain.process_query(
        question="How do I setup Docker for CodeCraft?",
        role="student"
    )
    assert "question" in response
    assert "formatted_prompt" in response
    assert "contexts" in response
