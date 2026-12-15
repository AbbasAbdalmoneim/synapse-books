import { useState, useEffect } from 'react';
import { apiFetch } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { ArrowRight, Sparkles, Target, BookOpen, Wand2 } from 'lucide-react';
import SiteFooter from './ui/SiteFooter';

const RoadmapsExplorer = ({ onSelectRoadmap, onNotify, onNavigate, onGeneratePath }) => {
  const { isAuthenticated } = useAuth();
  const [learningPaths, setLearningPaths] = useState([]);
  const [userPaths, setUserPaths] = useState([]);
  
  useEffect(() => {
      apiFetch('/api/learningPaths')
      .then(res => res.json())
      .then(data => {
        setLearningPaths(data.learningPaths || []);
      })
      .catch(err => console.error('Error fetching learning paths:', err));

    if (isAuthenticated) {
      apiFetch('/api/progress/dashboard')
        .then(res => res.json())
        .then(data => {
          if (data.paths) setUserPaths(data.paths);
        })
        .catch(err => console.error('Error fetching user paths:', err));
    }
  }, [isAuthenticated]);

  return (
    <div className="antialiased selection:bg-accent/30 selection:text-accent bg-bg2 font-inter transition-colors duration-300">
      {/* Hero Section */}
      <section className="relative pt-32 pb-20 overflow-hidden h-[500px] flex items-center bg-bg2">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-600/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-blue-400/10 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 w-full relative z-10">
          <div className="text-center max-w-4xl mx-auto">

            <h1 className="font-display font-bold text-6xl lg:text-7xl leading-[1.1] tracking-tight mb-6 text-text">
              Discover Your Perfect <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">Learning Path</span>
            </h1>
            <p className="text-xl text-text2 leading-relaxed max-w-3xl mx-auto">
              Explore expert-curated tracks tailored to your exact goals.
            </p>
          </div>
        </div>
      </section>

      {/* AI Generate CTA */}
      {isAuthenticated && (
        <section className="relative bg-bg2 border-b border-border">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-12">
            <div className="bg-gradient-to-r from-purple-600/10 via-blue-600/5 to-purple-600/10 rounded-3xl p-8 md:p-12 border border-purple-500/20 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-purple-600/10 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none"></div>
              <div className="relative z-10 flex flex-col lg:flex-row items-center gap-8">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20 flex-shrink-0">
                  <Wand2 className="w-10 h-10 text-white" />
                </div>
                <div className="flex-1 text-center lg:text-left">
                  <h3 className="font-display font-bold text-2xl md:text-3xl text-text mb-2">
                    Create Your Own Learning Path with AI
                  </h3>
                  <p className="text-text2 text-base md:text-lg max-w-2xl">
                    Tell us what you want to learn, and our AI will design a personalized curriculum from our book catalog.
                  </p>
                </div>
                <button
                  onClick={() => { if (!isAuthenticated) { onNotify?.('Please log in to generate a learning path.'); return; } onGeneratePath?.(); }}
                  className="px-8 py-4 bg-gradient-to-r from-purple-600 to-blue-500 text-white rounded-2xl font-bold text-base hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-3 group flex-shrink-0"
                >
                  <Sparkles className="w-5 h-5" />
                  Generate with AI
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* User Paths Section */}
      {isAuthenticated && (
        <section className="py-12 relative bg-bg2 border-b border-border">
          <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
            <h2 className="font-display font-bold text-3xl text-text mb-8">
              Your Active Paths
            </h2>
            {userPaths.length > 0 ? (
              <div className="grid lg:grid-cols-3 gap-8">
                {userPaths.map((userPath) => (
                  <div key={userPath.path_id} className="group bg-bg2 rounded-3xl p-8 border border-border shadow-sm hover:-translate-y-2 hover:shadow-xl transition-all duration-300 flex flex-col h-full">
                    {userPath.learning_paths?.cover_url ? (
                      <div className="w-16 h-16 rounded-2xl overflow-hidden mb-6 shadow-lg border border-border">
                        <img src={userPath.learning_paths.cover_url} alt={userPath.learning_paths.title} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center mb-6 shadow-lg">
                        <Target className="text-white text-2xl" />
                      </div>
                    )}
                    <h3 className="font-display font-bold text-2xl text-text mb-3">
                      {userPath.learning_paths?.title}
                    </h3>
                    <div className="mt-auto space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 text-xs font-semibold uppercase tracking-wider">
                          {userPath.learning_paths?.difficulty_level || 'Beginner'}
                        </span>
                      </div>
                      <p className="text-text2 leading-relaxed line-clamp-2">
                        {userPath.learning_paths?.description || 'A comprehensive learning path designed for success.'}
                      </p>
                      <div>
                        <div className="flex justify-between text-sm mb-2 text-text3 font-medium">
                          <span>Progress</span>
                          <span className="text-purple-600">{userPath.completed_count || 0}/{userPath.total_count || 0} books</span>
                        </div>
                        <div className="w-full bg-bg3 rounded-full h-2">
                          <div className="bg-gradient-to-r from-purple-500 to-cyan-500 h-2 rounded-full" style={{ width: `${Math.round(userPath.overall_progress || 0)}%` }}></div>
                        </div>
                      </div>
                      <button
                        onClick={() => { if (!isAuthenticated) { onNotify?.('Please log in to continue your learning journey.'); return; } onSelectRoadmap(userPath.path_id); }}
                        className="w-full py-3 rounded-xl font-bold bg-gradient-to-r from-purple-600 to-blue-500 text-white hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-2"
                      >
                        Continue Journey <ArrowRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="bg-bg2 rounded-3xl p-8 border border-border flex flex-col items-center justify-center text-center py-16">
                <div className="w-16 h-16 rounded-full bg-bg3 flex items-center justify-center mb-4">
                  <Target className="w-8 h-8 text-text3" />
                </div>
                <h3 className="text-xl font-bold text-text mb-2">No active paths</h3>
                <p className="text-text2 mb-6">Start your journey by enrolling in a learning path below.</p>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Explore Popular Roadmaps Section */}
      <section className="py-20 relative bg-bg2">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12">
          {/* Section Header */}
          <div className="mb-12">
            <h2 className="font-display font-bold text-4xl lg:text-5xl text-text mb-4">
              Explore Popular Learning Paths
            </h2>
            <p className="text-lg text-text2 max-w-2xl">
              Choose from expertly designed learning paths crafted by industry professionals
            </p>
          </div>

          {/* Filters */}
          <div className="flex flex-wrap gap-3 mb-12">
            <button className="px-6 py-2.5 rounded-full bg-gradient-to-r from-purple-600 to-blue-500 text-white font-semibold text-sm shadow-lg hover:shadow-xl transition-all">
              All
            </button>
            {['Web Development', 'Data Science', 'UI/UX Design', 'Mobile Development', 'Cloud & DevOps'].map((filter) => (
              <button key={filter} className="px-6 py-2.5 rounded-full bg-bg2 border border-border text-text2 font-medium text-sm hover:border-blue-500 hover:text-blue-500 transition-all">
                {filter}
              </button>
            ))}
          </div>

          {/* Roadmap Cards Grid */}
          <div className="grid lg:grid-cols-3 gap-8">
            {learningPaths.map((path) => (
              <div key={path.id} className="group bg-bg2 rounded-3xl p-8 border border-border shadow-sm hover:-translate-y-2 hover:shadow-xl transition-all duration-300 flex flex-col h-full">
                {path.cover_url ? (
                  <div className="w-16 h-16 rounded-2xl overflow-hidden mb-6 shadow-lg border border-border">
                    <img src={path.cover_url} alt={path.title} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-400 to-pink-500 flex items-center justify-center mb-6 shadow-lg">
                    <BookOpen className="text-white text-2xl" />
                  </div>
                )}
                <h3 className="font-display font-bold text-2xl text-text mb-3">
                  {path.title}
                </h3>
                <div className="flex items-center gap-3 mb-4">
                  <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 text-xs font-semibold uppercase tracking-wider">
                    {path.difficulty_level || 'Beginner'}
                  </span>
                </div>
                <p className="text-text2 leading-relaxed mb-6 line-clamp-2">
                  {path.description || 'A comprehensive learning path designed for success.'}
                </p>
                <button 
                  onClick={() => { if (!isAuthenticated) { onNotify?.('Please log in to preview this learning path.'); return; } onSelectRoadmap(path.id); }}
                  className="mt-auto text-purple-600 font-semibold text-sm hover:gap-3 flex items-center gap-2 transition-all group"
                >
                  Preview Path
                  <ArrowRight className="group-hover:translate-x-1 transition-transform" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {!isAuthenticated && (
      <SiteFooter onNavigate={onNavigate} />
      )}
    </div>
  );
};

export default RoadmapsExplorer;

