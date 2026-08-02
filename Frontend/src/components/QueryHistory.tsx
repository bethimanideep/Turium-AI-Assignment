import React from 'react';
import { useKnowledge } from '../context/KnowledgeContext';
import { History, CornerDownLeft } from 'lucide-react';
import type { QueryResponse } from '../types/inbox';

interface QueryHistoryProps {
  currentResponse: QueryResponse | null;
  onSelectQuery: (query: QueryResponse) => void;
}

export const QueryHistory: React.FC<QueryHistoryProps> = ({
  currentResponse,
  onSelectQuery,
}) => {
  const { queries } = useKnowledge();

  if (queries.length === 0) return null;

  return (
    <section className="space-y-4 pt-6 border-t border-slate-800/80">
      <div className="p-4 sm:p-6 rounded-2xl sm:rounded-3xl apple-card border border-slate-800 bg-slate-900 space-y-3 sm:space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-slate-400 flex items-center gap-2 uppercase tracking-wider">
            <History className="w-4 h-4 text-sky-400" />
            <span>Query History ({queries.length})</span>
          </h3>
        </div>

        <div className="space-y-2">
          {queries.map((q) => (
            <div
              key={q.id}
              onClick={() => onSelectQuery(q)}
              className={`p-3 sm:p-3.5 rounded-2xl border cursor-pointer text-xs transition-all flex items-center justify-between gap-2 sm:gap-3 ${
                currentResponse?.id === q.id
                  ? 'bg-sky-950/60 border-sky-800 text-sky-300 font-semibold shadow-2xs'
                  : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:bg-slate-800 hover:border-slate-700'
              }`}
            >
              <div className="truncate flex-1 font-medium flex items-center gap-2">
                <CornerDownLeft className="w-3.5 h-3.5 opacity-50 shrink-0" />
                <span className="truncate">{q.query}</span>
              </div>
              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0 font-mono text-[10px] text-slate-400">
                <span className="px-1.5 sm:px-2 py-0.5 rounded-full bg-slate-900 border border-slate-800 font-semibold text-slate-300">
                  {q.citations?.length || 0}
                  <span className="hidden sm:inline"> citations</span>
                </span>
                <span className="hidden sm:inline">
                  {q.created_at
                    ? new Date(q.created_at).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })
                    : ''}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
