import React, { useState } from 'react';
import RoadmapsExplorer from './RoadmapsExplorer';
import LearningPathPage from './LearningPathPage';

const RoadmapsPage = ({ onBookSelect, onNotify, onNavigate }) => {
  const [currentView, setCurrentView] = useState('explorer');
  const [selectedRoadmapId, setSelectedRoadmapId] = useState(null);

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

      {currentView === 'explorer' ? (
        <RoadmapsExplorer onSelectRoadmap={handleSelectRoadmap} onNotify={onNotify} onNavigate={onNavigate} />
      ) : (
        <LearningPathPage pathId={selectedRoadmapId} onBack={handleBackToExplorer} onBookSelect={onBookSelect} onNotify={onNotify} />
      )}
    </div>
  );
};

export default RoadmapsPage;


