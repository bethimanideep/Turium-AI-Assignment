export type SourceType = 'note' | 'url';

export interface Chunk {
  id: string;
  text: string;
  chunk_index: number;
  total_chunks: number;
}

export interface Metadata {
  timestamp: string;
  source_type: SourceType;
  domain?: string;
  char_count: number;
  title: string;
  tags: string[];
}

export interface KnowledgeItem {
  id: string;
  raw_content: string;
  title: string;
  metadata: Metadata;
  chunks: Chunk[];
}

export interface Citation {
  item_id: string;
  item_title: string;
  source_type: SourceType;
  snippet: string;
  score: number;
  chunk_index: number;
}

export interface QueryResponse {
  id: string;
  query: string;
  answer: string;
  thinking_time_ms: number;
  citations: Citation[];
  created_at: string;
}

export interface SystemStats {
  totalItems: number;
  totalNotes: number;
  totalUrls: number;
  totalChunks: number;
  totalQueries: number;
  vectorModel: string;
  embeddingDimensions: number;
}
