import React, { useState, useEffect } from 'react';
import { BookOpen, Search, ArrowLeft, MoreHorizontal, CheckCircle2 } from 'lucide-react';
import { apiFetch } from '../lib/api';

const YourLibraryPage = ({ onNavigate }) => {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    setIsLoading(true);
    apiFetch('/api/progress')
      .then(res => res.json())
      .then(data => {
        if (data.progress) {
          // data.progress has { books: { id, title, author, cover_url, ... }, current_page, completion_pct, status }
          setBooks(data.progress.filter(p => p.books));
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Failed to fetch library', err);
        setIsLoading(false);
      });
  }, []);

  const filteredBooks = books.filter(b => 
    b.books.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    b.books.author.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex-1 flex flex-col min-h-screen bg-bg">
      <header className="bg-bg2/80 backdrop-blur-md border-b border-border sticky top-0 z-40">
        <div className="px-6 lg:px-12 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={() => window.history.back()}
              className="w-10 h-10 flex items-center justify-center text-text2 hover:bg-bg3 rounded-xl transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-display font-bold text-text">Your Library</h1>
              <p className="text-xs text-text3 font-medium">All the books you've added or started reading</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <div className="relative group">
              <input
                type="text"
                placeholder="Search your library..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-48 lg:w-64 bg-bg3 text-text text-sm rounded-full pl-10 pr-4 py-2 border border-transparent focus:border-cyan-500/50 focus:bg-bg focus:ring-2 focus:ring-cyan-500/20 transition-all outline-none"
              />
              <Search className="w-4 h-4 text-text3 absolute left-4 top-1/2 -translate-y-1/2 group-focus-within:text-cyan-500 transition-colors" />
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 px-6 lg:px-12 py-8 overflow-y-auto scrollbar-thin">
        {isLoading ? (
          <div className="flex items-center justify-center h-64">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-cyan-500"></div>
          </div>
        ) : filteredBooks.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filteredBooks.map((item) => {
              const book = item.books;
              const progressPercentage = Math.round(item.completion_pct * 100);
              const isCompleted = item.status === 'completed';

              return (
                <div 
                  key={book.id} 
                  onClick={() => onNavigate('Book Info', book.id)}
                  className="group bg-bg2 rounded-2xl border border-border overflow-hidden cursor-pointer hover:border-cyan-500/30 hover:shadow-xl hover:shadow-cyan-500/5 transition-all duration-300"
                >
                  <div className="aspect-[2/3] relative overflow-hidden bg-bg3">
                    <img 
                      src={book.cover_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png'} 
                      alt={book.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    {isCompleted && (
                      <div className="absolute top-2 right-2 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center shadow-lg border-2 border-bg2">
                        <CheckCircle2 className="w-5 h-5 text-white" />
                      </div>
                    )}
                    <div className="absolute inset-x-0 bottom-0 p-4 bg-gradient-to-t from-black/80 via-black/40 to-transparent translate-y-2 group-hover:translate-y-0 transition-transform">
                      <div className="flex items-center gap-2 text-white/90 text-xs font-medium mb-2 opacity-0 group-hover:opacity-100 transition-opacity delay-75">
                        <BookOpen className="w-3 h-3" />
                        {item.current_page} / {book.total_pages} pages
                      </div>
                      <div className="h-1.5 w-full bg-white/20 rounded-full overflow-hidden backdrop-blur-sm">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${isCompleted ? 'bg-green-500' : 'bg-cyan-500'}`}
                          style={{ width: `${progressPercentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <h3 className="font-bold text-text text-sm line-clamp-2 group-hover:text-cyan-400 transition-colors mb-1">
                      {book.title}
                    </h3>
                    <p className="text-text3 text-xs truncate font-medium">
                      {book.author}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center h-64 text-center">
            <div className="w-16 h-16 bg-bg2 rounded-full flex items-center justify-center mb-4 border border-border">
              <BookOpen className="w-8 h-8 text-text3" />
            </div>
            <h3 className="text-xl font-bold text-text mb-2">No books found</h3>
            <p className="text-text2">
              {searchQuery ? "No books match your search." : "You haven't added any books to your library yet."}
            </p>
            {!searchQuery && (
              <button 
                onClick={() => onNavigate('Library')}
                className="mt-6 px-6 py-2.5 bg-gradient-to-r from-cyan-500 to-accent text-white rounded-xl font-bold shadow-lg shadow-cyan-500/20 hover:shadow-cyan-500/40 hover:-translate-y-0.5 transition-all"
              >
                Explore Library
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default YourLibraryPage;
