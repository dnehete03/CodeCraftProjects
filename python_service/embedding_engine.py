import logging
import os
from typing import List
from config import config

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmbeddingEngine:
    def __init__(self):
        self.model = None
        self._load_model()

    def _load_model(self):
        if os.getenv("DISABLE_LOCAL_EMBEDDINGS", "false").lower() == "true":
            logger.info("Local SentenceTransformer disabled. Using fallback embeddings.")
            return

        try:
            from sentence_transformers import SentenceTransformer
            logger.info(f"Loading SentenceTransformer model: {config.EMBEDDING_MODEL}")
            self.model = SentenceTransformer(config.EMBEDDING_MODEL)
            logger.info("SentenceTransformer model loaded successfully.")
        except Exception as e:
            logger.warning(f"Could not load SentenceTransformer locally ({str(e)}). Falling back to hash/API embeddings.")
            self.model = None

    def generate_embedding(self, text: str) -> List[float]:
        if not text or not text.strip():
            return [0.0] * 384

        if self.model:
            try:
                embedding = self.model.encode(text, convert_to_numpy=True)
                return embedding.tolist()
            except Exception as e:
                logger.error(f"Error encoding with SentenceTransformer: {str(e)}")

        import math
        vec = [0.0] * 384
        for i, char in enumerate(text[:384]):
            idx = (i + ord(char)) % 384
            vec[idx] += math.sin(ord(char) * (i + 1))
        norm = math.sqrt(sum(x * x for x in vec)) or 1.0
        return [x / norm for x in vec]

    def generate_batch_embeddings(self, texts: List[str]) -> List[List[float]]:
        return [self.generate_embedding(t) for t in texts]

embedding_engine = EmbeddingEngine()
