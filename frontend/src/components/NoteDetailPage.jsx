import React, { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { ArrowLeft, Book, Calendar, Loader, Trash2 } from 'lucide-react';
import { useCreateBlockNote } from "@blocknote/react";
import { BlockNoteView } from "@blocknote/mantine";
import "@blocknote/mantine/style.css";
import "@blocknote/core/fonts/inter.css";

const NoteDetailPage = ({ noteId, onBack, onNavigate }) => {
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const editor = useCreateBlockNote();

  useEffect(() => {
    if (!noteId) { setLoading(false); return; }
    apiFetch('/api/notes')
      .then(res => res.json())
      .then(data => {
        const found = data.notes?.find(n => n.id === noteId);
        setNote(found || null);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching note:', err);
        setLoading(false);
      });
  }, [noteId]);

  useEffect(() => {
    if (note && note.content) {
      try {
        editor.replaceBlocks(editor.document, note.content);
      } catch (e) {
        console.error('Error loading note content into editor:', e);
      }
    }
  }, [note, editor]);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/notes/${noteId}`, { method: 'DELETE' });
      if (res.ok) {
        onNavigate('Notes');
      }
    } catch (err) {
      console.error('Error deleting note:', err);
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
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
              </div>
            </div>
          </div>

          {/* Delete Button */}
          <button
            onClick={() => setShowDeleteConfirm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl border border-red-500/30 text-red-500 hover:bg-red-500/10 transition-all text-sm font-semibold"
          >
            <Trash2 className="w-4 h-4" />
            Delete
          </button>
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
        <div className="bg-bg border border-border rounded-2xl p-8 shadow-sm">
          <BlockNoteView 
            editor={editor} 
            editable={false} 
            theme="light" 
            className="min-h-full"
          />
        </div>
      </div>
    </div>
  );
};

export default NoteDetailPage;
