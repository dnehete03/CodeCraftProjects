import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    HOST: str = os.getenv("PYTHON_SERVICE_HOST", "0.0.0.0")
    PORT: int = int(os.getenv("PYTHON_SERVICE_PORT", "8000"))
    CHROMA_PERSIST_DIR: str = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")
    COLLECTION_NAME: str = os.getenv("CHROMA_COLLECTION", "codecraft_knowledge_base")
    EMBEDDING_MODEL: str = os.getenv("EMBEDDING_MODEL_NAME", "all-MiniLM-L6-v2")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    AI_PROVIDER: str = os.getenv("AI_PROVIDER", "gemini")

config = Config()
