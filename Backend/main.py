import logging
import sys

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from config import GOOGLE_API_KEY, GROQ_API_KEY, GROQ_MODEL
from routers import ingest, items, query

# ─── Structured Logging ─────────────────────────────────────────────────────
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s | %(levelname)-7s | %(name)s | %(message)s",
    datefmt="%Y-%m-%d %H:%M:%S",
    stream=sys.stdout
)
logger = logging.getLogger("turium-backend")

# ─── FastAPI Application ────────────────────────────────────────────────────
app = FastAPI(
    title="Turium AI Knowledge Inbox API",
    description=(
        "Production-style RAG backend for the AI Knowledge Inbox. "
        "Supports content ingestion (notes & URLs), semantic vector search via ChromaDB, "
        "and LLM-powered answer synthesis via Groq."
    ),
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc"
)

# ─── CORS Middleware ─────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─── Register API Routers ───────────────────────────────────────────────────
app.include_router(ingest.router)
app.include_router(items.router)
app.include_router(query.router)

# ─── Root Health Check ──────────────────────────────────────────────────────
@app.get("/", tags=["Health"])
async def health_check():
    """Root health check endpoint."""
    return {
        "status": "healthy",
        "service": "Turium AI Knowledge Inbox API",
        "version": "1.0.0",
        "rag_engine": "active",
        "embedding_model": "gemini-embedding-001 (Google GenAI)",
        "llm_model": GROQ_MODEL,
        "google_api_configured": bool(GOOGLE_API_KEY),
        "groq_api_configured": bool(GROQ_API_KEY)
    }

def sync_unindexed_items():
    """Ensure all items in items_collection have corresponding vector chunks in chunks_collection."""
    try:
        from db import items_collection, chunks_collection
        from services.chunker import chunk_text
        from services.embeddings import get_embedding
        import json

        all_items = items_collection.get(include=["documents", "metadatas"])
        if not all_items or not all_items.get("ids"):
            return

        synced_count = 0
        for i in range(len(all_items["ids"])):
            item_id = all_items["ids"][i]
            raw_text = all_items["documents"][i] or ""
            meta = all_items["metadatas"][i] or {}

            # Check if chunks exist for this item
            existing_chunks = chunks_collection.get(where={"item_id": item_id})
            if not existing_chunks or not existing_chunks.get("ids"):
                if not raw_text.strip():
                    continue

                doc_title = meta.get("title", "Untitled Document")
                source_type = "note"
                try:
                    meta_dict = json.loads(meta.get("metadata_json", "{}"))
                    source_type = meta_dict.get("source_type", "note")
                except Exception:
                    pass

                raw_chunks = chunk_text(raw_text)
                if not raw_chunks:
                    raw_chunks = [{"chunk_index": 0, "text": raw_text[:500], "total_chunks": 1}]

                c_ids, c_embs, c_docs, c_metas = [], [], [], []
                for c in raw_chunks:
                    chk_id = f"chk-{item_id}-{c['chunk_index']}"
                    emb = get_embedding(c["text"])
                    c_ids.append(chk_id)
                    c_embs.append(emb)
                    c_docs.append(c["text"])
                    c_metas.append({
                        "item_id": item_id,
                        "item_title": doc_title,
                        "source_type": source_type,
                        "chunk_index": c["chunk_index"],
                        "timestamp": meta.get("timestamp", "")
                    })

                chunks_collection.upsert(ids=c_ids, embeddings=c_embs, documents=c_docs, metadatas=c_metas)
                synced_count += 1

        if synced_count > 0:
            logger.info(f"  Synced and vectorized {synced_count} un-indexed item(s) into ChromaDB.")
    except Exception as e:
        logger.error(f"Error syncing unindexed items: {e}")

# ─── Startup Event ──────────────────────────────────────────────────────────
@app.on_event("startup")
async def on_startup():
    logger.info("=" * 60)
    logger.info("  Turium AI Knowledge Inbox API starting up...")
    logger.info(f"  Embedding Model : gemini-embedding-001 (Google GenAI)")
    logger.info(f"  LLM Model       : {GROQ_MODEL} (Groq)")
    logger.info(f"  Vector Store    : ChromaDB (persistent, ./chroma_db)")
    logger.info(f"  Google API Key  : {'✓ configured' if GOOGLE_API_KEY else '✗ MISSING'}")
    logger.info(f"  Groq API Key    : {'✓ configured' if GROQ_API_KEY else '✗ MISSING'}")
    sync_unindexed_items()
    logger.info("=" * 60)
