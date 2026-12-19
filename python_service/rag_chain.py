import logging
from typing import List, Dict, Any, Optional
from chroma_store import chroma_store

logger = logging.getLogger(__name__)

class RAGChain:
    def format_prompt(self, question: str, contexts: List[Dict[str, Any]], role: str = "student") -> str:
        context_str = ""
        for i, ctx in enumerate(contexts, 1):
            meta = ctx.get("metadata", {})
            title = meta.get("title", f"Document {i}")
            source = meta.get("source", "Knowledge Base")
            context_str += f"\n--- Source {i}: {title} ({source}) ---\n{ctx['content']}\n"

        system_instruction = (
            "You are CodeCraft Assistant, an intelligent AI Chatbot for CodeCraft Projects Marketplace.\n"
            "Answer the user query accurately using the provided Context and internal platform knowledge.\n"
            "If code snippets are helpful, format them nicely with markdown syntax highlighters.\n"
        )
        if role == "admin":
            system_instruction += " You are operating in ADMIN mode with full analytics and platform control overview context.\n"
        else:
            system_instruction += " You are operating in STUDENT mode. Help with projects, code, setup, policies, and purchases.\n"

        prompt = (
            f"{system_instruction}\n"
            f"=== RETRIEVED CONTEXT ===\n"
            f"{context_str if context_str else 'No specific context retrieved.'}\n\n"
            f"=== USER QUESTION ===\n"
            f"{question}\n\n"
            f"=== ANSWER ==="
        )
        return prompt

    def process_query(self, question: str, role: str = "student", category: Optional[str] = None, top_k: int = 5) -> Dict[str, Any]:
        retrieved_docs = chroma_store.query(query_text=question, top_k=top_k, category=category)
        formatted_prompt = self.format_prompt(question, retrieved_docs, role=role)

        return {
            "question": question,
            "role": role,
            "contexts": retrieved_docs,
            "formatted_prompt": formatted_prompt,
            "sources_count": len(retrieved_docs)
        }

rag_chain = RAGChain()
