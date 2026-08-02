import time
import uuid
import logging
import json
from datetime import datetime, timezone
from typing import Dict, Any, List
import groq

from config import GROQ_API_KEY, GROQ_MODEL
from db import chunks_collection, items_collection
from services.embeddings import get_embedding

logger = logging.getLogger(__name__)

# Strict cutoff threshold for chunks without explicit keyword matches:
# Cosine distance > 0.28 (similarity < 0.86) without keyword overlap is REJECTED.
MAX_UNMATCHED_DISTANCE_THRESHOLD = 0.28

def ask_rag_pipeline(query: str, top_k: int = 3) -> Dict[str, Any]:
    """
    High-Precision Hybrid RAG Pipeline:
    1. Embeds query & searches vector space in ChromaDB chunks_collection.
    2. Enforces strict relevance validation: chunks must either contain matching query terms
       or have an exceptionally high vector similarity (distance <= 0.28).
    3. Performs hybrid fallback keyword search for direct term hits.
    4. Ranks, deduplicates, and passes relevant citations to Groq LLM.
    """
    start_time = time.perf_counter()
    query_id = f"query-{uuid.uuid4().hex[:8]}"
    query_clean = query.strip()
    query_lower = query_clean.lower()
    query_words = [w for w in query_lower.split() if len(w) >= 3 or len(query_lower) < 3]

    # Step 1: Embed query
    query_embedding = get_embedding(query_clean)

    # Step 2: Vector search in ChromaDB
    total_chunks_count = chunks_collection.count()
    citations: List[Dict[str, Any]] = []
    retrieved_item_ids = set()

    if total_chunks_count > 0:
        results = chunks_collection.query(
            query_embeddings=[query_embedding],
            n_results=min(top_k * 4, total_chunks_count),
            include=["documents", "metadatas", "distances"]
        )

        if results and results.get("documents") and len(results["documents"]) > 0:
            docs = results["documents"][0]
            metas = results["metadatas"][0]
            dists = results["distances"][0] if "distances" in results and results["distances"] else [1.0] * len(docs)

            for i in range(len(docs)):
                dist = dists[i]
                doc_text = docs[i] or ""
                doc_lower = doc_text.lower()
                title = metas[i].get("item_title", "Untitled Document")
                title_lower = title.lower()

                # Keyword match validation
                has_keyword_match = (
                    query_lower in title_lower or
                    query_lower in doc_lower or
                    any(w in title_lower or w in doc_lower for w in query_words)
                )

                # Strict relevance guard:
                # If chunk has NO query keyword overlap AND distance > 0.28, reject it as unrelated.
                if not has_keyword_match and dist > MAX_UNMATCHED_DISTANCE_THRESHOLD:
                    logger.info(f"Filtered out unrelated chunk (distance {dist:.3f} > {MAX_UNMATCHED_DISTANCE_THRESHOLD}) for query: '{query_clean}'")
                    continue

                # Calculate accurate score:
                if has_keyword_match:
                    # High relevance score for direct keyword match (0.90 to 0.98)
                    score = min(0.98, max(0.90, round(1.0 - (dist / 3.0), 2)))
                else:
                    # Pure semantic match score
                    score = round(max(0.0, min(1.0, 1.0 - dist)), 2)

                item_id = metas[i].get("item_id", "unknown")

                citations.append({
                    "item_id": item_id,
                    "item_title": title,
                    "source_type": metas[i].get("source_type", "note"),
                    "snippet": doc_text,
                    "score": score,
                    "chunk_index": int(metas[i].get("chunk_index", 0))
                })
                retrieved_item_ids.add(item_id)

    # Step 3: Hybrid Fallback for direct term hits in items_collection
    all_items_res = items_collection.get(include=["documents", "metadatas"])
    if all_items_res and all_items_res.get("ids"):
        item_ids = all_items_res["ids"]
        item_docs = all_items_res["documents"]
        item_metas = all_items_res["metadatas"]

        for idx in range(len(item_ids)):
            iid = item_ids[idx]
            if iid in retrieved_item_ids:
                continue

            doc_text = item_docs[idx] or ""
            doc_lower = doc_text.lower()
            meta = item_metas[idx] or {}
            title = meta.get("title", "Untitled Document")
            title_lower = title.lower()

            is_match = False
            match_score = 0.85

            if query_lower in title_lower or query_lower in doc_lower:
                is_match = True
                match_score = 0.94
            elif any(w in title_lower or w in doc_lower for w in query_words):
                is_match = True
                match_score = 0.88

            if is_match:
                snippet_text = doc_text[:400] + ("..." if len(doc_text) > 400 else "")
                source_type = "note"
                try:
                    meta_json = json.loads(meta.get("metadata_json", "{}"))
                    source_type = meta_json.get("source_type", "note")
                except Exception:
                    pass

                citations.append({
                    "item_id": iid,
                    "item_title": title,
                    "source_type": source_type,
                    "snippet": snippet_text,
                    "score": match_score,
                    "chunk_index": 0
                })
                retrieved_item_ids.add(iid)

    # Step 4: Deduplicate by item_id (keep highest score per item)
    seen_items: dict = {}
    for c in citations:
        iid = c["item_id"]
        if iid not in seen_items or c["score"] > seen_items[iid]["score"]:
            seen_items[iid] = c

    # Final deduplicated list sorted by score, limited to top_k
    citations = sorted(seen_items.values(), key=lambda c: c["score"], reverse=True)[:top_k]

    # Step 5: LLM Answer Synthesis with Context Guard
    has_relevant_context = len(citations) > 0

    if has_relevant_context:
        context_str = "\n\n".join(
            [f"[Source: {c['item_title']}] {c['snippet']}" for c in citations]
        )
        system_prompt = (
            "You are an accurate, strict AI Knowledge Assistant. Use ONLY the provided retrieved context snippets "
            "from the user's saved notes and URLs to answer their question clearly and concisely. "
            "If the context contains metadata (such as job title, company/site, description, or URL), explain what is found in that context."
        )
        user_prompt = f"User Question: {query_clean}\n\nRetrieved Context:\n{context_str}"
    else:
        system_prompt = "You are an accurate AI Knowledge Assistant."
        user_prompt = (
            f"The user asked: '{query_clean}'.\n"
            "No relevant notes or URLs matching this query were found in their saved Knowledge Base.\n"
            "Politely inform the user that their saved documents do not contain information related to this question."
        )

    answer_text = ""

    if GROQ_API_KEY:
        try:
            client = groq.Groq(api_key=GROQ_API_KEY)
            completion = client.chat.completions.create(
                model=GROQ_MODEL,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                temperature=0.1,
                max_tokens=600
            )
            answer_text = completion.choices[0].message.content.strip()
        except Exception as e:
            logger.error(f"Groq API error: {e}")
            if has_relevant_context:
                answer_text = f"Based on your saved item '{citations[0]['item_title']}': {citations[0]['snippet']}"
            else:
                answer_text = f"No relevant saved notes or URLs found matching '{query}' in your Knowledge Base."
    else:
        if has_relevant_context:
            answer_text = f"Based on your saved item '{citations[0]['item_title']}': {citations[0]['snippet']}"
        else:
            answer_text = f"No relevant saved notes or URLs found matching '{query}' in your Knowledge Base."

    duration_ms = int((time.perf_counter() - start_time) * 1000)

    return {
        "id": query_id,
        "query": query_clean,
        "answer": answer_text,
        "thinking_time_ms": duration_ms,
        "citations": citations,
        "created_at": datetime.now(timezone.utc).isoformat()
    }
