import React, { useState } from 'react';
import { useKnowledge } from '../context/KnowledgeContext';
import { AnswerDisplay } from './AnswerDisplay';
import { Send, Loader2 } from 'lucide-react';
import type { QueryResponse } from '../types/inbox';

interface AskInterfaceProps {
  currentResponse: QueryResponse | null;
  setCurrentResponse: (response: QueryResponse | null) => void;
}

export const AskInterface: React.FC<AskInterfaceProps> = ({
  currentResponse,
  setCurrentResponse,
}) => {
  const { askQuestion } = useKnowledge();
  const [queryInput, setQueryInput] = useState('');
  const [isQuerying, setIsQuerying] = useState(false);

  const handleQuerySubmit = async (e?: React.FormEvent, customPrompt?: string) => {
    if (e) e.preventDefault();
    const promptToUse = customPrompt || queryInput;
    if (!promptToUse.trim()) return;

    setIsQuerying(true);
    try {
      const result = await askQuestion(promptToUse.trim());
      setCurrentResponse(result);
      if (!customPrompt) setQueryInput('');
    } finally {
      setIsQuerying(false);
    }
  };

  return (
    <section className="space-y-4 sm:space-y-6 animate-fadeIn">
      {/* Top Hero RAG Container */}
      <div className="p-4 sm:p-6 lg:p-8 rounded-2xl sm:rounded-3xl apple-card border border-slate-800 bg-slate-900 space-y-4 sm:space-y-5 relative overflow-hidden subtle-blue-glow hero-gradient-bg">
        {/* Google Gemini Rotating Border Input Shell */}
        <form onSubmit={(e) => handleQuerySubmit(e)} className="relative group">
          <div className={`gemini-rolling-container ${queryInput.trim() || isQuerying ? 'is-active' : ''}`}>
            {/* Inner Content Box — solid bg reveals only the 2px border strip */}
            <div className="gemini-inner-box flex items-center relative">
              <input
                type="text"
                placeholder="Ask anything over your saved knowledge base..."
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                disabled={isQuerying}
                className="gemini-prompt-input w-full pl-4 sm:pl-5 pr-24 sm:pr-32 py-3.5 sm:py-4 text-xs sm:text-sm font-medium text-white placeholder-slate-500"
              />
              <button
                type="submit"
                disabled={isQuerying || !queryInput.trim()}
                className="absolute right-2 top-2 bottom-2 z-10 px-3 sm:px-4 text-xs font-bold rounded-xl apple-button-primary disabled:opacity-40 transition-all flex items-center gap-1.5 sm:gap-2 shadow-sm cursor-pointer"
              >
                {isQuerying ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="hidden sm:inline">Synthesizing...</span>
                  </>
                ) : (
                  <>
                    <span className="hidden xs:inline">Ask RAG</span>
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Loading Skeleton Stage */}
      {isQuerying && (
        <div className="p-6 sm:p-8 rounded-2xl sm:rounded-3xl apple-card border border-slate-800 bg-slate-900 text-center space-y-4 animate-fadeIn shadow-sm">
          <div className="relative w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-sky-950/60 border border-sky-800/80 mx-auto flex items-center justify-center">
            <Loader2 className="w-6 h-6 sm:w-7 sm:h-7 text-sky-400 animate-spin" />
            <div className="absolute -top-1 -right-1 w-3 h-3 sm:w-3.5 sm:h-3.5 bg-emerald-400 rounded-full border-2 border-slate-900 animate-ping"></div>
          </div>
          <div className="max-w-xs sm:max-w-md mx-auto space-y-1.5 px-2">
            <h3 className="text-sm font-bold text-white">Executing Vector Search &amp; LLM Grounding</h3>
            <p className="text-xs text-slate-400 font-mono leading-relaxed">
              Querying ChromaDB → Distance Cutoff ≤ 0.28 → Groq Llama-3.3 synthesis
            </p>
          </div>
          <div className="w-full max-w-xs mx-auto h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div className="h-full bg-gradient-to-r from-sky-500 to-indigo-500 animate-pulseGlow rounded-full"></div>
          </div>
        </div>
      )}

      {/* Current Answer & Cited Snippets Display */}
      {!isQuerying && currentResponse && <AnswerDisplay response={currentResponse} />}
    </section>
  );
};
