import React from 'react';
import { useKnowledge } from '../context/KnowledgeContext';
import { ItemCard } from './ItemCard';
import { FileText, Link as LinkIcon, Plus, Inbox, Filter, Loader2, RefreshCw } from 'lucide-react';

export const ItemList: React.FC = () => {
  const {
    items,
    searchQuery,
    sourceFilter,
    setSourceFilter,
    setIsIngestModalOpen,
    isLoadingItems,
    refetchItems
  } = useKnowledge();

  const filteredItems = items.filter((item) => {
    const matchesSource =
      sourceFilter === 'all' || item.metadata?.source_type === sourceFilter;
    if (!matchesSource) return false;
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    const matchesTitle = item.title?.toLowerCase().includes(q);
    const matchesContent = item.raw_content?.toLowerCase().includes(q);
    const matchesTags = item.metadata?.tags?.some((t) => t.toLowerCase().includes(q));
    return matchesTitle || matchesContent || matchesTags;
  });

  const notesCount = items.filter((i) => i.metadata?.source_type === 'note').length;
  const urlsCount = items.filter((i) => i.metadata?.source_type === 'url').length;

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Filter & Controls Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 sm:p-5 rounded-2xl sm:rounded-3xl apple-card border border-slate-800 bg-slate-900 shadow-xs">
        {/* Source Filter Pills */}
        <div className="flex items-center gap-1.5 flex-wrap">
          <span className="text-[11px] font-bold text-slate-400 flex items-center gap-1 mr-1 shrink-0">
            <Filter className="w-3.5 h-3.5 text-sky-400" />
            <span>Filter:</span>
          </span>

          <button
            onClick={() => setSourceFilter('all')}
            className={`px-3 sm:px-4 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer shadow-2xs ${
              sourceFilter === 'all'
                ? 'bg-[#0071e3] text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            All ({items.length})
          </button>

          <button
            onClick={() => setSourceFilter('note')}
            className={`flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer shadow-2xs ${
              sourceFilter === 'note'
                ? 'bg-[#0071e3] text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Notes ({notesCount})</span>
          </button>

          <button
            onClick={() => setSourceFilter('url')}
            className={`flex items-center gap-1 sm:gap-1.5 px-3 sm:px-4 py-1.5 rounded-full text-[11px] font-bold transition-all cursor-pointer shadow-2xs ${
              sourceFilter === 'url'
                ? 'bg-[#0071e3] text-white shadow-xs'
                : 'text-slate-400 hover:text-white hover:bg-slate-800'
            }`}
          >
            <LinkIcon className="w-3.5 h-3.5" />
            <span>URLs ({urlsCount})</span>
          </button>
        </div>

        {/* Counter & Refresh */}
        <div className="flex items-center gap-3 self-end sm:self-auto">
          <div className="text-[11px] text-slate-400 font-mono font-medium">
            <span className="text-white font-bold">{filteredItems.length}</span> / {items.length}
          </div>
          <button
            onClick={() => refetchItems()}
            title="Refresh Knowledge Index"
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 border border-slate-800 transition-colors cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingItems ? 'animate-spin text-sky-400' : ''}`} />
          </button>
        </div>
      </div>

      {/* Loading Skeleton */}
      {isLoadingItems ? (
        <div className="p-10 sm:p-12 rounded-2xl sm:rounded-3xl apple-card border border-slate-800 bg-slate-900 text-center space-y-3 shadow-xs">
          <Loader2 className="w-8 h-8 text-sky-400 animate-spin mx-auto" />
          <p className="text-xs font-medium text-slate-400">Syncing vector knowledge store...</p>
        </div>
      ) : filteredItems.length > 0 ? (
        /* Grid Feed */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
          {filteredItems.map((item) => (
            <ItemCard key={item.id} item={item} />
          ))}
        </div>
      ) : (
        /* Empty State */
        <div className="p-8 sm:p-14 rounded-2xl sm:rounded-3xl apple-card border border-slate-800 bg-slate-900 text-center space-y-4 shadow-xs">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-sky-950/80 border border-sky-800 mx-auto flex items-center justify-center text-sky-400 shadow-xs">
            <Inbox className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <div className="max-w-xs sm:max-w-md mx-auto space-y-1.5 px-2">
            <h3 className="text-sm sm:text-base font-bold text-white">No Knowledge Items Found</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-medium">
              {searchQuery
                ? `No records matched "${searchQuery}". Try clearing filters.`
                : 'Your RAG Knowledge Base is empty. Ingest text notes or web URLs to start.'}
            </p>
          </div>
          <button
            onClick={() => setIsIngestModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 sm:px-5 py-2.5 text-xs font-bold rounded-full apple-button-primary shadow-sm cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span>Ingest Knowledge Content</span>
          </button>
        </div>
      )}
    </div>
  );
};
