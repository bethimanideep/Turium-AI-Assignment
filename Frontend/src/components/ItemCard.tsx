import React, { useState } from 'react';
import type { KnowledgeItem } from '../types/inbox';
import { useKnowledge } from '../context/KnowledgeContext';
import { FileText, Link as LinkIcon, Trash2, Layers, Calendar, Tag, ExternalLink, Copy, Check, Eye } from 'lucide-react';

interface ItemCardProps {
  item: KnowledgeItem;
}

export const ItemCard: React.FC<ItemCardProps> = ({ item }) => {
  const { deleteItem, setSelectedItem } = useKnowledge();
  const [copied, setCopied] = useState(false);

  const isUrl = item.metadata?.source_type === 'url';

  const formattedDate = item.metadata?.timestamp
    ? new Date(item.metadata.timestamp).toLocaleDateString(undefined, {
        month: 'short',
        day: 'numeric',
      })
    : '';

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(item.raw_content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    deleteItem(item.id);
  };

  return (
    <div
      onClick={() => setSelectedItem(item)}
      className="apple-card apple-card-hover rounded-xl sm:rounded-2xl p-4 sm:p-5 border border-slate-800 cursor-pointer flex flex-col justify-between transition-all group relative bg-slate-900"
    >
      <div className="space-y-2.5 sm:space-y-3">
        {/* Header Badges */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 min-w-0 flex-1">
            <span
              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                isUrl
                  ? 'bg-sky-950/80 text-sky-300 border-sky-800'
                  : 'bg-blue-950/80 text-blue-300 border-blue-800'
              }`}
            >
              {isUrl ? <LinkIcon className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
              <span>{isUrl ? 'URL' : 'Note'}</span>
            </span>

            {item.metadata?.domain && (
              <span className="text-[10px] font-mono text-slate-400 flex items-center gap-0.5 truncate min-w-0">
                <span className="truncate">{item.metadata.domain}</span>
                <ExternalLink className="w-2.5 h-2.5 opacity-60 shrink-0" />
              </span>
            )}
          </div>

          <div className="flex items-center gap-1 text-[10px] text-slate-400 shrink-0 font-mono">
            <Calendar className="w-3 h-3 text-slate-500" />
            <span>{formattedDate}</span>
          </div>
        </div>

        {/* Title */}
        <h3 className="font-bold text-xs sm:text-sm text-white group-hover:text-sky-400 transition-colors line-clamp-2">
          {item.title}
        </h3>

        {/* Preview snippet */}
        <p className="text-[11px] text-slate-300 line-clamp-3 leading-relaxed font-sans font-normal">
          {item.raw_content}
        </p>
      </div>

      {/* Footer Meta & Actions */}
      <div className="pt-3 mt-3 border-t border-slate-800 flex items-center justify-between gap-2">
        {/* Chunks & Tags */}
        <div className="flex items-center gap-1.5 flex-wrap min-w-0">
          <span className="inline-flex items-center gap-1 text-[9px] font-bold text-indigo-300 bg-indigo-950/80 px-1.5 py-0.5 rounded-md border border-indigo-800 font-mono shrink-0">
            <Layers className="w-2.5 h-2.5 text-indigo-400" />
            <span>{item.chunks?.length || 0} chunks</span>
          </span>

          {item.metadata?.tags?.slice(0, 1).map((tag, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 text-[9px] font-medium text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded-md border border-slate-700 truncate max-w-[80px]"
            >
              <Tag className="w-2.5 h-2.5 text-slate-400 shrink-0" />
              <span className="truncate">{tag}</span>
            </span>
          ))}
        </div>

        {/* Action icons */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            onClick={() => setSelectedItem(item)}
            title="Inspect"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={handleCopy}
            title="Copy"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          </button>
          <button
            onClick={handleDelete}
            title="Delete"
            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/40 transition-colors cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
