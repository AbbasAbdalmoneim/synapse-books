import React, { useState } from 'react';
import RoadmapsExplorer from './RoadmapsExplorer';
import LearningPathPage from './LearningPathPage';

const RoadmapsPage = ({ onBookSelect }) => {
  const [currentView, setCurrentView] = useState('explorer'); // 'explorer' or 'details'
  const [selectedRoadmapId, setSelectedRoadmapId] = useState(null);

  const handleSelectRoadmap = (id) => {
    setSelectedRoadmapId(id);
    setCurrentView('details');
    window.scrollTo(0, 0);
  };

  const handleBackToExplorer = () => {
    setCurrentView('explorer');
    setSelectedRoadmapId(null);
    window.scrollTo(0, 0);
  };

  return (
    <div className="min-h-screen bg-bg2">

      {currentView === 'explorer' ? (
        <RoadmapsExplorer onSelectRoadmap={handleSelectRoadmap} />
      ) : (
        <LearningPathPage pathId={selectedRoadmapId} onBack={handleBackToExplorer} onBookSelect={onBookSelect} />
      )}
    </div>
  );
};

export default RoadmapsPage;


