import React, { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { ArrowLeft, BookOpen, Target } from 'lucide-react';

const LearningPathPage = ({ pathId, onBack, onBookSelect }) => {
  const [pathData, setPathData] = useState(null);
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (pathId) {
      apiFetch(`/api/admin/learning-path/${pathId}`)
        .then(res => res.json())
        .then(data => {
          setPathData(data.path);
          setBooks(data.books || []);
          setLoading(false);
        })
        .catch(err => {
          console.error(err);
          setLoading(false);
        });
    }
  }, [pathId]);

  if (loading) {
    return <div className="min-h-screen bg-bg flex items-center justify-center"><div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div></div>;
  }

  if (!pathData) {
    return <div className="min-h-screen bg-bg text-text p-8">Path not found</div>;
  }

  return (
    <div className="min-h-screen bg-bg font-inter p-8 pt-24">
      <div className="max-w-4xl mx-auto space-y-8">
        <button onClick={onBack} className="flex items-center gap-2 text-text3 hover:text-text transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="bg-bg2 border border-border p-8 rounded-3xl relative overflow-hidden flex flex-col md:flex-row gap-8 items-center">
           <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/5 rounded-full -mr-32 -mt-32 blur-3xl" />
           {pathData.cover_url && (
             <img src={pathData.cover_url} alt={pathData.title} className="w-full md:w-1/3 aspect-[4/3] rounded-2xl object-cover shadow-xl border border-border/50 relative z-10" />
           )}
           <div className="relative z-10 space-y-6 flex-1">
             <div className="flex items-center gap-3 text-purple-600 text-sm font-bold uppercase tracking-wider">
               <Target className="w-5 h-5" /> {pathData.difficulty_level || 'Beginner'}
             </div>
             <h1 className="text-4xl md:text-5xl font-syne font-bold text-text">{pathData.title}</h1>
             <p className="text-text2 text-lg max-w-2xl">{pathData.description}</p>
             <div className="flex gap-4 pt-4 border-t border-border/50 flex-wrap">
               {pathData.tags && pathData.tags.map((tag, i) => (
                 <span key={i} className="px-3 py-1 bg-bg rounded-full text-xs font-bold text-text3 border border-border">
                   #{tag}
                 </span>
               ))}
             </div>
           </div>
        </div>

        <div className="space-y-6">
          <h2 className="text-2xl font-syne font-bold text-text flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-purple-600" /> Curriculum
          </h2>
          <div className="space-y-4">
            {books.map((b, idx) => (
              <div 
                key={idx} 
                className="bg-bg2 border border-border p-6 rounded-2xl flex gap-6 hover:border-purple-600/50 transition-colors cursor-pointer group"
                onClick={() => onBookSelect && onBookSelect(b.books.id)}
              >
                {b.books.cover_url ? (
                  <img src={b.books.cover_url} alt={b.books.title} className="w-12 h-16 object-cover rounded shadow-sm border border-border flex-shrink-0" />
                ) : (
                  <div className="w-12 h-16 bg-bg rounded flex items-center justify-center text-xl font-black text-text3 group-hover:text-purple-600 group-hover:bg-purple-600/10 transition-all flex-shrink-0 border border-border">
                    {idx + 1}
                  </div>
                )}
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-text group-hover:text-purple-500 transition-colors">{b.books.title}</h3>
                  <p className="text-text3 text-sm mt-1">{b.books.author}</p>
                </div>
              </div>
            ))}
            {books.length === 0 && (
              <div className="text-text3 italic p-4 bg-bg2 rounded-xl border border-border">No books assigned to this path yet.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPathPage;
