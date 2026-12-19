import logging
from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from config import config
from models import EmbeddingRequest, EmbeddingResponse, BatchDocumentRequest, SearchRequest, RAGQueryRequest
from embedding_engine import embedding_engine
from chroma_store import chroma_store
from rag_chain import rag_chain
from prediction_service import prediction_service
from forecast_service import forecast_service
from analytics_service import analytics_service
from insight_service import insight_service
from report_service import report_service

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="CodeCraft AI RAG Microservice",
    description="FastAPI microservice for ChromaDB vector store, SentenceTransformers embeddings, and RAG context generation",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.get("/health")
def health_check():
    stats = chroma_store.get_stats()
    return {
        "status": "healthy",
        "service": "python-rag-microservice",
        "chroma_stats": stats
    }

@app.post("/embeddings/generate", response_model=EmbeddingResponse)
def generate_embedding(req: EmbeddingRequest):
    vec = embedding_engine.generate_embedding(req.text)
    return EmbeddingResponse(embedding=vec, dimension=len(vec))

@app.post("/embeddings/store")
def store_documents(req: BatchDocumentRequest):
    docs = [doc.dict() for doc in req.documents]
    success = chroma_store.add_documents(docs)
    if not success:
        raise HTTPException(status_code=500, detail="Failed to store documents in ChromaDB")
    return {"status": "success", "count": len(docs)}

@app.post("/search")
def search_vector_db(req: SearchRequest):
    results = chroma_store.query(query_text=req.query, top_k=req.top_k or 5, category=req.category)
    return {"query": req.query, "results": results, "count": len(results)}

@app.post("/rag/query")
def rag_pipeline(req: RAGQueryRequest):
    output = rag_chain.process_query(
        question=req.question,
        role=req.role or "student",
        category=req.category,
        top_k=req.top_k or 5
    )
    return output

@app.post("/analytics/process")
def process_analytics(data: dict = Body(...)):
    retention = analytics_service.calculate_retention(data.get('student_data', {}))
    funnel = analytics_service.process_funnel(data.get('funnel_data', {}))
    anomalies = analytics_service.detect_anomalies(data.get('history_data', {}))
    return {
        "status": "success",
        "retention": retention,
        "funnel": funnel,
        "anomalies": anomalies
    }

@app.post("/analytics/forecast")
def generate_forecast(data: dict = Body(...)):
    res = forecast_service.generate_forecast(data)
    return {
        "status": "success",
        "forecast": res
    }

@app.post("/analytics/predict")
def predict_revenue(data: dict = Body(...)):
    history = data.get('history', [])
    res = prediction_service.predict_revenue(history)
    return {
        "status": "success",
        "prediction": res
    }

@app.post("/analytics/insights")
def generate_insights(data: dict = Body(...)):
    res = insight_service.generate_insights(data)
    return {
        "status": "success",
        "insights": res.get('insights', []),
        "recommendations": res.get('recommendations', []),
        "alerts": res.get('alerts', [])
    }

@app.post("/analytics/report-summary")
def generate_report_summary(data: dict = Body(...)):
    res = report_service.generate_report_summary(data)
    return {
        "status": "success",
        "summary": res
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host=config.HOST, port=config.PORT, reload=True)
