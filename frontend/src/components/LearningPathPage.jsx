import React, { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { ArrowLeft, BookOpen, Target, ChevronDown, ChevronRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const CurriculumSection = ({ secNum, books, onBookSelect, defaultExpanded = true }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className="space-y-4">
      <h3 
        className="text-base md:text-lg font-bold text-text border-b border-border pb-2 flex items-center justify-between cursor-pointer group hover:border-purple-600/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-purple-600/20 text-purple-500 flex items-center justify-center text-[10px] md:text-xs shrink-0">{secNum}</span>
          <span className="truncate">Section {secNum}</span>
        </div>
        <div className="flex items-center gap-2 text-text3 group-hover:text-purple-600 transition-colors shrink-0">
          <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest">{books.length} Books</span>
          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </div>
      </h3>
      
      {isExpanded && (
        <div className="space-y-3 md:space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          {books.map((b, idx) => (
            <div 
              key={idx} 
              className="bg-bg2 border border-border p-4 md:p-6 rounded-xl md:rounded-2xl flex gap-4 md:gap-6 hover:border-purple-600/50 transition-colors cursor-pointer group"
              onClick={() => onBookSelect && onBookSelect(b.books.id)}
            >
              {b.books.cover_url ? (
                <img src={b.books.cover_url} alt={b.books.title} className="w-10 h-14 md:w-12 md:h-16 object-cover rounded shadow-sm border border-border flex-shrink-0" />
              ) : (
                <div className="w-10 h-14 md:w-12 md:h-16 bg-bg rounded flex items-center justify-center text-lg md:text-xl font-black text-text3 group-hover:text-purple-600 group-hover:bg-purple-600/10 transition-all flex-shrink-0 border border-border">
                  {idx + 1}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-3">
                  <h3 className="text-base md:text-xl font-bold text-text group-hover:text-purple-500 transition-colors truncate">{b.books.title}</h3>
                  {b.progress && (
                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full shrink-0 ${
                      b.progress.status === 'completed'
                        ? 'bg-green-500/10 text-green-600 border border-green-500/20'
                        : 'bg-blue-500/10 text-blue-600 border border-blue-500/20'
                    }`}>
                      {b.progress.status === 'completed' ? 'Completed' : `${Math.round((b.progress.completion_pct || 0) * 100)}%`}
                    </span>
                  )}
                  {!b.progress && (
                    <span className="text-xs text-text3 px-2 py-0.5 rounded-full bg-bg border border-border shrink-0">Not started</span>
                  )}
                </div>
                <p className="text-text3 text-xs md:text-sm mt-1 truncate">{b.books.author}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const LearningPathPage = ({ pathId, onBack, onBookSelect, onNotify }) => {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [pathData, setPathData] = useState(null);
  const [books, setBooks] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    if (pathId) {
      apiFetch(`/api/learningPaths/${pathId}`)
        .then(res => res.json())
        .then(data => {
          setPathData(data.path);
          setBooks(data.books || []);
          setSections(data.sections || []);
          if (data.isEnrolled) setIsEnrolled(true);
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
    return <div className="min-h-screen bg-bg text-text p-4 md:p-8">Path not found</div>;
  }

  const isOwner = pathData.is_ai_generated && (user.id === pathData.user_id || isAdmin);

  return (
    <div className="min-h-screen bg-bg font-inter p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">
        <button onClick={onBack} className="flex items-center gap-2 text-text3 hover:text-text transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back
        </button>

        <div className="bg-bg2 border border-border p-6 md:p-10 rounded-[2rem] md:rounded-[3rem] relative overflow-hidden flex flex-col lg:flex-row gap-6 md:gap-10 lg:items-center">
           <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/5 rounded-full -mr-32 -mt-32 blur-3xl" />
           {pathData.cover_url && (
             <img src={pathData.cover_url} alt={pathData.title} className="w-full lg:w-1/3 aspect-[4/3] rounded-2xl md:rounded-3xl object-cover shadow-2xl border border-border/50 relative z-10" />
           )}
           <div className="relative z-10 space-y-4 md:space-y-6 flex-1 min-w-0">
             <div className="flex items-center gap-3 text-purple-600 text-xs md:text-sm font-bold uppercase tracking-wider">
               <Target className="w-4 h-4 md:w-5 md:h-5" /> {pathData.difficulty_level || 'Beginner'}
             </div>
             <h1 className="text-3xl md:text-5xl lg:text-6xl font-display font-bold text-text leading-tight">{pathData.title}</h1>
             <p className="text-text2 text-base md:text-lg max-w-2xl leading-relaxed">{pathData.description}</p>
             <div className="flex gap-2 md:gap-3 pt-4 border-t border-border/50 flex-wrap">
               {pathData.tags && pathData.tags.map((tag, i) => (
                 <span key={i} className="px-2.5 py-1 bg-bg rounded-full text-[10px] md:text-xs font-bold text-text3 border border-border">
                   #{tag}
                 </span>
               ))}
             </div>
              <div className="pt-4">
                  {(!isAdmin || pathData.is_ai_generated) && (
                   <button 
                    onClick={() => {
                      if (!isAuthenticated) { onNotify?.('Please log in to enroll in a learning path.'); return; }
                      if (isEnrolled) {
                        setEnrolling(true);
                        apiFetch(`/api/learningPaths/${pathId}/unenroll`, { method: 'DELETE' })
                          .then(res => res.json())
                          .then(data => {
                            if (data.success) {
                              if (isOwner) {
                                onNotify?.('Learning path deleted successfully');
                                onBack?.();
                              } else {
                                setIsEnrolled(false);
                              }
                            }
                            setEnrolling(false);
                          })
                          .catch(err => {
                            console.error(err);
                            setEnrolling(false);
                          });
                     } else {
                       setEnrolling(true);
                       apiFetch(`/api/learningPaths/${pathId}/enroll`, { method: 'POST' })
                         .then(res => res.json())
                         .then(data => {
                           if (data.success || data.error === 'Already enrolled in this path') {
                             setIsEnrolled(true);
                           }
                           setEnrolling(false);
                         })
                         .catch(err => {
                           console.error(err);
                           setEnrolling(false);
                         });
                     }
                   }}
                   disabled={enrolling}
                   className={`w-full sm:w-auto px-8 py-3.5 md:py-4 rounded-xl md:rounded-2xl font-bold transition-all shadow-md ${isEnrolled ? 'bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20' : 'gradient-brand text-white hover:shadow-lg hover:-translate-y-0.5'}`}
                 >
                    {enrolling ? 'Processing...' : isEnrolled ? (isOwner ? 'Delete Learning Path' : 'Unenroll') : 'Start Learning Path'}
                 </button>
                )}
             </div>
           </div>
        </div>

        <div className="space-y-6 md:space-y-8">
          <h2 className="text-xl md:text-2xl font-display font-bold text-text flex items-center gap-2">
            <BookOpen className="w-5 h-5 md:w-6 md:h-6 text-purple-600" /> Curriculum
          </h2>
          <div className="space-y-6 md:space-y-8">
            {books.length === 0 ? (
              <div className="text-text3 text-sm italic p-4 bg-bg2 rounded-xl border border-border">No books assigned yet.</div>
            ) : (
              (() => {
                const sectionsMap = {};
                books.forEach(b => {
                  if (!b.books) return;
                  const sec = b.section || 1;
                  if (!sectionsMap[sec]) sectionsMap[sec] = [];
                  sectionsMap[sec].push(b);
                });
                const sectionKeys = Object.keys(sectionsMap).map(Number).sort((a, b) => a - b);
                
                return sectionKeys.map(secNum => (
                  <CurriculumSection 
                    key={secNum} 
                    secNum={secNum} 
                    books={sectionsMap[secNum]} 
                    onBookSelect={onBookSelect}
                    defaultExpanded={secNum === 1}
                  />
                ));
              })()
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPathPage;
