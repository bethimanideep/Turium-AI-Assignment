import os
import chromadb
from chromadb.config import Settings
from config import CHROMA_PERSIST_DIR

# Ensure persistent directory exists
os.makedirs(CHROMA_PERSIST_DIR, exist_ok=True)

# Initialize ChromaDB persistent client
chroma_client = chromadb.PersistentClient(
    path=CHROMA_PERSIST_DIR,
    settings=Settings(allow_reset=True, anonymized_telemetry=False)
)

# Collections
# Collection for vector similarity chunk retrieval
chunks_collection = chroma_client.get_or_create_collection(
    name="knowledge_chunks",
    metadata={"hnsw:space": "cosine"}
)

# Collection for document items storage
items_collection = chroma_client.get_or_create_collection(
    name="knowledge_items"
)

def reset_db():
    """Reset database (for testing/cleanup)"""
    chroma_client.reset()
