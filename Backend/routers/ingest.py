import json
import uuid
import logging
from datetime import datetime, timezone
from fastapi import APIRouter, HTTPException, status

from schemas import IngestRequest, ItemResponse, MetadataSchema, ChunkSchema
from services.scraper import fetch_url_content
from services.chunker import chunk_text
from services.embeddings import get_embedding
from db import items_collection, chunks_collection

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Ingestion"])

@router.post("/ingest", response_model=ItemResponse, status_code=status.HTTP_201_CREATED)
async def ingest_content(payload: IngestRequest):
    """
    POST /ingest:
    Ingest text notes or server-side fetch URLs, chunk content, generate embeddings, and save to ChromaDB.
    """
    source_type = payload.source_type.lower()
    if source_type not in ["note", "url"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid source_type. Must be 'note' or 'url'."
        )

    raw_text = ""
    doc_title = payload.title or ""
    domain = None

    if source_type == "url":
        url_data = await fetch_url_content(payload.content)
        raw_text = url_data["content"]
        domain = url_data["domain"]
        if not doc_title:
            doc_title = url_data["title"]
    else:
        raw_text = payload.content.strip()
        if not raw_text:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Note content cannot be empty."
            )
        if not doc_title:
            doc_title = raw_text[:40] + ("..." if len(raw_text) > 40 else "")

    item_id = f"item-{uuid.uuid4().hex[:8]}"
    now_iso = datetime.now(timezone.utc).isoformat()
    tags = payload.tags or [source_type.upper(), "User Ingested"]

    # Prepare embeddable text (always embed full content and metadata so vector search & keyword search work reliably)
    embed_text = raw_text.strip()
    is_notice_only = len(embed_text) < 15

    # 1. Chunk content
    raw_chunks = chunk_text(embed_text) if not is_notice_only else []
    chunk_schemas: list[ChunkSchema] = []
    
    # 2. Vectorize chunks & add to ChromaDB
    chunk_ids = []
    chunk_embeddings = []
    chunk_metadatas = []
    chunk_documents = []

    for c in raw_chunks:
        chk_id = f"chk-{item_id}-{c['chunk_index']}"
        chunk_schema = ChunkSchema(
            id=chk_id,
            text=c["text"],
            chunk_index=c["chunk_index"],
            total_chunks=c["total_chunks"]
        )
        chunk_schemas.append(chunk_schema)

        # Embedding vector
        emb = get_embedding(c["text"])

        chunk_ids.append(chk_id)
        chunk_embeddings.append(emb)
        chunk_documents.append(c["text"])
        chunk_metadatas.append({
            "item_id": item_id,
            "item_title": doc_title,
            "source_type": source_type,
            "chunk_index": c["chunk_index"],
            "timestamp": now_iso
        })

    if chunk_ids:
        chunks_collection.upsert(
            ids=chunk_ids,
            embeddings=chunk_embeddings,
            documents=chunk_documents,
            metadatas=chunk_metadatas
        )

    # 3. Store document metadata & item record
    metadata_obj = MetadataSchema(
        timestamp=now_iso,
        source_type=source_type,
        domain=domain,
        char_count=len(raw_text),
        title=doc_title,
        tags=tags
    )

    item_response = ItemResponse(
        id=item_id,
        title=doc_title,
        raw_content=raw_text,
        metadata=metadata_obj,
        chunks=chunk_schemas
    )

    items_collection.upsert(
        ids=[item_id],
        documents=[raw_text],
        metadatas=[{
            "title": doc_title,
            "metadata_json": metadata_obj.model_dump_json(),
            "chunks_json": json.dumps([c.model_dump() for c in chunk_schemas])
        }]
    )

    logger.info(f"Ingested item {item_id} ({source_type}) with {len(chunk_schemas)} chunks.")
    return item_response
