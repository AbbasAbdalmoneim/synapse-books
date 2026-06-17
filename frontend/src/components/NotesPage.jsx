import React, { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { Book, FileText, Calendar, Loader, ArrowLeft, Trash2, ChevronRight } from 'lucide-react';

const getNotePreview = (content) => {
  if (!content) return "Empty note";
  try {
    let parsed = content;
    if (typeof content === 'string') {
      if (content.trim().startsWith('[')) parsed = JSON.parse(content);
      else return content;
    }
    if (Array.isArray(parsed)) {
      let text = "";
      parsed.forEach(block => {
        if (block.content && Array.isArray(block.content)) {
          block.content.forEach(c => { if (c.type === 'text' && c.text) text += c.text + " "; });
        }
        text += " ";
      });
      return text.trim() || "Empty note";
    }
    if (typeof content === 'object') return JSON.stringify(content);
    return String(content);
  } catch (e) {
    if (typeof content === 'object') return JSON.stringify(content);
    return String(content);
  }
};

const NotesPage = ({ onNavigate }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);

  const fetchNotes = () => {
    setLoading(true);
    apiFetch('/api/notes')
      .then(res => res.json())
      .then(data => {
        if (data.notes) setNotes(data.notes);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching notes:', err);
        setLoading(false);
      });
  };

  useEffect(() => { fetchNotes(); }, []);

  const handleDelete = async (noteId, e) => {
    e.stopPropagation();
    setDeletingId(noteId);
    try {
      const res = await apiFetch(`/api/notes/${noteId}`, { method: 'DELETE' });
      if (res.ok) {
        setNotes(prev => prev.filter(n => n.id !== noteId));
      }
    } catch (err) {
      console.error('Error deleting note:', err);
    } finally {
      setDeletingId(null);
      setConfirmDeleteId(null);
    }
  };

  const noteToDelete = confirmDeleteId ? notes.find(n => n.id === confirmDeleteId) : null;

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-bg">
      <div className="max-w-[1440px] w-full mx-auto px-6 lg:px-12 py-12">
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => onNavigate('UserDashboard')}
            className="w-10 h-10 rounded-xl bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-purple-600 hover:border-purple-600 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-3xl text-text">Your Notes</h1>
            <p className="text-text3 text-sm">{notes.length} note{notes.length !== 1 ? 's' : ''} across your library</p>
          </div>
        </div>

        {/* Delete Confirmation Modal */}
        {confirmDeleteId && noteToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-bg2 border border-border rounded-2xl p-8 shadow-2xl max-w-sm w-full mx-4">
              <h3 className="text-lg font-bold text-text mb-2">Delete this note?</h3>
              <p className="text-text2 text-sm mb-6">This action cannot be undone. The note for "{noteToDelete.book_title}" will be permanently deleted.</p>
              <div className="flex gap-3">
                <button
                  onClick={() => setConfirmDeleteId(null)}
                  className="flex-1 px-4 py-3 rounded-xl border border-border text-text font-semibold hover:bg-bg transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={(e) => handleDelete(confirmDeleteId, e)}
                  disabled={deletingId === confirmDeleteId}
                  className="flex-1 px-4 py-3 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-all disabled:opacity-50"
                >
                  {deletingId === confirmDeleteId ? 'Deleting...' : 'Delete'}
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader className="w-8 h-8 text-purple-600 animate-spin" />
          </div>
        ) : notes.length > 0 ? (
          <div className="grid lg:grid-cols-3 gap-6">
            {notes.map(note => (
              <div 
                key={note.id} 
                onClick={() => onNavigate('Note Detail', null, null, null, false, note.id)}
                className="bg-bg2 border border-border rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-purple-500/30 transition-all relative overflow-hidden group cursor-pointer"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
                
                {/* Top row: book title + delete */}
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange-600 bg-orange-500/10 px-3 py-1 rounded-full">
                    <Book className="w-3.5 h-3.5" />
                    <span className="line-clamp-1">{note.book_title || 'Unknown Book'}</span>
                  </div>
                  <button
                    onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(note.id); }}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-text3 hover:text-red-500 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>

                {/* Preview (truncated) */}
                <p className="text-text leading-relaxed text-sm line-clamp-3 mb-4">
                  {getNotePreview(note.content)}
                </p>

                {/* Footer */}
                <div className="flex justify-between items-center text-xs text-text3 font-medium pt-4 border-t border-border">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    {new Date(note.updated_at).toLocaleDateString()}
                  </span>
                  <span className="flex items-center gap-1 text-purple-500 font-semibold opacity-0 group-hover:opacity-100 transition-opacity">
                    View <ChevronRight className="w-3.5 h-3.5" />
                  </span>
                </div>
              </div>
            ))}
          </div>
        ) : (
           <div className="bg-bg2/50 rounded-3xl border border-border flex flex-col items-center justify-center text-center py-24">
              <div className="w-16 h-16 rounded-full bg-bg3 flex items-center justify-center mb-4">
                <FileText className="w-8 h-8 text-text3" />
              </div>
              <h3 className="text-xl font-bold text-text mb-2">No notes yet</h3>
              <p className="text-text2 mb-6 max-w-sm">When you read books and take notes, they will magically appear here for your review.</p>
              <button 
                onClick={() => onNavigate('Library')}
                className="px-6 py-3 gradient-brand text-white font-bold rounded-xl shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all transform hover:-translate-y-0.5"
              >
                Go to Library
              </button>
            </div>
        )}
      </div>
    </div>
  );
};

export default NotesPage;
