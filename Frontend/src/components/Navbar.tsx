import React, { useEffect, useRef } from 'react';
import { useKnowledge } from '../context/KnowledgeContext';
import { Sparkles, Plus, Database, Search, X, Command } from 'lucide-react';

export const Navbar: React.FC = () => {
  const {
    setIsIngestModalOpen,
    stats,
    isBackendConnected,
    searchQuery,
    setSearchQuery
  } = useKnowledge();

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Global hotkey ⌘K or / to focus search
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <header className="apple-header-blur border-b border-slate-800/80 sticky top-0 z-30 px-3 sm:px-6 lg:px-8 transition-all">
      <div className="h-14 sm:h-16 flex items-center justify-between gap-2 sm:gap-4 max-w-7xl mx-auto">
        {/* Brand logo & tagline */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <div className="relative group">
            <div className="absolute -inset-0.5 bg-gradient-to-r from-[#0071e3] to-[#818cf8] rounded-xl blur-xs opacity-70 group-hover:opacity-100 transition duration-300"></div>
            <div className="relative w-8 h-8 sm:w-10 sm:h-10 rounded-xl bg-gradient-to-tr from-[#0071e3] to-[#38bdf8] p-0.5 flex items-center justify-center shadow-sm shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[10px] flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5 sm:w-5 sm:h-5 text-sky-400 animate-pulseGlow" />
              </div>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-1.5 sm:gap-2">
              <h1 className="font-extrabold text-sm sm:text-lg tracking-tight text-white">Turium AI</h1>
              <span className="hidden sm:inline px-2 py-0.5 text-[9px] sm:text-[10px] font-bold tracking-wider uppercase hero-gradient-badge text-sky-400 rounded-full shadow-xs">
                Knowledge Core
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium hidden md:block">
              RAG Intelligence &amp; Ingestion System
            </p>
          </div>
        </div>

        {/* Middle Global Search (md+) */}
        <div className="hidden md:flex items-center flex-1 max-w-sm mx-4 relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 pointer-events-none" />
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Search notes, URLs, or tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-16 py-2 text-xs rounded-full apple-input placeholder-slate-500 focus:outline-none shadow-2xs text-white"
          />
          {searchQuery ? (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 p-1 rounded-full hover:bg-slate-800 text-slate-400 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          ) : (
            <kbd className="absolute right-3 px-1.5 py-0.5 text-[10px] font-mono text-slate-400 bg-slate-900 border border-slate-800 rounded flex items-center gap-0.5 pointer-events-none">
              <Command className="w-2.5 h-2.5" /> K
            </kbd>
          )}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          {/* Live Connection & Items Pill */}
          <div className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3 py-1.5 rounded-full bg-slate-900/90 border border-slate-800 text-xs shadow-2xs">
            <span className="relative flex h-2 w-2 shrink-0">
              {isBackendConnected && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              )}
              <span className={`relative inline-flex rounded-full h-2 w-2 ${isBackendConnected ? 'bg-emerald-400' : 'bg-amber-400'}`}></span>
            </span>
            <Database className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-slate-400" />
            <span className="text-slate-300 font-mono font-medium text-[10px] sm:text-[11px]">
              {stats.totalItems} <span className="hidden sm:inline">Items</span>
            </span>
          </div>

          {/* Primary Ingest Button */}
          <button
            onClick={() => setIsIngestModalOpen(true)}
            className="flex items-center gap-1.5 px-3 sm:px-4 py-2 text-xs font-bold rounded-full apple-button-primary shadow-sm active:scale-95 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4 stroke-[2.5]" />
            <span className="hidden sm:inline">Ingest Content</span>
          </button>
        </div>
      </div>

      {/* Mobile Search Row (below md) */}
      <div className="md:hidden pb-3">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Search knowledge base..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-9 py-2 text-xs rounded-full apple-input placeholder-slate-500 focus:outline-none text-white"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 rounded-full hover:bg-slate-800 text-slate-400 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
