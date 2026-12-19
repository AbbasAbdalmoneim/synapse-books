import { useState, useEffect } from 'react';
import { prefetchBook } from '../lib/bookCache';
import { apiFetch } from '../lib/api';
import { ArrowLeft, BookOpen, Sparkles, Users, ArrowRight } from 'lucide-react';

const TopicPage = ({ topicId, onBookSelect, onBack }) => {
  const [books, setBooks] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  // Topic Details Dictionary
  const topicDetails = {
    'UI/UX': {
      title: 'UI/UX Design',
      description: 'Learn how to design beautiful, accessible, and user-friendly interfaces. Master wireframing, prototyping, and user psychology.',
    },
    'Cyber Security': {
      title: 'Cyber Security',
      description: 'Protect systems, networks, and programs from digital attacks. Learn ethical hacking, cryptography, and network defense.',
    },
    'Data': {
      title: 'Data & Analytics',
      description: 'Dive into data analysis, machine learning, and data science. Extract insights and build models from raw data.',
    },
    'Web': {
      title: 'Web Development',
      description: 'Build modern web applications using the latest frameworks. Master both frontend and backend technologies.',
    },
    'Math': {
      title: 'Mathematics',
      description: 'Explore the mathematical foundations of computer science, AI, and cryptography. Solidify your logic and problem-solving skills.',
    }
  };

  const details = topicDetails[topicId] || { title: topicId, description: `Explore all books related to ${topicId}.` };

  useEffect(() => {
    setIsLoading(true);
    let url = `/api/books?limit=1000&genre=${encodeURIComponent(topicId)}`;
    apiFetch(url)
      .then(res => res.json())
      .then(data => {
        setBooks(data.books || []);
        setIsLoading(false);
      })
      .catch(err => {
        console.error('Error fetching books for topic:', err);
        setIsLoading(false);
      });
  }, [topicId]);

  return (
    <div className="min-h-screen bg-bg transition-colors duration-300">
      <main className="pt-24 lg:pt-32 pb-24">
        {/* Header Section */}
        <section className="px-6 lg:px-12 mb-12">
          <div className="max-w-7xl mx-auto">
            <button 
              onClick={onBack}
              className="flex items-center gap-2 text-text2 hover:text-purple-600 font-bold text-sm mb-6 transition-colors uppercase tracking-wider"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Library
            </button>
            <div className="bg-bg2 border border-border rounded-3xl p-10 md:p-16 relative overflow-hidden shadow-sm">
              <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-purple-500/10 blur-[120px] rounded-full pointer-events-none -translate-y-1/2 translate-x-1/2" />
              <div className="relative z-10 max-w-2xl">
                <h1 className="text-4xl md:text-5xl font-display font-extrabold text-text mb-6">
                  {details.title}
                </h1>
                <p className="text-lg text-text2 leading-relaxed font-medium">
                  {details.description}
                </p>
                <div className="mt-8 inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-soft text-purple-700 font-bold text-sm border border-accent/20">
                  <BookOpen className="w-4 h-4" />
                  {books.length} {books.length === 1 ? 'Book' : 'Books'} Available
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Books Grid */}
        <section className="px-6 lg:px-12">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {isLoading ? (
                <div className="text-center py-12 col-span-full">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                  <p className="text-text2 font-bold">Loading books...</p>
                </div>
              ) : books.length === 0 ? (
                <div className="text-center py-12 col-span-full bg-bg2 rounded-3xl border border-border">
                  <p className="text-text2 py-8 font-bold">No books found in this topic.</p>
                </div>
              ) : (
                books.map((book) => (
                  <div key={book.id} onPointerEnter={() => prefetchBook(book.id)} onClick={() => onBookSelect && onBookSelect(book.id)} className="bg-bg2 flex flex-col h-full rounded-3xl p-6 border border-border hover:border-purple-300 hover:shadow-2xl hover:shadow-purple-500/5 transition-all group cursor-pointer">
                    <div className="w-full h-56 mb-6 rounded-2xl overflow-hidden shadow-xl bg-gradient-to-br from-purple-500/10 to-cyan-500/5 flex items-center justify-center border border-border group-hover:scale-105 transition-transform duration-500 shrink-0">
                      {book.cover_url ? (
                        <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                      ) : (
                        <BookOpen className="w-12 h-12 text-purple-600 mb-2 mx-auto" />
                      )}
                    </div>
                    
                    <div className="flex-1 flex flex-col justify-between">
                      <div className="mb-6">
                        <div className="flex flex-wrap items-start gap-2 mb-2">
                          <h4 className="font-display font-bold text-text text-xl line-clamp-2" title={book.title}>{book.title}</h4>
                        </div>
                        {book.difficulty_level && (
                          <span className="inline-block mb-3 px-2.5 py-1 bg-accent-soft text-purple-700 border-accent/20 rounded-lg text-[10px] font-bold border uppercase tracking-wider">
                            {book.difficulty_level}
                          </span>
                        )}
                        <div className="flex flex-wrap items-center gap-4 text-xs font-bold text-text3 uppercase tracking-tighter">
                          <span className="flex items-center gap-1.5"><Users className="w-3.5 h-3.5" /> {book.author || 'Unknown Author'}</span>
                        </div>
                      </div>

                      <div className="bg-bg rounded-2xl p-5 border border-border relative flex-1">
                        <Sparkles className="w-4 h-4 text-purple-600 absolute -top-2 -left-2 bg-bg2 rounded-full p-0.5" />
                        <p className="text-text2 leading-relaxed text-sm italic line-clamp-3">
                          {book.description || 'No description available for this book.'}
                        </p>
                      </div>
                      
                      <div className="mt-6 flex justify-end">
                        <div className="inline-flex items-center text-purple-600 text-sm font-bold uppercase tracking-widest group-hover:gap-2 transition-all">
                          Read Book
                          <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
};

export default TopicPage;
