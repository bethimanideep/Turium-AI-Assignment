import { useState, useEffect } from 'react';
import { KnowledgeProvider, useKnowledge } from './context/KnowledgeContext';
import { Navbar } from './components/Navbar';
import { AskInterface } from './components/AskInterface';
import { ItemList } from './components/ItemList';
import { QueryHistory } from './components/QueryHistory';
import { IngestModal } from './components/IngestModal';
import { ItemDetailModal } from './components/ItemDetailModal';
import { ToastContainer } from './components/ToastContainer';
import { Database } from 'lucide-react';
import type { QueryResponse } from './types/inbox';

function MainContent() {
  const { queries } = useKnowledge();
  const [currentResponse, setCurrentResponse] = useState<QueryResponse | null>(null);

  // Sync initial currentResponse when queries load
  useEffect(() => {
    if (!currentResponse && queries.length > 0) {
      setCurrentResponse(queries[0]);
    }
  }, [queries, currentResponse]);

  return (
    <main className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-10">
        {/* 1. TOP HERO: Ask RAG Assistant (Q&A Input + Answer & Cited Snippets) */}
        <AskInterface
          currentResponse={currentResponse}
          setCurrentResponse={setCurrentResponse}
        />

        {/* 2. MIDDLE SECTION: Saved Knowledge Base Feed (Saved Items, Filters, Search) */}
        <section className="space-y-5 pt-8 border-t border-slate-800/80">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg sm:text-xl font-extrabold text-white tracking-tight">
                  Saved Knowledge Base
                </h2>
                <span className="px-2.5 py-0.5 text-[10px] font-bold bg-sky-950/80 text-sky-400 border border-sky-800 rounded-full flex items-center gap-1">
                  <Database className="w-3 h-3 text-sky-400" />
                  ChromaDB Index
                </span>
              </div>
              <p className="text-xs text-slate-400 font-medium mt-0.5">
                Ingested plain text notes &amp; server-fetched web URLs vectorized with 3072-dim embeddings
              </p>
            </div>
          </div>

          <ItemList />
        </section>

        {/* 3. BOTTOM SECTION: Recent Query History */}
        <QueryHistory
          currentResponse={currentResponse}
          onSelectQuery={(q) => {
            setCurrentResponse(q);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
        />
      </div>
    </main>
  );
}

export function App() {
  return (
    <KnowledgeProvider>
      <div className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col antialiased selection:bg-blue-500/20 selection:text-sky-400">
        {/* Top Header */}
        <Navbar />

        {/* Main Production Viewport */}
        <MainContent />

        {/* Modals & Toast Feedback Overlays */}
        <IngestModal />
        <ItemDetailModal />
        <ToastContainer />
      </div>
    </KnowledgeProvider>
  );
}

export default App;
