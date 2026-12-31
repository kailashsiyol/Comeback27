import { useMemo, useState } from 'react';
import {
  ChevronLeft,
  Plus,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import type { NoteCategory, NoteItem } from '@/src/types/app';
import { formatRelativeTimestamp, formatShortDate } from '@/src/utils/dates';

const FILTER_OPTIONS: Array<'All' | NoteCategory> = ['All', 'Study', 'Trading', 'Body'];
const NOTE_CATEGORIES: NoteCategory[] = ['Study', 'Trading', 'Body', 'Journal'];

interface NotesViewProps {
  notes: NoteItem[];
  onCreateNote: (category?: NoteCategory) => string;
  onUpdateNote: (id: string, patch: Partial<Pick<NoteItem, 'title' | 'category' | 'tags' | 'body'>>) => void;
  onDeleteNote: (id: string) => void;
}

export function NotesView({
  notes,
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
}: NotesViewProps) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'All' | NoteCategory>('All');
  const [selectedId, setSelectedId] = useState<string | null>(() => notes[0]?.id ?? null);
  const [mobileShowEditor, setMobileShowEditor] = useState(false);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [tagDraft, setTagDraft] = useState('');

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .filter((note) => {
        if (filter !== 'All' && note.category !== filter) return false;
        if (!q) return true;
        return (
          note.title.toLowerCase().includes(q) ||
          note.body.toLowerCase().includes(q) ||
          note.tags.some((t) => t.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  }, [notes, search, filter]);

  const activeNote =
    notes.find((n) => n.id === selectedId) ||
    filteredNotes[0] ||
    null;

  function handleNewNote() {
    const initialCat: NoteCategory = filter === 'All' ? 'Journal' : filter;
    const newId = onCreateNote(initialCat);
    setSelectedId(newId);
    setMobileShowEditor(true);
    setConfirmDeleteId(null);
  }

  function handleSelectNote(id: string) {
    setSelectedId(id);
    setMobileShowEditor(true);
    setConfirmDeleteId(null);
  }

  function handleDeleteConfirm(id: string) {
    const remaining = filteredNotes.filter((n) => n.id !== id);
    onDeleteNote(id);
    setSelectedId(remaining[0]?.id ?? null);
    setConfirmDeleteId(null);
    setMobileShowEditor(false);
  }

  function handleAddTag() {
    if (!activeNote) return;
    const cleaned = tagDraft.trim().toLowerCase().replace(/^#+/, '');
    if (!cleaned) return;
    if (!activeNote.tags.includes(cleaned)) {
      onUpdateNote(activeNote.id, { tags: [...activeNote.tags, cleaned] });
    }
    setTagDraft('');
  }

  function handleRemoveTag(tag: string) {
    if (!activeNote) return;
    onUpdateNote(activeNote.id, {
      tags: activeNote.tags.filter((t) => t !== tag),
    });
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] tabular-nums">
            {notes.length} {notes.length === 1 ? 'note' : 'notes'} saved locally
          </p>
          <h1 className="text-[28px] sm:text-[34px] font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] mt-0.5 leading-tight">
            Notes
          </h1>
        </div>
        <button
          type="button"
          onClick={handleNewNote}
          className="inline-flex items-center gap-1.5 h-10 px-4 rounded-[12px] bg-[#0A84FF] text-white text-[14px] font-medium hover:opacity-90 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
        >
          <Plus size={16} strokeWidth={2.5} />
          <span>New Note</span>
        </button>
      </div>

      {/* Two-column Apple Notes Container */}
      <div className="rounded-[24px] bg-white dark:bg-[#1C1C1E] border border-black/[0.06] dark:border-white/[0.08] overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[600px]">
        {/* Left Sidebar: Search, Filters & Note List */}
        <div
          className={`lg:col-span-4 border-b lg:border-b-0 lg:border-r border-black/[0.07] dark:border-white/[0.08] flex flex-col ${
            mobileShowEditor ? 'hidden lg:flex' : 'flex'
          }`}
        >
          <div className="p-4 space-y-3 border-b border-black/[0.06] dark:border-white/[0.07]">
            {/* Search Input */}
            <div className="relative">
              <Search
                size={15}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8E8E93] pointer-events-none"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search notes..."
                className="w-full h-9 pl-9 pr-3 rounded-[10px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[14px] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none focus:ring-2 focus:ring-[#0A84FF]/60"
              />
            </div>

            {/* Category Segmented Filter */}
            <div className="grid grid-cols-4 gap-1 p-1 rounded-[10px] bg-[#F2F2F7] dark:bg-[#2C2C2E]">
              {FILTER_OPTIONS.map((item) => {
                const active = filter === item;
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className={`py-1 rounded-[7px] text-[12px] font-medium transition-all cursor-pointer whitespace-nowrap ${
                      active
                        ? 'bg-white dark:bg-[#1C1C1E] text-[#1D1D1F] dark:text-[#F5F5F7] shadow-[0_1px_2px_rgba(0,0,0,0.08)] dark:shadow-none'
                        : 'text-[#6E6E73] dark:text-[#98989D] hover:text-[#1D1D1F] dark:hover:text-[#F5F5F7]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Notes List */}
          <div className="flex-1 overflow-y-auto max-h-[520px] lg:max-h-[580px]">
            {filteredNotes.length === 0 ? (
              <div className="px-5 py-12 text-center space-y-1">
                <p className="text-[14px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                  No matching notes
                </p>
                <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D]">
                  Try another search or create a new note.
                </p>
              </div>
            ) : (
              <ul className="divide-y divide-black/[0.06] dark:divide-white/[0.06]">
                {filteredNotes.map((note) => {
                  const isActive = activeNote?.id === note.id;
                  const preview = note.body.trim().split('\n')[0] || 'No additional text';

                  return (
                    <li key={note.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectNote(note.id)}
                        className={`w-full text-left px-5 py-3.5 transition-colors cursor-pointer ${
                          isActive
                            ? 'bg-[#0A84FF]/10 dark:bg-[#0A84FF]/18'
                            : 'hover:bg-black/[0.02] dark:hover:bg-white/[0.03]'
                        }`}
                      >
                        <p className="text-[15px] font-semibold text-[#1D1D1F] dark:text-[#F5F5F7] truncate">
                          {note.title || 'Untitled Note'}
                        </p>
                        <p className="text-[13px] text-[#6E6E73] dark:text-[#98989D] truncate mt-0.5">
                          {preview}
                        </p>
                        <p className="text-[12px] text-[#86868B] dark:text-[#8E8E93] mt-1 tabular-nums">
                          {formatShortDate(note.updatedAt)} · {note.category}
                        </p>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>

        {/* Right Editor Pane */}
        <div
          className={`lg:col-span-8 flex flex-col ${
            mobileShowEditor ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {!activeNote ? (
            <div className="flex-1 flex flex-col items-center justify-center p-10 text-center space-y-3">
              <p className="text-[16px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7]">
                Select a note or start writing
              </p>
              <button
                type="button"
                onClick={handleNewNote}
                className="text-[14px] font-medium text-[#0A84FF] hover:opacity-80 cursor-pointer"
              >
                Create new note
              </button>
            </div>
          ) : (
            <div className="flex-1 flex flex-col">
              {/* Editor Toolbar */}
              <div className="flex items-center justify-between gap-3 px-5 py-3 border-b border-black/[0.06] dark:border-white/[0.07]">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setMobileShowEditor(false)}
                    className="lg:hidden inline-flex items-center gap-0.5 text-[14px] font-medium text-[#0A84FF] pr-2 cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                    <span>Notes</span>
                  </button>

                  <select
                    aria-label="Note category"
                    value={activeNote.category}
                    onChange={(e) =>
                      onUpdateNote(activeNote.id, {
                        category: e.target.value as NoteCategory,
                      })
                    }
                    className="h-8 px-2.5 rounded-[8px] bg-[#F2F2F7] dark:bg-[#2C2C2E] text-[13px] font-medium text-[#1D1D1F] dark:text-[#F5F5F7] focus:outline-none cursor-pointer"
                  >
                    {NOTE_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>

                  <span className="hidden sm:inline text-[12px] text-[#86868B] dark:text-[#8E8E93] tabular-nums truncate">
                    Updated {formatRelativeTimestamp(activeNote.updatedAt)}
                  </span>
                </div>

                {confirmDeleteId === activeNote.id ? (
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(null)}
                      className="text-[13px] font-medium text-[#6E6E73] dark:text-[#98989D] px-2 py-1 cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteConfirm(activeNote.id)}
                      className="text-[13px] font-semibold text-white bg-[#FF453A] px-3 py-1 rounded-[8px] hover:opacity-90 cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmDeleteId(activeNote.id)}
                    aria-label="Delete note"
                    className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded-lg text-[#8E8E93] hover:text-[#FF453A] hover:bg-[#FF453A]/10 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>

              {/* Editor Content */}
              <div className="flex-1 flex flex-col px-6 py-5 space-y-4">
                <input
                  type="text"
                  value={activeNote.title}
                  onChange={(e) => onUpdateNote(activeNote.id, { title: e.target.value })}
                  placeholder="Note title"
                  className="w-full bg-transparent text-[24px] sm:text-[26px] font-bold tracking-tight text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none"
                />

                {/* Quiet inline tags line */}
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] border-b border-black/[0.06] dark:border-white/[0.07] pb-3">
                  {activeNote.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 text-[#0A84FF]"
                    >
                      <span>#{tag}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveTag(tag)}
                        aria-label={`Remove tag ${tag}`}
                        className="hover:text-[#FF453A] cursor-pointer"
                      >
                        <X size={12} />
                      </button>
                    </span>
                  ))}
                  <input
                    type="text"
                    value={tagDraft}
                    onChange={(e) => setTagDraft(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ',') {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                    onBlur={handleAddTag}
                    placeholder="Add tag (Enter)..."
                    className="bg-transparent text-[13px] text-[#6E6E73] dark:text-[#98989D] placeholder:text-[#8E8E93] focus:outline-none min-w-[120px] flex-1"
                  />
                </div>

                {/* Distraction-free body editor */}
                <textarea
                  value={activeNote.body}
                  onChange={(e) => onUpdateNote(activeNote.id, { body: e.target.value })}
                  placeholder="Write your thoughts, session debrief, or study summary..."
                  className="flex-1 w-full min-h-[340px] resize-none bg-transparent text-[15px] leading-[1.7] text-[#1D1D1F] dark:text-[#F5F5F7] placeholder:text-[#8E8E93] focus:outline-none"
                />
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
