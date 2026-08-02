import logging
from fastapi import APIRouter, HTTPException, status

from schemas import QueryRequest, QueryResponse, CitationSchema
from services.rag import ask_rag_pipeline

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Query"])

@router.post("/query", response_model=QueryResponse)
async def query_rag(payload: QueryRequest):
    """
    POST /query:
    Executes the full RAG pipeline:
    1. Embed query via Google GenAI
    2. Retrieve top-k matching chunks from ChromaDB
    3. Synthesize answer via Groq LLM (llama-3.3-70b-versatile)
    4. Return answer + cited source snippets with similarity confidence
    """
    if not payload.query.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Query cannot be empty."
        )

    try:
        result = ask_rag_pipeline(
            query=payload.query.strip(),
            top_k=payload.top_k or 3
        )

        return QueryResponse(
            id=result["id"],
            query=result["query"],
            answer=result["answer"],
            thinking_time_ms=result["thinking_time_ms"],
            citations=[CitationSchema(**c) for c in result["citations"]],
            created_at=result["created_at"]
        )
    except Exception as e:
        logger.error(f"RAG pipeline error: {e}", exc_info=True)
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"RAG pipeline execution failed: {str(e)}"
        )
