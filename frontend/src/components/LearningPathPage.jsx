import React, { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { ArrowLeft, BookOpen, Target } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LearningPathPage = ({ pathId, onBack, onBookSelect }) => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  const [pathData, setPathData] = useState(null);
  const [books, setBooks] = useState([]);
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [enrolling, setEnrolling] = useState(false);
  const [isEnrolled, setIsEnrolled] = useState(false);

  useEffect(() => {
    if (pathId) {
      apiFetch(`/api/learning-paths/${pathId}`)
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
    return <div className="min-h-screen bg-bg text-text p-8">Path not found</div>;
  }

  return (
    <div className="min-h-screen bg-bg font-inter p-8">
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
             <h1 className="text-4xl md:text-5xl font-display font-bold text-text">{pathData.title}</h1>
             <p className="text-text2 text-lg max-w-2xl">{pathData.description}</p>
             <div className="flex gap-4 pt-4 border-t border-border/50 flex-wrap">
               {pathData.tags && pathData.tags.map((tag, i) => (
                 <span key={i} className="px-3 py-1 bg-bg rounded-full text-xs font-bold text-text3 border border-border">
                   #{tag}
                 </span>
               ))}
             </div>
             <div className="pt-4">
                {!isAdmin && (
                  <button 
                   onClick={() => {
                     if (isEnrolled) {
                       setEnrolling(true);
                       apiFetch(`/api/learning-paths/${pathId}/unenroll`, { method: 'DELETE' })
                         .then(res => res.json())
                         .then(data => {
                           if (data.success) {
                             setIsEnrolled(false);
                           }
                           setEnrolling(false);
                         })
                         .catch(err => {
                           console.error(err);
                           setEnrolling(false);
                         });
                     } else {
                       setEnrolling(true);
                       apiFetch(`/api/learning-paths/${pathId}/enroll`, { method: 'POST' })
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
                   className={`px-8 py-3 rounded-xl font-bold transition-all shadow-md ${isEnrolled ? 'bg-red-500/10 text-red-500 border border-red-500/30 hover:bg-red-500/20' : 'gradient-brand text-white hover:shadow-lg hover:-translate-y-0.5'}`}
                 >
                   {enrolling ? 'Processing...' : isEnrolled ? 'Unenroll' : 'Start Learning Path'}
                 </button>
                )}
             </div>
           </div>
        </div>

        <div className="space-y-8">
          <h2 className="text-2xl font-display font-bold text-text flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-purple-600" /> Curriculum
          </h2>
          <div className="space-y-8">
              {books.length === 0 ? (
                <div className="text-text3 italic">No books in this learning path yet.</div>
              ) : (
                (() => {
                  const sectionsMap = {};
                  books.forEach(b => {
                    if (!b.books) return;
                    const secPos = b.section || 1;
                    if (!sectionsMap[secPos]) sectionsMap[secPos] = [];
                    sectionsMap[secPos].push(b);
                  });
                  
                  // If no sections were returned from the API, fallback to default behavior
                  const sectionsList = sections.length > 0 
                    ? sections 
                    : Object.keys(sectionsMap).map(k => ({ title: k === '1' ? 'General' : `Section ${k}`, position: parseInt(k) }));

                  return sectionsList.map((secData, index) => {
                    const secBooks = sectionsMap[secData.position] || [];
                    if (secBooks.length === 0) return null;

                    return (
                      <div key={secData.id || secData.position} className="space-y-4">
                        <div className="border-b border-border pb-2">
                          <h3 className="text-lg font-bold text-text flex items-center gap-2">
                            <span className="w-6 h-6 rounded-full bg-purple-600/20 text-purple-500 flex items-center justify-center text-xs">{index + 1}</span>
                            {secData.title}
                          </h3>
                          {secData.description && (
                            <p className="text-sm text-text3 mt-2 ml-8">{secData.description}</p>
                          )}
                        </div>
                        <div className="space-y-4">
                          {secBooks.map((b, idx) => (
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
                        </div>
                      </div>
                    );
                  });
                })()
              )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default LearningPathPage;
