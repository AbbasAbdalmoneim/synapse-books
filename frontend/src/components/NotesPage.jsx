import React, { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { Book, FileText, Calendar, Loader, ArrowLeft } from 'lucide-react';

const NotesPage = ({ onNavigate }) => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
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
  }, []);

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-bg">
      <div className="max-w-[1440px] w-full mx-auto px-6 lg:px-12 py-12">
        <div className="flex items-center gap-4 mb-8">
          <button 
            onClick={() => onNavigate('Dashboard')}
            className="w-10 h-10 rounded-xl bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-purple-600 hover:border-purple-600 transition-all shadow-sm"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-yellow-500 to-orange-500 flex items-center justify-center shadow-lg shadow-orange-500/20">
            <FileText className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="font-display font-bold text-3xl text-text">Your Notes</h1>
            <p className="text-text3 text-sm">Review your highlights and learnings.</p>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader className="w-8 h-8 text-purple-600 animate-spin" />
          </div>
        ) : notes.length > 0 ? (
          <div className="grid lg:grid-cols-3 gap-6">
            {notes.map(note => (
              <div key={note.id} className="bg-bg2 border border-border rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-500/10 rounded-full blur-2xl -mr-8 -mt-8 pointer-events-none"></div>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-2 text-xs font-bold text-orange-600 bg-orange-500/10 px-3 py-1 rounded-full">
                    <Book className="w-3.5 h-3.5" />
                    <span className="line-clamp-1">{note.book_title || 'Unknown Book'}</span>
                  </div>
                </div>
                <p className="text-text leading-relaxed text-sm whitespace-pre-wrap mb-4">
                  {note.content}
                </p>
                <div className="flex justify-between items-center text-xs text-text3 font-medium mt-auto pt-4 border-t border-border">
                  <span className="flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> {new Date(note.updated_at).toLocaleDateString()}</span>
                  {note.chapter_title && <span className="line-clamp-1 max-w-[120px] text-right">Ch: {note.chapter_title}</span>}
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
