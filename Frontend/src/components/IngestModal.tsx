import React, { useState } from 'react';
import { useKnowledge } from '../context/KnowledgeContext';
import { X, FileText, Link as LinkIcon, Loader2, Sparkles, PlusCircle, Globe } from 'lucide-react';

export const IngestModal: React.FC = () => {
  const { isIngestModalOpen, setIsIngestModalOpen, ingestNote, ingestUrl } = useKnowledge();

  const [mode, setMode] = useState<'note' | 'url'>('note');
  
  // Note Form State
  const [noteTitle, setNoteTitle] = useState('');
  const [noteContent, setNoteContent] = useState('');
  const [noteTags, setNoteTags] = useState('');

  // URL Form State
  const [urlInput, setUrlInput] = useState('');
  const [urlTitle, setUrlTitle] = useState('');
  const [urlTags, setUrlTags] = useState('');

  const [isIngesting, setIsIngesting] = useState(false);
  const [ingestStep, setIngestStep] = useState<string>('');

  if (!isIngestModalOpen) return null;

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteContent.trim()) return;

    setIsIngesting(true);
    setIngestStep('Splitting into 500-token windows & generating 3072-dim embeddings...');
    try {
      const tagsArray = noteTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await ingestNote(noteTitle.trim(), noteContent.trim(), tagsArray);
      resetAndClose();
    } catch {
      // Handled via toast
    } finally {
      setIsIngesting(false);
      setIngestStep('');
    }
  };

  const handleUrlSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!urlInput.trim()) return;

    setIsIngesting(true);
    setIngestStep('Fetching web page content server-side & extracting main body...');
    try {
      const tagsArray = urlTags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);

      await ingestUrl(urlInput.trim(), urlTitle.trim(), tagsArray);
      resetAndClose();
    } catch {
      // Handled via toast
    } finally {
      setIsIngesting(false);
      setIngestStep('');
    }
  };

  const resetAndClose = () => {
    setNoteTitle('');
    setNoteContent('');
    setNoteTags('');
    setUrlInput('');
    setUrlTitle('');
    setUrlTags('');
    setIsIngestModalOpen(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-md animate-fadeIn">
      <div className="w-full max-w-xl bg-slate-900 rounded-2xl sm:rounded-3xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4.5 border-b border-slate-800 flex items-center justify-between bg-slate-950/80 shrink-0">
          <div className="flex items-center gap-2.5 sm:gap-3 overflow-hidden">
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-gradient-to-tr from-[#0071e3] to-[#818cf8] p-0.5 shadow-sm shadow-blue-500/20 shrink-0">
              <div className="w-full h-full bg-slate-950 rounded-[10px] sm:rounded-[14px] flex items-center justify-center">
                <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5 text-sky-400" />
              </div>
            </div>
            <div className="overflow-hidden">
              <h2 className="text-sm sm:text-base font-extrabold text-white truncate">Ingest Knowledge Content</h2>
              <p className="text-[10px] sm:text-xs text-slate-400 font-medium truncate">Add text notes or server-fetch web page URLs</p>
            </div>
          </div>
          <button
            onClick={resetAndClose}
            disabled={isIngesting}
            className="p-1.5 sm:p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4 sm:w-5 sm:h-5" />
          </button>
        </div>

        {/* Mode Tabs */}
        <div className="px-4 sm:px-6 pt-3 sm:pt-4 shrink-0">
          <div className="flex p-1 bg-slate-950 rounded-xl sm:rounded-2xl border border-slate-800 text-xs shadow-2xs">
            <button
              onClick={() => setMode('note')}
              disabled={isIngesting}
              className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-bold text-[11px] sm:text-xs transition-all cursor-pointer ${
                mode === 'note'
                  ? 'bg-slate-900 text-sky-400 shadow-xs border border-slate-800'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Text Note</span>
            </button>
            <button
              onClick={() => setMode('url')}
              disabled={isIngesting}
              className={`flex-1 flex items-center justify-center gap-1.5 sm:gap-2 py-2 sm:py-2.5 rounded-lg sm:rounded-xl font-bold text-[11px] sm:text-xs transition-all cursor-pointer ${
                mode === 'url'
                  ? 'bg-slate-900 text-sky-400 shadow-xs border border-slate-800'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Globe className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              <span>Web Page URL</span>
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-4">
          {mode === 'note' ? (
            <form onSubmit={handleNoteSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1.5">
                  Title <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. RAG Vector Store Architecture"
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  disabled={isIngesting}
                  className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs rounded-xl apple-input placeholder-slate-500 focus:outline-none text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1.5">
                  Note Content <span className="text-sky-400">*</span>
                </label>
                <textarea
                  rows={4}
                  required
                  placeholder="Paste text, guidelines, documentation, or meeting notes..."
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  disabled={isIngesting}
                  className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs rounded-xl apple-input placeholder-slate-500 focus:outline-none resize-none leading-relaxed text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1.5 flex items-center justify-between">
                  <span>Tags <span className="text-slate-500 font-normal">(Comma separated)</span></span>
                </label>
                <input
                  type="text"
                  placeholder="RAG, Chunking, Vectors"
                  value={noteTags}
                  onChange={(e) => setNoteTags(e.target.value)}
                  disabled={isIngesting}
                  className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs rounded-xl apple-input placeholder-slate-500 focus:outline-none text-white"
                />
              </div>

              {/* Submit / Cancel */}
              <div className="pt-3 flex items-center justify-end gap-2.5 sm:gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={resetAndClose}
                  disabled={isIngesting}
                  className="px-3.5 sm:px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isIngesting || !noteContent.trim()}
                  className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-bold rounded-full apple-button-primary disabled:opacity-50 transition-all shadow-xs cursor-pointer"
                >
                  {isIngesting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Ingesting...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Save &amp; Vectorize</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <form onSubmit={handleUrlSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1.5">
                  Web Page URL <span className="text-sky-400">*</span>
                </label>
                <input
                  type="url"
                  required
                  placeholder="https://docs.python.org/3/library/asyncio.html"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  disabled={isIngesting}
                  className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs rounded-xl apple-input placeholder-slate-500 focus:outline-none text-white"
                />
                <p className="text-[10px] sm:text-[11px] text-slate-400 mt-1.5 font-medium leading-normal">
                  Server fetches URL content, creates 500-token chunks &amp; generates 3072-dim embeddings.
                </p>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1.5">
                  Custom Title <span className="text-slate-500 font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  placeholder="e.g. Python Asyncio Documentation"
                  value={urlTitle}
                  onChange={(e) => setUrlTitle(e.target.value)}
                  disabled={isIngesting}
                  className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs rounded-xl apple-input placeholder-slate-500 focus:outline-none text-white"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-200 mb-1.5">
                  Tags <span className="text-slate-500 font-normal">(Comma separated)</span>
                </label>
                <input
                  type="text"
                  placeholder="Python, Async, Docs"
                  value={urlTags}
                  onChange={(e) => setUrlTags(e.target.value)}
                  disabled={isIngesting}
                  className="w-full px-3.5 sm:px-4 py-2 sm:py-2.5 text-xs rounded-xl apple-input placeholder-slate-500 focus:outline-none text-white"
                />
              </div>

              {/* Submit / Cancel */}
              <div className="pt-3 flex items-center justify-end gap-2.5 sm:gap-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={resetAndClose}
                  disabled={isIngesting}
                  className="px-3.5 sm:px-4 py-2 text-xs font-bold text-slate-400 hover:text-white transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isIngesting || !urlInput.trim()}
                  className="flex items-center gap-2 px-4 sm:px-5 py-2 sm:py-2.5 text-xs font-bold rounded-full apple-button-primary disabled:opacity-50 transition-all shadow-xs cursor-pointer"
                >
                  {isIngesting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Fetching...</span>
                    </>
                  ) : (
                    <>
                      <LinkIcon className="w-4 h-4" />
                      <span>Fetch Page &amp; Ingest</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          )}

          {/* Processing Status Banner */}
          {isIngesting && (
            <div className="mt-4 p-3.5 sm:p-4 rounded-xl sm:rounded-2xl bg-sky-950/60 border border-sky-800/80 text-xs flex items-center gap-2.5 sm:gap-3 animate-fadeIn">
              <Loader2 className="w-4 h-4 text-sky-400 animate-spin shrink-0" />
              <span className="text-sky-200 font-semibold leading-tight">{ingestStep}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
