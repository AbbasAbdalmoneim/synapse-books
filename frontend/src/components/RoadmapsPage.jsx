import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import RoadmapsExplorer from './RoadmapsExplorer';
import LearningPathPage from './LearningPathPage';
import GeneratePathModal from './GeneratePathPage';
import { Sparkles, Wand2 } from 'lucide-react';

const MyGeneratedPaths = ({ onSelectRoadmap, onNotify }) => {
  const { isAuthenticated } = useAuth();
  const [paths, setPaths] = useState([]);
  const [loading, setLoading] = useState(true);

  React.useEffect(() => {
    if (!isAuthenticated) { setLoading(false); return; }
    import('../lib/api').then(({ apiFetch }) => {
      apiFetch('/api/learningPaths/my')
        .then(res => res.json())
        .then(data => {
          setPaths(data.learningPaths || []);
          setLoading(false);
        })
        .catch(() => setLoading(false));
    });
  }, [isAuthenticated]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="animate-spin w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  if (paths.length === 0) {
    return (
      <div className="bg-bg rounded-3xl p-8 border border-border flex flex-col items-center justify-center text-center py-20">
        <div className="w-16 h-16 rounded-full bg-bg3 flex items-center justify-center mb-4">
          <Wand2 className="w-8 h-8 text-text3" />
        </div>
        <h3 className="text-xl font-bold text-text mb-2">No generated paths yet</h3>
        <p className="text-text2 mb-4">Create your first AI-powered learning path.</p>
      </div>
    );
  }

  return (
    <div className="grid lg:grid-cols-3 gap-8">
      {paths.map((path) => (
        <div key={path.id} className="group bg-bg rounded-3xl p-8 border border-border shadow-sm hover:-translate-y-2 hover:shadow-xl transition-all duration-300 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 rounded-full blur-3xl -mr-10 -mt-10 pointer-events-none"></div>
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-400 to-blue-500 flex items-center justify-center mb-6 shadow-lg">
            <Sparkles className="text-white text-2xl" />
          </div>
          <h3 className="font-display font-bold text-2xl text-text mb-3">{path.title}</h3>
          <div className="mt-auto space-y-4">
            <div className="flex items-center gap-3">
              <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 text-xs font-semibold uppercase tracking-wider">
                {path.difficulty_level || 'Beginner'}
              </span>
              <span className="text-xs text-text3">AI Generated</span>
            </div>
            <p className="text-text2 leading-relaxed line-clamp-2">
              {path.description || 'A comprehensive learning path designed for success.'}
            </p>
            <div>
              <div className="flex justify-between text-sm mb-2 text-text3 font-medium">
                <span>Progress</span>
                <span className="text-purple-600">{path.completed_count || 0}/{path.total_count || 0} books</span>
              </div>
              <div className="w-full bg-bg3 rounded-full h-2">
                <div className="bg-gradient-to-r from-purple-500 to-cyan-500 h-2 rounded-full" style={{ width: `${Math.round(path.overall_progress || 0)}%` }}></div>
              </div>
            </div>
            <button
              onClick={() => onSelectRoadmap(path.id)}
              className="w-full py-3 bg-accent-soft text-purple-700 dark:text-purple-400 rounded-xl font-bold hover:bg-purple-600 hover:text-white transition-all flex items-center justify-center gap-2"
            >
              Continue Journey
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

const RoadmapsPage = ({ onBookSelect, onNotify, onNavigate }) => {
  const { isAuthenticated } = useAuth();
  const [currentView, setCurrentView] = useState('explorer');
  const [selectedRoadmapId, setSelectedRoadmapId] = useState(null);
  const [showGenerateModal, setShowGenerateModal] = useState(false);

  const handleSelectRoadmap = (id) => {
    setSelectedRoadmapId(id);
    setCurrentView('details');
    document.getElementById('main-content')?.scrollTo(0, 0);
  };

  const handleBackToExplorer = () => {
    setCurrentView('explorer');
    setSelectedRoadmapId(null);
    document.getElementById('main-content')?.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-bg2">
      {currentView === 'explorer' && (
        <RoadmapsExplorer onSelectRoadmap={handleSelectRoadmap} onNotify={onNotify} onNavigate={onNavigate} onGeneratePath={() => setShowGenerateModal(true)} />
      )}

      {showGenerateModal && (
        <GeneratePathModal
          onClose={() => setShowGenerateModal(false)}
          onBookSelect={onBookSelect}
          onNotify={onNotify}
          onSelectRoadmap={handleSelectRoadmap}
        />
      )}

      {currentView === 'my-paths' && isAuthenticated && (
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 py-12">
          <h2 className="font-display font-bold text-3xl text-text mb-8">Your AI-Generated Paths</h2>
          <MyGeneratedPaths onSelectRoadmap={handleSelectRoadmap} onNotify={onNotify} />
        </div>
      )}

      {currentView === 'details' && (
        <LearningPathPage pathId={selectedRoadmapId} onBack={handleBackToExplorer} onBookSelect={onBookSelect} onNotify={onNotify} />
      )}
    </div>
  );
};

export default RoadmapsPage;
