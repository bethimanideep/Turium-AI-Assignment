import React, { useState } from 'react';
import { useKnowledge } from '../context/KnowledgeContext';
import { X, FileText, Link as LinkIcon, Layers, Calendar, Copy, Check, Tag, Cpu, Hash } from 'lucide-react';

export const ItemDetailModal: React.FC = () => {
  const { selectedItem, setSelectedItem } = useKnowledge();
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'content' | 'chunks'>('content');

  if (!selectedItem) return null;

  const isUrl = selectedItem.metadata?.source_type === 'url';

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedItem.raw_content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-3xl bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 shrink-0 gap-2">
          <div className="flex items-center gap-2.5 sm:gap-3.5 overflow-hidden min-w-0">
            <span
              className={`p-2 sm:p-2.5 rounded-xl sm:rounded-2xl border shrink-0 ${
                isUrl
                  ? 'bg-sky-950/80 text-sky-400 border-sky-800'
                  : 'bg-blue-950/80 text-blue-400 border-blue-800'
              }`}
            >
              {isUrl ? <LinkIcon className="w-4 h-4 sm:w-5 sm:h-5" /> : <FileText className="w-4 h-4 sm:w-5 sm:h-5" />}
            </span>
            <div className="overflow-hidden min-w-0">
              <h2 className="text-sm sm:text-base font-extrabold text-white truncate">{selectedItem.title}</h2>
              <div className="flex items-center gap-2 text-xs text-slate-400 font-medium mt-0.5">
                <span className="flex items-center gap-1 font-mono text-[10px] sm:text-[11px]">
                  <Calendar className="w-3 h-3 text-slate-500" />
                  {selectedItem.metadata?.timestamp ? new Date(selectedItem.metadata.timestamp).toLocaleDateString() : ''}
                </span>
                <span>•</span>
                <span className="font-mono text-[10px] sm:text-[11px]">{selectedItem.metadata?.char_count || selectedItem.raw_content.length} chars</span>
              </div>
            </div>
          </div>

          <button
            onClick={() => setSelectedItem(null)}
            className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Tab Selector Bar */}
        <div className="px-4 sm:px-6 pt-3 border-b border-slate-800 bg-slate-950/40 flex items-center justify-between shrink-0 gap-2">
          <div className="flex gap-3 sm:gap-4 text-xs font-bold">
            <button
              onClick={() => setActiveTab('content')}
              className={`pb-2.5 sm:pb-3 transition-colors border-b-2 text-[11px] sm:text-xs cursor-pointer ${
                activeTab === 'content'
                  ? 'border-sky-400 text-sky-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              Raw Document
            </button>
            <button
              onClick={() => setActiveTab('chunks')}
              className={`pb-2.5 sm:pb-3 transition-colors border-b-2 flex items-center gap-1.5 text-[11px] sm:text-xs cursor-pointer ${
                activeTab === 'chunks'
                  ? 'border-sky-400 text-sky-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              <span>Chunks ({selectedItem.chunks?.length || 0})</span>
            </button>
          </div>

          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1 sm:py-1.5 text-xs font-bold rounded-xl text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 transition-colors mb-2 cursor-pointer shadow-2xs shrink-0"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span className="hidden xs:inline">{copied ? 'Copied!' : 'Copy'}</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4 flex-1">
          {activeTab === 'content' ? (
            <div className="space-y-4">
              <div className="p-3.5 sm:p-5 rounded-xl sm:rounded-2xl bg-slate-950 border border-slate-800 text-xs sm:text-sm text-slate-200 leading-relaxed font-mono whitespace-pre-wrap break-words">
                {selectedItem.raw_content}
              </div>

              {/* Tag Cloud */}
              {selectedItem.metadata?.tags && selectedItem.metadata.tags.length > 0 && (
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap pt-1">
                  <span className="text-xs text-slate-400 font-bold">Tags:</span>
                  {selectedItem.metadata.tags.map((t, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-semibold text-sky-300 bg-sky-950/80 border border-sky-800 px-2.5 py-0.5 rounded-full"
                    >
                      <Tag className="w-3 h-3 text-sky-400" />
                      <span>{t}</span>
                    </span>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-3 sm:space-y-4">
              <div className="p-3 sm:p-3.5 rounded-xl bg-indigo-950/60 border border-indigo-800/80 text-[11px] sm:text-xs text-indigo-200 flex items-center gap-2">
                <Cpu className="w-4 h-4 text-indigo-400 shrink-0" />
                <span className="font-medium leading-relaxed">
                  500-token chunks with 10% overlap &amp; 3072-dim ChromaDB embeddings.
                </span>
              </div>

              {selectedItem.chunks?.map((chunk, idx) => (
                <div
                  key={chunk.id}
                  className="p-3.5 sm:p-4.5 rounded-xl sm:rounded-2xl bg-slate-950 border border-slate-800 text-xs space-y-2.5"
                >
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="font-mono text-xs text-sky-400 font-bold flex items-center gap-1">
                      <Hash className="w-3.5 h-3.5" />
                      Chunk #{idx + 1} of {chunk.total_chunks || selectedItem.chunks.length}
                    </span>
                    <span className="text-[10px] text-slate-500 font-mono truncate max-w-[120px]">{chunk.id}</span>
                  </div>
                  <p className="text-slate-200 leading-relaxed font-mono bg-slate-900 p-3 rounded-xl border border-slate-800 text-xs shadow-2xs break-words">
                    "{chunk.text}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
