import React, { useState } from 'react';
import type { QueryResponse } from '../types/inbox';
import { useKnowledge } from '../context/KnowledgeContext';
import { Sparkles, FileText, Link as LinkIcon, Cpu, Clock, CheckCircle2, Copy, Check, ArrowRight, Layers } from 'lucide-react';

interface AnswerDisplayProps {
  response: QueryResponse;
}

export const AnswerDisplay: React.FC<AnswerDisplayProps> = ({ response }) => {
  const { setSelectedItem, items } = useKnowledge();
  const [copiedAnswer, setCopiedAnswer] = useState(false);

  const handleCitationClick = (itemId: string) => {
    const found = items.find((i) => i.id === itemId);
    if (found) {
      setSelectedItem(found);
    }
  };

  const handleCopyAnswer = () => {
    navigator.clipboard.writeText(response.answer);
    setCopiedAnswer(true);
    setTimeout(() => setCopiedAnswer(false), 2000);
  };

  return (
    <div className="apple-card rounded-2xl sm:rounded-3xl p-4 sm:p-6 lg:p-8 border border-slate-800 bg-slate-900 space-y-5 sm:space-y-6 animate-fadeIn shadow-xs">
      {/* Question Header Bar */}
      <div className="pb-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-start justify-between gap-3">
        <div className="space-y-1 min-w-0 flex-1">
          <div className="text-[10px] sm:text-[11px] font-extrabold tracking-wider text-sky-400 uppercase flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span>RAG Grounded Response</span>
          </div>
          <h2 className="text-sm sm:text-base lg:text-lg font-bold text-white leading-snug break-words">
            "{response.query}"
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={handleCopyAnswer}
            className="flex items-center gap-1.5 px-2.5 sm:px-3 py-1.5 text-xs font-semibold rounded-full bg-slate-800 border border-slate-700 hover:bg-slate-700 transition-colors text-slate-200 cursor-pointer shadow-2xs"
          >
            {copiedAnswer ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
            <span className="hidden xs:inline">{copiedAnswer ? 'Copied!' : 'Copy'}</span>
          </button>

          <div className="flex items-center gap-1.5 text-xs text-slate-300 bg-slate-800 px-2.5 sm:px-3 py-1.5 rounded-full border border-slate-700 font-mono shadow-2xs">
            <Clock className="w-3.5 h-3.5 text-sky-400 shrink-0" />
            <span className="font-semibold">{response.thinking_time_ms}ms</span>
          </div>
        </div>
      </div>

      {/* Synthesized Response Body */}
      <div className="space-y-2.5">
        <div className="text-xs font-bold text-slate-200 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>Grounded Answer</span>
        </div>
        <div className="p-4 sm:p-5 rounded-xl sm:rounded-2xl bg-slate-950/80 border border-slate-800 text-xs sm:text-sm text-slate-200 leading-relaxed font-sans font-normal shadow-2xs whitespace-pre-line">
          {response.answer}
        </div>
      </div>

      {/* Cited Source Snippets */}
      {response.citations && response.citations.length > 0 && (
        <div className="space-y-3 sm:space-y-4 pt-2">
          <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs font-bold text-white">
            <span className="flex items-center gap-2">
              <Cpu className="w-4 h-4 text-indigo-400 shrink-0" />
              <span>Cited Context Chunks ({response.citations.length})</span>
            </span>
            <span className="text-[11px] text-slate-400 font-normal">
              Tap snippet to open full context
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {response.citations.map((citation, idx) => {
              const isUrl = citation.source_type === 'url';
              const matchPercent = Math.round(citation.score * 100);

              const badgeStyle =
                matchPercent >= 90
                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-800'
                  : matchPercent >= 85
                  ? 'bg-blue-950/80 text-blue-300 border-blue-800'
                  : 'bg-amber-950/80 text-amber-300 border-amber-800';

              return (
                <div
                  key={idx}
                  onClick={() => handleCitationClick(citation.item_id)}
                  className="p-3.5 sm:p-4 rounded-xl sm:rounded-2xl apple-card-hover border border-slate-800 bg-slate-950/90 cursor-pointer flex flex-col justify-between group transition-all"
                >
                  <div className="space-y-2.5 sm:space-y-3">
                    {/* Header */}
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 overflow-hidden min-w-0">
                        <span
                          className={`p-1.5 rounded-lg border shrink-0 ${
                            isUrl ? 'text-sky-400 bg-sky-950/60 border-sky-800' : 'text-indigo-400 bg-indigo-950/60 border-indigo-800'
                          }`}
                        >
                          {isUrl ? <LinkIcon className="w-3 h-3 sm:w-3.5 sm:h-3.5" /> : <FileText className="w-3 h-3 sm:w-3.5 sm:h-3.5" />}
                        </span>
                        <span className="text-xs font-bold text-white group-hover:text-sky-400 truncate transition-colors">
                          {citation.item_title}
                        </span>
                      </div>

                      <span className={`px-2 py-0.5 text-[10px] font-mono font-bold rounded-full border shrink-0 ${badgeStyle}`}>
                        {matchPercent}%
                      </span>
                    </div>

                    {/* Snippet preview */}
                    <p className="text-[11px] text-slate-300 line-clamp-3 leading-relaxed font-mono bg-slate-900 p-2.5 sm:p-3 rounded-xl border border-slate-800">
                      "{citation.snippet}"
                    </p>
                  </div>

                  <div className="pt-2.5 sm:pt-3 mt-2.5 sm:mt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-semibold text-sky-400">
                    <span className="text-[10px] text-slate-400 font-mono flex items-center gap-1">
                      <Layers className="w-3 h-3 text-slate-500" />
                      <span>#{citation.chunk_index + 1}</span>
                    </span>
                    <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      <span className="hidden sm:inline">Inspect</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
