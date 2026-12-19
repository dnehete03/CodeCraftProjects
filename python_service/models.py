from pydantic import BaseModel, Field
from typing import List, Dict, Any, Optional

class EmbeddingRequest(BaseModel):
    text: str

class EmbeddingResponse(BaseModel):
    embedding: List[float]
    dimension: int

class DocumentItem(BaseModel):
    id: str
    content: str
    metadata: Optional[Dict[str, Any]] = {}

class BatchDocumentRequest(BaseModel):
    documents: List[DocumentItem]

class SearchRequest(BaseModel):
    query: str
    top_k: Optional[int] = 5
    category: Optional[str] = None

class RAGQueryRequest(BaseModel):
    question: str
    role: Optional[str] = "student"
    category: Optional[str] = None
    top_k: Optional[int] = 5
