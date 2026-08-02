import type { KnowledgeItem, QueryResponse, SourceType } from '../types/inbox';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

export const apiService = {
  async healthCheck(): Promise<boolean> {
    try {
      const res = await fetch(`${API_BASE_URL}/`);
      if (res.ok) {
        const data = await res.json();
        return data.status === 'healthy';
      }
      return false;
    } catch {
      return false;
    }
  },

  async fetchItems(sourceType?: SourceType): Promise<KnowledgeItem[]> {
    const url = sourceType ? `${API_BASE_URL}/items?source_type=${sourceType}` : `${API_BASE_URL}/items`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch items: ${res.statusText}`);
    return await res.json();
  },

  async ingestContent(
    sourceType: SourceType,
    content: string,
    title?: string,
    tags?: string[]
  ): Promise<KnowledgeItem> {
    const res = await fetch(`${API_BASE_URL}/ingest`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        source_type: sourceType,
        content,
        title: title || undefined,
        tags: tags || []
      })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `Ingestion failed (${res.status})`);
    }

    return await res.json();
  },

  async deleteItem(itemId: string): Promise<void> {
    const res = await fetch(`${API_BASE_URL}/items/${itemId}`, {
      method: 'DELETE'
    });
    if (!res.ok && res.status !== 404) {
      throw new Error(`Delete failed (${res.status})`);
    }
  },

  async queryRag(query: string, topK: number = 3): Promise<QueryResponse> {
    const res = await fetch(`${API_BASE_URL}/query`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ query, top_k: topK })
    });

    if (!res.ok) {
      const errData = await res.json().catch(() => ({}));
      throw new Error(errData.detail || `RAG Query failed (${res.status})`);
    }

    return await res.json();
  }
};
