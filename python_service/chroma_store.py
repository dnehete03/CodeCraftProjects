import logging
import os
from typing import List, Dict, Any, Optional
from config import config
from embedding_engine import embedding_engine

logger = logging.getLogger(__name__)

class ChromaStore:
    def __init__(self):
        self.client = None
        self.collection = None
        self._init_chroma()

    def _init_chroma(self):
        try:
            import chromadb
            from chromadb.config import Settings
            
            os.makedirs(config.CHROMA_PERSIST_DIR, exist_ok=True)
            self.client = chromadb.PersistentClient(path=config.CHROMA_PERSIST_DIR)
            self.collection = self.client.get_or_create_collection(
                name=config.COLLECTION_NAME,
                metadata={"hnsw:space": "cosine"}
            )
            logger.info(f"ChromaDB initialized with collection: {config.COLLECTION_NAME}")
        except Exception as e:
            logger.error(f"Failed to initialize ChromaDB ({str(e)}). Fallback in-memory store will be used.")
            self.memory_documents = []

    def add_documents(self, documents: List[Dict[str, Any]]) -> bool:
        """
        documents format:
        [
            {
                "id": "doc_123",
                "content": "...",
                "metadata": {"title": "...", "source": "...", "category": "..."}
            }
        ]
        """
        if not documents:
            return True

        ids = [doc["id"] for doc in documents]
        texts = [doc["content"] for doc in documents]
        metadatas = [doc.get("metadata", {}) for doc in documents]

        embeddings = embedding_engine.generate_batch_embeddings(texts)

        if self.collection:
            try:
                self.collection.upsert(
                    ids=ids,
                    embeddings=embeddings,
                    documents=texts,
                    metadatas=metadatas
                )
                logger.info(f"Upserted {len(documents)} documents to ChromaDB.")
                return True
            except Exception as e:
                logger.error(f"ChromaDB upsert error: {str(e)}")
                return False
        else:
            for doc, emb in zip(documents, embeddings):
                doc["embedding"] = emb
                self.memory_documents.append(doc)
            return True

    def query(self, query_text: str, top_k: int = 5, category: Optional[str] = None) -> List[Dict[str, Any]]:
        query_embedding = embedding_engine.generate_embedding(query_text)

        if self.collection:
            try:
                where_clause = {"category": category} if category else None
                results = self.collection.query(
                    query_embeddings=[query_embedding],
                    n_results=top_k,
                    where=where_clause
                )

                formatted = []
                if results and "documents" in results and results["documents"]:
                    docs = results["documents"][0]
                    metas = results["metadatas"][0] if "metadatas" in results else [{}] * len(docs)
                    ids = results["ids"][0] if "ids" in results else [""] * len(docs)
                    distances = results["distances"][0] if "distances" in results and results["distances"] else [0.0] * len(docs)

                    for d_id, doc, meta, dist in zip(ids, docs, metas, distances):
                        formatted.append({
                            "id": d_id,
                            "content": doc,
                            "metadata": meta,
                            "score": 1.0 - float(dist) if dist is not None else 0.8
                        })
                return formatted
            except Exception as e:
                logger.error(f"ChromaDB query error: {str(e)}")

        # Fallback memory query
        return []

    def get_stats(self) -> Dict[str, Any]:
        if self.collection:
            try:
                count = self.collection.count()
                return {
                    "provider": "ChromaDB Persistent",
                    "persist_dir": config.CHROMA_PERSIST_DIR,
                    "collection": config.COLLECTION_NAME,
                    "total_documents": count
                }
            except Exception as e:
                return {"error": str(e)}
        return {"provider": "Memory Fallback", "total_documents": len(getattr(self, 'memory_documents', []))}

chroma_store = ChromaStore()
