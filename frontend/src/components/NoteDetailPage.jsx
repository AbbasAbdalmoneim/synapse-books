import React, { useState, useEffect, useCallback, useRef } from 'react';
import { apiFetch } from '../lib/api';
import { ArrowLeft, Calendar, Loader, Trash2, Pencil, Check } from 'lucide-react';
import { useCreateBlockNote } from '@blocknote/react';
import { BlockNoteView } from '@blocknote/mantine';
import '@blocknote/core/fonts/inter.css';
import '@blocknote/mantine/style.css';

const NoteDetailPage = ({ noteId, onBack, onNavigate }) => {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [noteTitle, setNoteTitle] = useState('');
  const [noteBody, setNoteBody] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const editor = useCreateBlockNote();
  const saveTimer = useRef(null);
  const titleRef = useRef(null);

  useEffect(() => {
    if (!noteId) { setLoading(false); return; }
    apiFetch('/api/notes')
      .then(res => res.json())
      .then(data => {
        const found = data.notes?.find(n => n.id === noteId);
        setNote(found || null);
        if (found) {
          try {
            const parsed = typeof found.content === 'string' ? JSON.parse(found.content) : found.content;
            if (Array.isArray(parsed)) {
              const text = parsed.map(b => (b.content || []).map(c => c.text).join('')).join('\n');
              setNoteTitle(text.split('\n')[0] || '');
              setNoteBody(parsed);
              setTimeout(() => { editor.replaceBlocks(editor.document, parsed); }, 0);
            } else if (parsed && typeof parsed === 'object') {
              setNoteTitle(parsed.title || '');
              setNoteBody(parsed.body || '');
              if (Array.isArray(parsed.body)) {
                setTimeout(() => { editor.replaceBlocks(editor.document, parsed.body); }, 0);
              } else if (parsed.body) {
                setTimeout(() => { editor.replaceBlocks(editor.document, [{ type: "paragraph", content: String(parsed.body) }]); }, 0);
              }
            } else {
              setNoteBody(String(found.content));
              setTimeout(() => { editor.replaceBlocks(editor.document, [{ type: "paragraph", content: String(found.content) }]); }, 0);
            }
          } catch {
            setNoteBody(String(found.content));
          }
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching note:', err);
        setLoading(false);
      });
  }, [noteId]);

  const saveNote = useCallback(async (title, body) => {
    if (!noteId) return;
    setIsSaving(true);
    const token = localStorage.getItem('synapse_token');
    if (!token) { setIsSaving(false); return; }
    const content = JSON.stringify({ title, body });
    try {
      await apiFetch(`/api/notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ noteId, bookId: note?.book_id, bookTitle: note?.book_title, content })
      });
      setNote(prev => prev ? { ...prev, content, updated_at: new Date() } : prev);
    } catch (err) {
      console.error('Error saving note', err);
    } finally {
      setIsSaving(false);
    }
  }, [noteId, note?.book_id, note?.book_title]);

  const handleTitleChange = (e) => {
    const val = e.target.value;
    setNoteTitle(val);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveNote(val, noteBody), 800);
  };

  const handleBodyChange = (e) => {
    const val = e.target.value;
    setNoteBody(val);
    if (saveTimer.current) clearTimeout(saveTimer.current);
    saveTimer.current = setTimeout(() => saveNote(noteTitle, val), 800);
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/notes/${noteId}`, { method: 'DELETE' });
      if (res.ok) onNavigate('Notes');
    } catch (err) {
      console.error('Error deleting note:', err);
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const handleEditToggle = () => {
    if (isEditing) {
      saveNote(noteTitle, editor.document);
      setIsEditing(false);
    } else {
      setIsEditing(true);
      setTimeout(() => titleRef.current?.focus(), 0);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center min-h-screen bg-bg">
        <Loader className="w-8 h-8 text-purple-600 animate-spin" />
      </div>
    );
  }

  if (!note) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center min-h-screen bg-bg gap-4">
        <p className="text-text2 text-lg">Note not found.</p>
        <button onClick={onBack} className="px-6 py-3 gradient-brand text-white font-bold rounded-xl">
          Back to Notes
        </button>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-bg">
      <div className="max-w-[900px] w-full mx-auto px-6 lg:px-12 py-12">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={onBack}
              className="w-10 h-10 rounded-xl bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-purple-600 hover:border-purple-600 transition-all shadow-sm"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="font-display font-bold text-2xl text-text">{note.book_title || 'Untitled Note'}</h1>
              <div className="flex items-center gap-3 mt-1">
                <span className="flex items-center gap-1.5 text-xs text-text3">
                  <Calendar className="w-3.5 h-3.5" />
                  {new Date(note.updated_at).toLocaleDateString()}
                </span>
                {isSaving && (
                  <span className="text-[10px] text-cyan-600 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                    <div className="w-1.5 h-1.5 rounded-full bg-cyan-500 animate-pulse" /> Saving
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleEditToggle}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-purple-500/30 text-purple-500 hover:bg-purple-500/10 transition-all text-sm font-semibold"
            >
              {isEditing ? <Check className="w-4 h-4" /> : <Pencil className="w-4 h-4" />}
              {isEditing ? 'Done' : 'Edit'}
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all text-sm font-semibold"
            >
              <Trash2 className="w-4 h-4" />
              Delete
            </button>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-bg2 border border-border rounded-2xl p-8 shadow-2xl max-w-sm w-full mx-4">
              <h3 className="text-lg font-bold text-text mb-2">Delete this note?</h3>
              <p className="text-text2 text-sm mb-6">This action cannot be undone. The note for "{note.book_title}" will be permanently deleted.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-border text-text font-semibold hover:bg-bg transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDelete}
                  disabled={deleting}
                  className="flex-1 px-4 py-3 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-all disabled:opacity-50"
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Note Content */}
        <div className="bg-bg border border-border rounded-2xl shadow-sm overflow-hidden">
          {isEditing ? (
            <>
              <input
                ref={titleRef}
                value={noteTitle}
                onChange={handleTitleChange}
                placeholder="Untitled"
                className="w-full px-8 pt-7 pb-3 text-3xl font-bold text-text placeholder-text3 bg-transparent border-none focus:outline-none focus:ring-0"
              />
              <div className="mx-8 mb-3 border-t border-border/40" />
              <div className="px-4 pb-8 min-h-[300px]">
                <BlockNoteView
                  editor={editor}
                  theme={document.documentElement.classList.contains('dark') ? 'dark' : 'light'}
                  onChange={() => {
                    const doc = editor.document;
                    setNoteBody(doc);
                    if (saveTimer.current) clearTimeout(saveTimer.current);
                    saveTimer.current = setTimeout(() => saveNote(noteTitle, doc), 800);
                  }}
                />
              </div>
            </>
          ) : (
            <div className="px-8 py-7">
              <h2 className="text-3xl font-bold text-text mb-4">
                {noteTitle || 'Untitled'}
              </h2>
              {noteBody && Array.isArray(noteBody) && noteBody.length > 0 ? (
                <div className="-mx-4">
                  <BlockNoteView
                    editor={editor}
                    editable={false}
                    theme={document.documentElement.classList.contains('dark') ? 'dark' : 'light'}
                  />
                </div>
              ) : noteBody ? (
                <p className="text-base text-text whitespace-pre-wrap leading-relaxed">{typeof noteBody === 'string' ? noteBody : JSON.stringify(noteBody)}</p>
              ) : (
                <p className="text-text3 italic">Empty note</p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NoteDetailPage;