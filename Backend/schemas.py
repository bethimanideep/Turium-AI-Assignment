from pydantic import BaseModel, Field
from typing import List, Optional

class IngestRequest(BaseModel):
    source_type: str = Field(..., description="'note' or 'url'")
    content: str = Field(..., description="Raw text note string OR Web URL string")
    title: Optional[str] = Field(None, description="Optional custom title")
    tags: Optional[List[str]] = Field(default_factory=list, description="List of tags")

class ChunkSchema(BaseModel):
    id: str
    text: str
    chunk_index: int
    total_chunks: int

class MetadataSchema(BaseModel):
    timestamp: str
    source_type: str
    domain: Optional[str] = None
    char_count: int
    title: str
    tags: List[str]

class ItemResponse(BaseModel):
    id: str
    title: str
    raw_content: str
    metadata: MetadataSchema
    chunks: List[ChunkSchema]

class QueryRequest(BaseModel):
    query: str = Field(..., description="User query question")
    top_k: Optional[int] = Field(3, description="Number of top chunks to retrieve")

class CitationSchema(BaseModel):
    item_id: str
    item_title: str
    source_type: str
    snippet: str
    score: float
    chunk_index: int

class QueryResponse(BaseModel):
    id: str
    query: str
    answer: str
    thinking_time_ms: int
    citations: List[CitationSchema]
    created_at: str
