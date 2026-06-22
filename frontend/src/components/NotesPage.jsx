import React, { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { FileText, Calendar, Loader, ArrowLeft, Trash2, ChevronRight } from 'lucide-react';

const fallbackCover = 'https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png';

const getNotePreview = (content) => {
  if (!content) return "Empty note";
  try {
    let parsed = content;
    if (typeof content === 'string') {
      if (content.trim().startsWith('[')) parsed = JSON.parse(content);
      else if (content.trim().startsWith('{')) parsed = JSON.parse(content);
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
    if (parsed && typeof parsed === 'object') {
      if (parsed.title) return parsed.title + (parsed.body ? ' — ' + parsed.body.slice(0, 80) : '');
      if (parsed.body) return parsed.body.slice(0, 100);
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
  const [books, setBooks] = useState({});
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [showDeleteAllModal, setShowDeleteAllModal] = useState(false);

  const fetchNotes = () => {
    setLoading(true);
    Promise.all([
      apiFetch('/api/notes').then(res => res.json()),
      apiFetch('/api/books?limit=1000').then(res => res.json()).catch(err => {
        console.error('Error fetching books for covers:', err);
        return { books: [] };
      })
    ])
      .then(([notesData, booksData]) => {
        if (notesData.notes) setNotes(notesData.notes);
        if (booksData && booksData.books) {
          const map = {};
          booksData.books.forEach(b => {
            if (b.id) map[b.id] = b.cover_url;
            if (b.title) map[b.title.toLowerCase()] = b.cover_url;
          });
          setBooks(map);
        }
        setLoading(false);
      })
      .catch(err => {
        console.error('Error fetching notes page data:', err);
        setLoading(false);
      });
  };

  useEffect(() => { fetchNotes(); }, []);

  const getBookCover = (bookNotes) => {
    if (!bookNotes || bookNotes.length === 0) return fallbackCover;
    const firstNote = bookNotes[0];
    const coverById = books[firstNote.book_id];
    if (coverById) return coverById;
    const coverByTitle = books[(firstNote.book_title || '').toLowerCase()];
    if (coverByTitle) return coverByTitle;
    return fallbackCover;
  };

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

  const handleDeleteAll = async () => {
    try {
      const res = await apiFetch('/api/notes', { method: 'DELETE' });
      if (res.ok) {
        setNotes([]);
      }
    } catch (err) {
      console.error('Error deleting all notes:', err);
    } finally {
      setShowDeleteAllModal(false);
    }
  };

  const noteToDelete = confirmDeleteId ? notes.find(n => n.id === confirmDeleteId) : null;

  const [searchQuery, setSearchQuery] = useState('');

  const filteredNotes = notes.filter(n => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    const titleMatch = (n.book_title || '').toLowerCase().includes(query);
    
    // Attempt to extract text for searching
    let textContent = '';
    try {
      if (typeof n.content === 'string') {
        if (n.content.trim().startsWith('[')) {
          const parsed = JSON.parse(n.content);
          textContent = parsed.map(b => (b.content || []).map(c => c.text).join('')).join(' ');
        } else if (n.content.trim().startsWith('{')) {
          const parsed = JSON.parse(n.content);
          const bodyStr = Array.isArray(parsed.body) ? parsed.body.map(b => (b.content && Array.isArray(b.content) ? b.content.map(c => c.text).join('') : '')).join(' ') : (parsed.body || '');
          textContent = (parsed.title || '') + ' ' + bodyStr;
        } else {
          textContent = n.content;
        }
      } else if (Array.isArray(n.content)) {
        textContent = n.content.map(b => (b.content || []).map(c => c.text).join('')).join(' ');
      } else if (n.content && typeof n.content === 'object') {
        const bodyStr = Array.isArray(n.content.body) ? n.content.body.map(b => (b.content && Array.isArray(b.content) ? b.content.map(c => c.text).join('') : '')).join(' ') : (n.content.body || '');
        textContent = (n.content.title || '') + ' ' + bodyStr;
      }
    } catch(e) {}
    
    const contentMatch = textContent.toLowerCase().includes(query);
    return titleMatch || contentMatch;
  });

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-bg">
      <div className="max-w-[1440px] w-full mx-auto px-6 lg:px-12 py-12">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-sm md:text-base text-text3 font-medium">{notes.length} note{notes.length !== 1 ? 's' : ''} across your library</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="relative flex-1 md:w-72">
              <input 
                type="text" 
                placeholder="Search notes or book titles..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-bg2 border border-border rounded-xl px-4 py-2.5 text-sm text-text focus:outline-none focus:border-purple-500/50 focus:ring-2 focus:ring-purple-500/20 transition-all pl-10"
              />
              <div className="absolute left-3.5 top-1/2 -translate-y-1/2 text-text3">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>
              </div>
            </div>
            {notes.length > 0 && (
              <button
                title="Delete all notes"
                onClick={() => setShowDeleteAllModal(true)}
                className="flex items-center gap-2 p-2.5 rounded-xl border border-red-500/30 text-red-400 hover:bg-red-500/10 transition-all shrink-0 group"
              >
                <Trash2 className="w-4 h-4" />
                <span className="hidden group-hover:inline text-sm font-semibold">Delete All</span>
              </button>
            )}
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

        {/* Delete All Confirmation Modal */}
        {showDeleteAllModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-modal-overlay">
            <div className="bg-bg2 border border-border rounded-2xl p-8 shadow-2xl max-w-md w-full mx-4 animate-modal-content">
              <h3 className="text-lg font-bold text-text mb-2">Delete all notes?</h3>
              <p className="text-text2 text-sm mb-4">
                This will permanently delete <strong className="text-text">all {notes.length} notes</strong> across all books. This action cannot be undone.
              </p>
              <p className="text-text2 text-sm mb-6">
                Your reading progress, bookmarks, and highlights will not be affected.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteAllModal(false)}
                  className="flex-1 px-4 py-3 rounded-xl border border-border text-text font-semibold hover:bg-bg transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteAll}
                  className="flex-1 px-4 py-3 rounded-xl bg-red-500 text-white font-semibold hover:bg-red-600 transition-all"
                >
                  Delete All Notes
                </button>
              </div>
            </div>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader className="w-8 h-8 text-purple-600 animate-spin" />
          </div>
        ) : filteredNotes.length > 0 ? (
          <div className="space-y-12">
            {Object.entries(
              filteredNotes.reduce((acc, note) => {
                const title = note.book_title || 'Unknown Book';
                if (!acc[title]) acc[title] = [];
                acc[title].push(note);
                return acc;
              }, {})
            ).map(([bookTitle, bookNotes]) => (
              <div key={bookTitle} className="space-y-6">
                <div className="flex items-center gap-3 border-b border-border pb-3">
                  <div className="w-8 h-11 rounded shadow-md border border-border/40 overflow-hidden flex-shrink-0 bg-bg3">
                    <img 
                      src={getBookCover(bookNotes)} 
                      alt={bookTitle} 
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = fallbackCover; }}
                    />
                  </div>
                  <h2 className="text-xl font-bold text-text">{bookTitle}</h2>
                  <span className="text-xs font-medium text-text3 bg-bg2 px-2 py-1 rounded-md">{bookNotes.length} note{bookNotes.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="grid lg:grid-cols-3 gap-6">
                  {bookNotes.map(note => (
                      <div 
                      key={note.id} 
                      onClick={() => onNavigate('Note Detail', null, null, null, false, note.id)}
                      className="bg-bg2 border border-border rounded-2xl p-6 shadow-sm hover:shadow-lg hover:border-purple-500/30 transition-all relative overflow-hidden group cursor-pointer"
                    >
                      <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
                      
                      <div className="flex justify-end items-start mb-3">
                        <button
                          onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(note.id); }}
                          className="w-8 h-8 rounded-lg flex items-center justify-center text-text3 hover:text-red-500 hover:bg-red-500/10 transition-all opacity-0 group-hover:opacity-100"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      {(() => {
                        let title = '';
                        let body = '';
                        try {
                          const parsed = typeof note.content === 'string' ? JSON.parse(note.content) : note.content;
                          if (Array.isArray(parsed)) {
                            const text = parsed.map(b => (b.content || []).map(c => c.text).join('')).join('\n');
                            title = text.split('\n')[0] || '';
                            body = text.split('\n').slice(1).join('\n');
                          } else if (parsed && typeof parsed === 'object') {
                            title = parsed.title || '';
                            body = parsed.body || '';
                            if (Array.isArray(body)) {
                              body = body.map(b => (b.content && Array.isArray(b.content) ? b.content.map(c => c.text || '').join('') : '')).join(' ').trim();
                            }
                          } else {
                            body = String(note.content);
                          }
                        } catch { body = String(note.content); }
                        return (
                          <div className="flex flex-col">
                            {title && <h4 className="text-lg font-bold text-text truncate">{title}</h4>}
                            {body && <p className="text-sm text-text2 mt-1 line-clamp-2">{body}</p>}
                            {!title && !body && <p className="text-sm text-text3 italic">Empty note</p>}
                          </div>
                        );
                      })()}

                      <div className="flex justify-between items-center text-xs text-text3 font-medium pt-4 mt-4 border-t border-border">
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
