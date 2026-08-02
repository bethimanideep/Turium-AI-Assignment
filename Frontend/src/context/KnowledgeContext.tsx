import React, { createContext, useContext, useState, useEffect } from 'react';
import type { KnowledgeItem, QueryResponse, SourceType, SystemStats } from '../types/inbox';
import { apiService } from '../services/api';

interface Toast {
  id: string;
  type: 'success' | 'error' | 'info';
  text: string;
}

interface KnowledgeContextType {
  items: KnowledgeItem[];
  queries: QueryResponse[];
  activeTab: 'inbox' | 'rag' | 'analytics';
  setActiveTab: (tab: 'inbox' | 'rag' | 'analytics') => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  sourceFilter: 'all' | SourceType;
  setSourceFilter: (filter: 'all' | SourceType) => void;
  selectedItem: KnowledgeItem | null;
  setSelectedItem: (item: KnowledgeItem | null) => void;
  isIngestModalOpen: boolean;
  setIsIngestModalOpen: (open: boolean) => void;
  ingestNote: (title: string, content: string, tags?: string[]) => Promise<void>;
  ingestUrl: (url: string, title?: string, tags?: string[]) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  askQuestion: (query: string) => Promise<QueryResponse>;
  stats: SystemStats;
  toasts: Toast[];
  removeToast: (id: string) => void;
  addToast: (type: 'success' | 'error' | 'info', text: string) => void;
  isLoadingItems: boolean;
  isBackendConnected: boolean;
  refetchItems: () => Promise<void>;
}

const KnowledgeContext = createContext<KnowledgeContextType | undefined>(undefined);

export const KnowledgeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<KnowledgeItem[]>([]);
  const [queries, setQueries] = useState<QueryResponse[]>([]);
  const [activeTab, setActiveTab] = useState<'inbox' | 'rag' | 'analytics'>('inbox');
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceFilter, setSourceFilter] = useState<'all' | SourceType>('all');
  const [selectedItem, setSelectedItem] = useState<KnowledgeItem | null>(null);
  const [isIngestModalOpen, setIsIngestModalOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isLoadingItems, setIsLoadingItems] = useState<boolean>(true);
  const [isBackendConnected, setIsBackendConnected] = useState<boolean>(false);

  // Fetch live items directly from FastAPI Backend (GET /items)
  const refetchItems = async () => {
    setIsLoadingItems(true);
    try {
      const healthy = await apiService.healthCheck();
      setIsBackendConnected(healthy);
      if (healthy) {
        const remoteItems = await apiService.fetchItems();
        setItems(remoteItems || []);
      } else {
        setItems([]);
      }
    } catch (err: any) {
      console.error("Error fetching items from backend:", err);
      setItems([]);
    } finally {
      setIsLoadingItems(false);
    }
  };

  useEffect(() => {
    refetchItems();
  }, []);

  const addToast = (type: 'success' | 'error' | 'info', text: string) => {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, 4);
    setToasts((prev) => [...prev, { id, type, text }]);
    setTimeout(() => {
      removeToast(id);
    }, 4000);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // POST /ingest (Note)
  const ingestNote = async (title: string, content: string, tagsInput: string[] = []) => {
    try {
      const newItem = await apiService.ingestContent('note', content, title, tagsInput);
      setItems((prev) => [newItem, ...prev]);
      addToast('success', `Note "${newItem.title}" saved & embedded into ChromaDB via Google GenAI.`);
    } catch (err: any) {
      addToast('error', `Ingest Error: ${err.message}`);
      throw err;
    }
  };

  // POST /ingest (URL)
  const ingestUrl = async (url: string, titleInput?: string, tagsInput: string[] = []) => {
    try {
      const newItem = await apiService.ingestContent('url', url, titleInput, tagsInput);
      setItems((prev) => [newItem, ...prev]);
      addToast('success', `Web page fetched server-side & embedded into ChromaDB.`);
    } catch (err: any) {
      addToast('error', `URL Fetch Error: ${err.message}`);
      throw err;
    }
  };

  // DELETE /items/{id}
  const deleteItem = async (id: string) => {
    const target = items.find((i) => i.id === id);
    try {
      await apiService.deleteItem(id);
      setItems((prev) => prev.filter((i) => i.id !== id));
      if (selectedItem?.id === id) {
        setSelectedItem(null);
      }
      if (target) {
        addToast('info', `Deleted "${target.title}" from Knowledge Base.`);
      }
    } catch (err: any) {
      addToast('error', `Delete Error: ${err.message}`);
    }
  };

  // POST /query
  const askQuestion = async (queryText: string): Promise<QueryResponse> => {
    try {
      const remoteResponse = await apiService.queryRag(queryText, 3);
      setQueries((prev) => [remoteResponse, ...prev]);
      addToast('success', `RAG answer synthesized by Groq (llama-3.3-70b-versatile).`);
      return remoteResponse;
    } catch (err: any) {
      addToast('error', `RAG Query Error: ${err.message}`);
      throw err;
    }
  };

  const totalNotes = items.filter((i) => i.metadata?.source_type === 'note').length;
  const totalUrls = items.filter((i) => i.metadata?.source_type === 'url').length;
  const totalChunks = items.reduce((acc, item) => acc + (item.chunks?.length || 0), 0);

  const stats: SystemStats = {
    totalItems: items.length,
    totalNotes,
    totalUrls,
    totalChunks,
    totalQueries: queries.length,
    vectorModel: 'gemini-embedding-001 (Google GenAI + ChromaDB)',
    embeddingDimensions: 3072
  };

  return (
    <KnowledgeContext.Provider
      value={{
        items,
        queries,
        activeTab,
        setActiveTab,
        searchQuery,
        setSearchQuery,
        sourceFilter,
        setSourceFilter,
        selectedItem,
        setSelectedItem,
        isIngestModalOpen,
        setIsIngestModalOpen,
        ingestNote,
        ingestUrl,
        deleteItem,
        askQuestion,
        stats,
        toasts,
        removeToast,
        addToast,
        isLoadingItems,
        isBackendConnected,
        refetchItems
      }}
    >
      {children}
    </KnowledgeContext.Provider>
  );
};

export const useKnowledge = () => {
  const context = useContext(KnowledgeContext);
  if (!context) {
    throw new Error('useKnowledge must be used within a KnowledgeProvider');
  }
  return context;
};
