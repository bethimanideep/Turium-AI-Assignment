import json
import logging
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, status

from schemas import ItemResponse, MetadataSchema, ChunkSchema
from db import items_collection, chunks_collection

logger = logging.getLogger(__name__)
router = APIRouter(tags=["Items"])

@router.get("/items", response_model=List[ItemResponse])
async def list_items(
    source_type: Optional[str] = Query(None, description="Filter by 'note' or 'url'"),
    limit: int = Query(50, ge=1, le=200)
):
    """
    GET /items:
    Retrieve all ingested items stored in persistent ChromaDB.
    """
    results = items_collection.get(include=["documents", "metadatas"])
    items: List[ItemResponse] = []

    if results and results.get("ids"):
        ids = results["ids"]
        docs = results["documents"]
        metas = results["metadatas"]

        for i in range(len(ids)):
            item_id = ids[i]
            raw_content = docs[i]
            meta = metas[i]

            try:
                metadata_dict = json.loads(meta.get("metadata_json", "{}"))
                chunks_list = json.loads(meta.get("chunks_json", "[]"))

                # Filter by source_type if specified
                if source_type and metadata_dict.get("source_type", "").lower() != source_type.lower():
                    continue

                item_obj = ItemResponse(
                    id=item_id,
                    title=meta.get("title", "Untitled"),
                    raw_content=raw_content,
                    metadata=MetadataSchema(**metadata_dict),
                    chunks=[ChunkSchema(**c) for c in chunks_list]
                )
                items.append(item_obj)
            except Exception as e:
                logger.error(f"Error parsing item {item_id}: {e}")

    # Return items sorted by timestamp descending
    items.sort(key=lambda x: x.metadata.timestamp, reverse=True)
    return items[:limit]

@router.get("/items/{item_id}", response_model=ItemResponse)
async def get_item(item_id: str):
    """GET /items/{item_id}: Fetch specific item details."""
    res = items_collection.get(ids=[item_id], include=["documents", "metadatas"])
    if not res or not res.get("ids"):
        raise HTTPException(status_code=404, detail="Item not found")

    meta = res["metadatas"][0]
    metadata_dict = json.loads(meta.get("metadata_json", "{}"))
    chunks_list = json.loads(meta.get("chunks_json", "[]"))

    return ItemResponse(
        id=item_id,
        title=meta.get("title", "Untitled"),
        raw_content=res["documents"][0],
        metadata=MetadataSchema(**metadata_dict),
        chunks=[ChunkSchema(**c) for c in chunks_list]
    )

@router.delete("/items/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_item(item_id: str):
    """DELETE /items/{item_id}: Remove item and associated vector chunks."""
    items_collection.delete(ids=[item_id])

    # Delete related vector chunks
    chunks_res = chunks_collection.get(where={"item_id": item_id})
    if chunks_res and chunks_res.get("ids"):
        chunks_collection.delete(ids=chunks_res["ids"])

    logger.info(f"Deleted item {item_id} and its vector chunks.")
    return None
