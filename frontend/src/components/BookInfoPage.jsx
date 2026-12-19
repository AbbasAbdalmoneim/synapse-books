import { useState, useEffect, useRef } from 'react';
import { apiFetch } from '../lib/api';
import { getCachedBook, fetchBook } from '../lib/bookCache';
import { BookOpen, Star, Users, Clock, ArrowLeft, BookmarkPlus, Play, XCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { FALLBACK_BOOK_COVER } from '../lib/constants';

const BookInfoPage = ({ bookId, onBack, onStartReading, onNavigate }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [book, setBook] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAdded, setIsAdded] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [similarBooks, setSimilarBooks] = useState([]);
  const [userRating, setUserRating] = useState(0);

  // Start downloading the reader's code now, so "Start Reading" opens fast
  useEffect(() => {
    const t = setTimeout(() => { import('./CoreChapterReadingPage').catch(() => {}); }, 800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    // Show what we already know about this book immediately
    const cached = getCachedBook(bookId);
    setIsLoading(!cached);
    setBook(cached?.book || null);
    setIsAdded(false);
    setHasStarted(false);
    setUserRating(0);

    if (!bookId) {
      setIsLoading(false);
      return;
    }
    const token = localStorage.getItem('synapse_token');
    
    fetchBook(bookId)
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

    if (token && !isAdmin) {
      apiFetch(`/api/progress`)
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

      apiFetch(`/api/books/${bookId}/rating`)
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
        method: 'DELETE'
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
        method: 'POST'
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

  const [marqueePaused, setMarqueePaused] = useState(false);
  const pauseTimeoutRef = useRef(null);

  const handleMarqueeTouchStart = () => {
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    setMarqueePaused(true);
  };

  const handleMarqueeTouchEnd = () => {
    if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    pauseTimeoutRef.current = setTimeout(() => setMarqueePaused(false), 3000);
  };

  const handleMarqueeMouseEnter = () => setMarqueePaused(true);
  const handleMarqueeMouseLeave = () => setMarqueePaused(false);

  useEffect(() => {
    return () => {
      if (pauseTimeoutRef.current) clearTimeout(pauseTimeoutRef.current);
    };
  }, []);

  // Show skeleton if loading OR if we have stale data from a previous book
  if (isLoading || (book && String(book.id) !== String(bookId))) {
    return (
      <div className="flex min-h-screen bg-bg font-inter antialiased transition-colors duration-300 overflow-x-hidden">
        <main className="flex-1 flex flex-col min-h-screen relative w-full min-w-0">
          <div className="absolute top-0 left-0 w-full h-[400px] bg-gradient-to-b from-purple-900/20 to-bg pointer-events-none"></div>
          
          <div className="max-w-6xl mx-auto px-6 lg:px-12 w-full pt-12 pb-24 relative z-10">
            {/* Back Button Skeleton */}
            <div className="w-32 h-6 bg-bg2 rounded animate-pulse mb-8"></div>

            <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
              
              {/* Left Column (Cover + Actions) */}
              <div className="w-full lg:w-1/3 flex flex-col gap-6 md:gap-8 shrink-0">
                <div className="flex flex-row lg:flex-col gap-6 items-start">
                  {/* Cover Skeleton */}
                  <div className="w-32 sm:w-48 lg:w-full shrink-0 aspect-[2/3] rounded-2xl lg:rounded-3xl bg-bg2 animate-pulse shadow-2xl shadow-purple-500/5"></div>
                  
                  {/* Title Mobile Skeleton */}
                  <div className="flex-1 lg:hidden flex flex-col justify-center min-w-0 gap-3 w-full">
                    <div className="w-16 h-6 bg-bg2 rounded animate-pulse"></div>
                    <div className="w-full h-8 bg-bg2 rounded animate-pulse"></div>
                    <div className="w-2/3 h-8 bg-bg2 rounded animate-pulse"></div>
                    <div className="w-1/2 h-5 bg-bg2 rounded animate-pulse mt-2"></div>
                  </div>
                </div>

                {/* Buttons Skeleton */}
                <div className="flex flex-col gap-4">
                  <div className="w-full h-14 bg-bg2 rounded-xl animate-pulse"></div>
                  <div className="w-full h-14 bg-bg2 rounded-xl animate-pulse"></div>
                </div>
              </div>

              {/* Right Column (Content) */}
              <div className="flex-1 flex flex-col min-w-0">
                {/* Title Desktop Skeleton */}
                <div className="hidden lg:block mb-8">
                  <div className="w-20 h-7 bg-bg2 rounded animate-pulse mb-4"></div>
                  <div className="w-3/4 h-12 bg-bg2 rounded animate-pulse mb-3"></div>
                  <div className="w-1/2 h-12 bg-bg2 rounded animate-pulse mb-4"></div>
                  <div className="w-1/3 h-6 bg-bg2 rounded animate-pulse"></div>
                </div>

                {/* Stats Row Skeleton */}
                <div className="flex flex-wrap gap-4 mb-8">
                  <div className="w-24 h-24 sm:w-32 sm:h-24 bg-bg2 rounded-2xl animate-pulse"></div>
                  <div className="w-24 h-24 sm:w-32 sm:h-24 bg-bg2 rounded-2xl animate-pulse"></div>
                  <div className="w-24 h-24 sm:w-32 sm:h-24 bg-bg2 rounded-2xl animate-pulse"></div>
                </div>

                {/* Description Skeleton */}
                <div className="space-y-3 mb-10">
                  <div className="w-full h-4 bg-bg2 rounded animate-pulse"></div>
                  <div className="w-full h-4 bg-bg2 rounded animate-pulse"></div>
                  <div className="w-full h-4 bg-bg2 rounded animate-pulse"></div>
                  <div className="w-5/6 h-4 bg-bg2 rounded animate-pulse"></div>
                  <div className="w-4/6 h-4 bg-bg2 rounded animate-pulse"></div>
                </div>
              </div>
            </div>
          </div>
        </main>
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

  const renderBookCard = (book, key) => (
    <div key={key} onClick={() => onNavigate && onNavigate('Book Info', book.id)} className="w-40 lg:w-48 shrink-0 cursor-pointer group">
      <img src={book.cover_url || FALLBACK_BOOK_COVER} alt={book.title} className="w-full aspect-[2/3] object-cover rounded-2xl shadow-md group-hover:shadow-xl transition-all mb-3 border border-border" />
      <h4 className="font-bold text-sm text-text line-clamp-2 group-hover:text-accent transition-colors">{book.title}</h4>
    </div>
  );

  return (
    <div className="flex min-h-screen bg-bg font-inter antialiased transition-colors duration-300 overflow-x-hidden">
      <style>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .marquee-track { animation: marquee 50s linear infinite; will-change: transform; }
        .marquee-track:hover { animation-play-state: paused; }
      `}</style>
      <main className="flex-1 flex flex-col min-h-screen relative w-full min-w-0">
        {/* Decorative Background */}
        <div className="absolute top-0 left-0 w-full h-[400px] bg-gradient-to-b from-purple-900/20 to-bg pointer-events-none"></div>

        <div className="max-w-6xl mx-auto px-6 lg:px-12 w-full pt-12 pb-24 relative z-10">
          
          {/* Back Button */}
          <button onClick={onBack} className="flex items-center gap-2 text-text3 hover:text-text mb-8 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span className="font-bold uppercase tracking-wider text-sm">Back to Library</span>
          </button>

          <div className="flex flex-col lg:flex-row gap-8 lg:gap-16">
            
            {/* Mobile Header (Cover + Title) & Actions */}
            <div className="w-full lg:w-1/3 flex flex-col gap-6 md:gap-8 shrink-0">
              
              {/* Cover + Title Row (Mobile) / Cover only (Desktop) */}
              <div className="flex flex-row lg:flex-col gap-6 items-start">
                
                {/* Cover */}
                <div className="w-32 sm:w-48 lg:w-full shrink-0 aspect-[2/3] rounded-2xl lg:rounded-3xl overflow-hidden shadow-2xl shadow-purple-500/10 border border-border bg-bg2 relative group">
                  {book.cover_url ? (
                    <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-purple-500/10 to-cyan-500/10">
                      <BookOpen className="w-12 h-12 lg:w-24 lg:h-24 text-purple-600/50" />
                    </div>
                  )}
                  <div className="absolute inset-0 ring-1 ring-inset ring-white/10 rounded-2xl lg:rounded-3xl pointer-events-none"></div>
                </div>

                {/* Title (Mobile only) */}
                <div className="flex-1 lg:hidden flex flex-col justify-center min-w-0">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {book.difficulty_level && (
                      <span className="px-2 py-1 bg-accent-soft text-purple-700 border-accent/20 rounded-lg text-[10px] sm:text-xs font-bold border uppercase tracking-widest">
                        {book.difficulty_level}
                      </span>
                    )}
                  </div>
                  <h1 className="text-2xl sm:text-3xl font-display font-bold text-text mb-3 leading-tight break-words">
                    {book.title}
                  </h1>
                  <div className="text-base sm:text-lg text-cyan-600 font-medium flex items-center gap-2 break-words">
                    <Users className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                    {book.author}
                  </div>
                </div>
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
            <div className="flex-1 flex flex-col justify-start min-w-0">
              
              {/* Title & Desktop Tags (Desktop only) */}
              <div className="hidden lg:block mb-8">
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
                <div className="text-xl text-cyan-600 font-medium flex items-center gap-3 break-words">
                  <Users className="w-6 h-6 shrink-0" />
                  {book.author}
                </div>
              </div>

              {/* Mobile Genres (since they were moved to desktop title area) */}
              <div className="flex lg:hidden flex-wrap items-center gap-2 mb-6">
                {book.genres && book.genres.length > 0 && book.genres.map(genre => (
                  <span key={genre} className="px-2 py-1 sm:px-3 sm:py-1.5 bg-cyan-500/10 text-cyan-700 border-cyan-500/20 rounded-lg sm:rounded-xl text-[10px] sm:text-xs font-bold border uppercase tracking-widest">
                    {genre}
                  </span>
                ))}
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-6 md:gap-8 mb-8 md:mb-10 pb-8 md:pb-10 border-b border-border">
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] md:text-xs font-bold text-text3 uppercase tracking-widest">Rating</span>
                  <span className="text-base md:text-lg font-bold text-text flex items-center gap-2">
                    <Star className="w-4 h-4 md:w-5 md:h-5 text-orange-500 fill-current" /> {book.avg_rating > 0 ? book.avg_rating : 'New'} <span className="text-xs md:text-sm font-normal text-text3">({book.total_ratings || 0})</span>
                  </span>
                </div>
                {!isAdmin && (
                  <div className="flex flex-col gap-1 sm:border-l sm:border-border sm:pl-8">
                    <span className="text-[10px] md:text-xs font-bold text-text3 uppercase tracking-widest">Your Rating</span>
                    <div className="flex items-center gap-1">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          onClick={() => handleRate(star)}
                          className={`focus:outline-none transition-transform hover:scale-110 ${star <= userRating ? 'text-orange-500' : 'text-text3/50 hover:text-orange-300'}`}
                        >
                          <Star className={`w-4 h-4 md:w-5 md:h-5 ${star <= userRating ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                    </div>
                  </div>
                )}
                <div className="flex flex-col gap-1 sm:border-l sm:border-border sm:pl-8">
                  <span className="text-[10px] md:text-xs font-bold text-text3 uppercase tracking-widest">Pages</span>
                  <span className="text-base md:text-lg font-bold text-text flex items-center gap-2">
                    <BookOpen className="w-4 h-4 md:w-5 md:h-5 text-text2" /> {book.total_pages || '?'}
                  </span>
                </div>
                <div className="flex flex-col gap-1 sm:border-l sm:border-border sm:pl-8">
                  <span className="text-[10px] md:text-xs font-bold text-text3 uppercase tracking-widest">Est. Time</span>
                  <span className="text-base md:text-lg font-bold text-text flex items-center gap-2">
                    <Clock className="w-4 h-4 md:w-5 md:h-5 text-text2" /> {Math.max(1, Math.floor((book.total_pages || 100) / 30))}h read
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

              {/* Mobile: marquee auto-scroll */}
              <div className="relative md:hidden">
                <div className="absolute left-0 top-0 bottom-0 w-16 bg-gradient-to-r from-bg2/40 to-transparent z-10 pointer-events-none" />
                <div className="absolute right-0 top-0 bottom-0 w-16 bg-gradient-to-l from-bg2/40 to-transparent z-10 pointer-events-none" />
                <div
                  className={marqueePaused ? 'overflow-x-auto rounded-2xl' : 'overflow-hidden rounded-2xl'}
                  onTouchStart={handleMarqueeTouchStart}
                  onTouchEnd={handleMarqueeTouchEnd}
                  onMouseEnter={handleMarqueeMouseEnter}
                  onMouseLeave={handleMarqueeMouseLeave}
                >
                  {marqueePaused ? (
                    <div className="flex gap-6 pb-4">
                      {similarBooks.map(sb => renderBookCard(sb, sb.id))}
                    </div>
                  ) : (
                    <div className="flex gap-6 marquee-track" style={{ width: 'max-content' }}>
                      {[...similarBooks, ...similarBooks].map((sb, idx) => renderBookCard(sb, `mob-${idx}`))}
                    </div>
                  )}
                </div>
              </div>

              {/* Desktop: normal scroll */}
              <div className="hidden md:flex md:gap-6 md:overflow-x-auto md:pb-4 md:scrollbar-thin">
                {similarBooks.map(sb => renderBookCard(sb, sb.id))}
              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
};

export default BookInfoPage;
