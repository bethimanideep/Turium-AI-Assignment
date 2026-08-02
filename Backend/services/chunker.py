import re
from typing import List, Dict
from config import CHUNK_SIZE, CHUNK_OVERLAP

def chunk_text(text: str, target_chunk_size: int = CHUNK_SIZE, overlap: int = CHUNK_OVERLAP) -> List[Dict]:
    """
    Splits text into chunks respecting sentence boundaries with overlap.
    """
    if not text or not text.strip():
        return []

    # Split by sentence boundaries (. ! ?)
    sentences = re.split(r'(?<=[.!?])\s+', text)
    chunks = []
    current_chunk = ""
    chunk_index = 0

    for sentence in sentences:
        if len(current_chunk) + len(sentence) > target_chunk_size and current_chunk:
            chunks.append({
                "chunk_index": chunk_index,
                "text": current_chunk.strip()
            })
            chunk_index += 1

            # Keep last part for overlap
            words = current_chunk.split()
            overlap_words = words[-5:] if len(words) >= 5 else words
            current_chunk = " ".join(overlap_words) + " " + sentence
        else:
            current_chunk = (current_chunk + " " + sentence).strip()

    if current_chunk and current_chunk.strip():
        chunks.append({
            "chunk_index": chunk_index,
            "text": current_chunk.strip()
        })

    total_chunks = len(chunks)
    for c in chunks:
        c["total_chunks"] = total_chunks

    return chunks
