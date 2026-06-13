import React, { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { BookOpen, Star, Users, Clock, ArrowLeft, BookmarkPlus, Play, CheckCircle, XCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const BookInfoPage = ({ bookId, onBack, onStartReading }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [book, setBook] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdded, setIsAdded] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [forYouBooks, setForYouBooks] = useState([]);
  const [userRating, setUserRating] = useState(0);

  useEffect(() => {
    if (!bookId) {
      setIsLoading(false);
      return;
    }
    const token = localStorage.getItem('synapse_token');
    
    apiFetch(`/api/books/${bookId}`)
      .then(res => res.json())
      .then(data => {
        if (data.book) {
          setBook(data.book);
        }
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error fetching book:', err);
        setIsLoading(false);
      });

    apiFetch(`/api/books/${bookId}/similar`)
      .then(res => res.json())
      .then(data => setSimilarBooks(data.books || []))
      .catch(console.error);

    if (token) {
      apiFetch('/api/books/for-you', { headers: { 'Authorization': `Bearer ${token}` } })
        .then(res => res.json())
        .then(data => setForYouBooks(data.books || []))
        .catch(console.error);
    }

    if (token && !isAdmin) {
      apiFetch(`/api/progress`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.progress) {
          const bookProgress = data.progress.find(p => p.books.id === bookId);
          if (bookProgress) {
            setIsAdded(true);
            if (bookProgress.current_page > 0) {
              setHasStarted(true);
            }
          }
        }
      })
      .catch(err => console.error('Error fetching progress:', err));

      apiFetch(`/api/books/${bookId}/rating`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
      .then(res => res.json())
      .then(data => {
        if (data.rating) setUserRating(data.rating);
      })
      .catch(err => console.error('Error fetching rating:', err));
    }
  }, [bookId, isAdmin]);

  const [isAdding, setIsAdding] = useState(false);

  const handleRate = async (rating) => {
    setUserRating(rating);
    try {
      const token = localStorage.getItem('synapse_token');
      await apiFetch(`/api/books/${bookId}/rate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ rating })
      });
      // Updating average visually could require refetching book, but we'll let it be optimistic
    } catch(err) {
      console.error(err);
    }
  };

  const handleAddToLibrary = async () => {
    if (isAdded || isAdding) return;
    setIsAdding(true);
    try {
      const token = localStorage.getItem('synapse_token');
      const res = await apiFetch('/api/progress/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ book_id: bookId, current_page: 0 })
      });
      if (res.ok) {
        setIsAdded(true);
      }
    } catch (err) {
      console.error('Failed to add to library', err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleRemoveFromLibrary = async () => {
    if (!isAdded || isAdding) return;
    setIsAdding(true);
    try {
      const token = localStorage.getItem('synapse_token');
      const res = await apiFetch(`/api/progress/${bookId}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setIsAdded(false);
        setHasStarted(false);
      }
    } catch (err) {
      console.error('Failed to remove from library', err);
    } finally {
      setIsAdding(false);
    }
  };

  const handleResetProgress = async () => {
    if (!hasStarted || isAdding) return;
    setIsAdding(true);
    try {
      const token = localStorage.getItem('synapse_token');
      const res = await apiFetch(`/api/progress/${bookId}/reset`, {
        method: 'POST',
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (res.ok) {
        setHasStarted(false);
      }
    } catch (err) {
      console.error('Failed to reset progress', err);
    } finally {
      setIsAdding(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen bg-bg items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="flex min-h-screen bg-bg items-center justify-center text-text2">
        <p>Book not found.</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-bg font-inter antialiased transition-colors duration-300">
      <main className="flex-1 flex flex-col min-h-screen relative">
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-[400px] bg-gradient-to-b from-purple-900/20 to-bg pointer-events-none"></div>

        <div className="max-w-6xl mx-auto px-6 lg:px-12 w-full pt-12 pb-24 relative z-10">
          
          {/* Back Button */}
          <button onClick={onBack} className="flex items-center gap-2 text-text3 hover:text-text mb-8 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-bold uppercase tracking-wider text-sm">Back to Library</span>
          </button>

          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
            {/* Left Column - Cover & Actions */}
            <div className="lg:w-1/3 flex flex-col gap-8 shrink-0">
              <div className="w-full aspect-[2/3] rounded-3xl overflow-hidden shadow-2xl shadow-purple-500/10 border border-border bg-bg2 relative group">
                {book.cover_url ? (
                  <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                ) : (
                  <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500/10 to-cyan-500/10">
                    <BookOpen className="w-24 h-24 text-purple-600/50" />
                  </div>
                )}
                <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-3xl pointer-events-none"></div>
              </div>

              <div className="flex flex-col gap-4">
                <button onClick={onStartReading} className="w-full py-4 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-2xl font-bold text-white shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all transform hover:-translate-y-1 flex items-center justify-center gap-3 text-lg">
                  <Play className="w-5 h-5 fill-current" />
                  {hasStarted ? 'Continue Reading' : 'Start Reading'}
                </button>
                {!isAdmin && (
                  <>
                    <button 
                      onClick={isAdded ? handleRemoveFromLibrary : handleAddToLibrary}
                      disabled={isAdding}
                      className={`w-full py-4 border-2 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 text-lg ${isAdded ? 'bg-red-500/10 border-red-500/20 text-red-600 hover:bg-red-500/20' : 'bg-bg2 border-border text-text hover:border-purple-300 hover:text-purple-600'}`}
                    >
                      {isAdded ? (
                        <>
                          <XCircle className="w-5 h-5" />
                          Remove from Library
                        </>
                      ) : (
                        <>
                          <BookmarkPlus className="w-5 h-5" />
                          Add to Library
                        </>
                      )}
                    </button>
                    {hasStarted && (
                      <button 
                        onClick={handleResetProgress}
                        disabled={isAdding}
                        className="w-full py-4 border-2 rounded-2xl font-bold transition-all flex items-center justify-center gap-3 text-lg bg-orange-500/10 border-orange-500/20 text-orange-600 hover:bg-orange-500/20"
                      >
                        <RefreshCw className="w-5 h-5" />
                        Reset Progress
                      </button>
                    )}
                  </>
                )}
              </div>
            </div>

            {/* Right Column - Info */}
            <div className="flex-1 flex flex-col justify-center">
              <div className="flex flex-wrap items-center gap-3 mb-4">
                {book.difficulty_level && (
                  <span className="px-3 py-1.5 bg-accent-soft text-purple-700 border-accent/20 rounded-xl text-xs font-bold border uppercase tracking-widest">
                    {book.difficulty_level}
                  </span>
                )}
                {book.genres && book.genres.length > 0 && book.genres.map(genre => (
                  <span key={genre} className="px-3 py-1.5 bg-cyan-500/10 text-cyan-700 border-cyan-500/20 rounded-xl text-xs font-bold border uppercase tracking-widest">
                    {genre}
                  </span>
                ))}
              </div>

              <h1 className="text-4xl lg:text-6xl font-display font-bold text-text mb-4 leading-tight break-words">
                {book.title}
              </h1>

              <div className="text-xl text-cyan-600 font-medium mb-8 flex items-center gap-3 break-words">
                <Users className="w-6 h-6 shrink-0" />
                {book.author}
              </div>

              <div className="flex flex-wrap items-center gap-8 mb-10 pb-10 border-b border-border">
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-text3 uppercase tracking-widest">Rating</span>
                  <span className="text-lg font-bold text-text flex items-center gap-2">
                    <Star className="w-5 h-5 text-orange-500 fill-current" /> {book.avg_rating > 0 ? book.avg_rating : 'New'} <span className="text-sm font-normal text-text3">({book.total_ratings || 0})</span>
                  </span>
                </div>
                {!isAdmin && (
                  <div className="flex flex-col gap-1 border-l border-border pl-8">
                    <span className="text-xs font-bold text-text3 uppercase tracking-widest">Your Rating</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => handleRate(star)}
                          className={`focus:outline-none transition-transform hover:scale-110 ${star <= userRating ? 'text-orange-500' : 'text-text3/50 hover:text-orange-300'}`}
                        >
                          <Star className={`w-5 h-5 ${star <= userRating ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex flex-col gap-1 border-l border-border pl-8">
                  <span className="text-xs font-bold text-text3 uppercase tracking-widest">Pages</span>
                  <span className="text-lg font-bold text-text flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-text2" /> {book.total_pages || '?'}
                  </span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs font-bold text-text3 uppercase tracking-widest">Est. Time</span>
                  <span className="text-lg font-bold text-text flex items-center gap-2">
                    <Clock className="w-5 h-5 text-text2" /> {Math.max(1, Math.floor((book.total_pages || 100) / 30))}h read
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                <h3 className="text-2xl font-display font-bold text-text">About this Book</h3>
                <p className="text-text2 text-lg leading-relaxed">
                  {book.description || 'No detailed description available for this book. Dive in to explore its contents!'}
                </p>
              </div>

              {book.tags && book.tags.length > 0 && (
                <div className="mt-10">
                  <h4 className="text-sm font-bold text-text3 uppercase tracking-widest mb-4">Tags</h4>
                  <div className="flex flex-wrap gap-2">
                    {book.tags.map(tag => (
                      <span key={tag} className="px-3 py-1.5 bg-bg2 border border-border text-text2 rounded-lg text-xs font-semibold hover:border-purple-300 transition-colors cursor-pointer">
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {similarBooks.length > 0 && (
            <div className="mt-16 border-t border-border pt-12">
              <h3 className="text-2xl font-display font-bold text-text mb-6">Similar Books</h3>
              <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin">
                {similarBooks.map(sb => (
                  <div key={sb.id} onClick={() => window.location.href = `/app?tab=books&book=${sb.id}`} className="w-40 lg:w-48 shrink-0 cursor-pointer group">
                    <img src={sb.cover_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png'} alt={sb.title} className="w-full aspect-[2/3] object-cover rounded-2xl shadow-md group-hover:shadow-xl transition-all mb-3 border border-border" />
                    <h4 className="font-bold text-sm text-text line-clamp-2 group-hover:text-cyan-600 transition-colors">{sb.title}</h4>
                  </div>
                ))}
              </div>
            </div>
          )}

          {forYouBooks.length > 0 && (
            <div className="mt-12 border-t border-border pt-12">
              <h3 className="text-2xl font-display font-bold text-text mb-6">Recommended For You</h3>
              <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-thin">
                {forYouBooks.map(sb => (
                  <div key={sb.id} onClick={() => window.location.href = `/app?tab=books&book=${sb.id}`} className="w-40 lg:w-48 shrink-0 cursor-pointer group">
                    <img src={sb.cover_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png'} alt={sb.title} className="w-full aspect-[2/3] object-cover rounded-2xl shadow-md group-hover:shadow-xl transition-all mb-3 border border-border" />
                    <h4 className="font-bold text-sm text-text line-clamp-2 group-hover:text-cyan-600 transition-colors">{sb.title}</h4>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default BookInfoPage;
