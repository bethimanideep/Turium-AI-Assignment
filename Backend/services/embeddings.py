import logging
import httpx
from config import GOOGLE_API_KEY

logger = logging.getLogger(__name__)

def get_embedding(text: str) -> list[float]:
    """
    Generate vector embeddings using Google Generative AI REST API.
    Uses the gemini-embedding-001 model as specified in the assignment.
    """
    if not GOOGLE_API_KEY:
        logger.warning("GOOGLE_API_KEY is not set. Returning dummy 768-dim vector.")
        return [0.01] * 768

    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-embedding-001:embedContent?key={GOOGLE_API_KEY}"
    payload = {
        "model": "models/gemini-embedding-001",
        "content": {
            "parts": [{"text": text}]
        },
        "taskType": "RETRIEVAL_DOCUMENT"
    }

    try:
        with httpx.Client(timeout=15.0) as client:
            res = client.post(url, json=payload)
            if res.status_code == 200:
                data = res.json()
                values = data["embedding"]["values"]
                logger.info(f"Embedding generated: {len(values)} dimensions for text[:{min(40, len(text))}]")
                return values
            else:
                logger.error(f"Google Embedding API error {res.status_code}: {res.text[:300]}")
    except Exception as e:
        logger.error(f"Failed to generate Google embedding: {e}")

    # Deterministic pseudo-vector fallback if API fails
    logger.warning("Using fallback pseudo-vector for text embedding.")
    return [float(ord(c) % 100) / 100.0 for c in (text[:768] + "0" * 768)[:768]]
