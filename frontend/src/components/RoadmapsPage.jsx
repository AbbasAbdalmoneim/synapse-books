import React, { useState } from 'react';
import RoadmapsExplorer from './RoadmapsExplorer';
import RoadmapDetails from './RoadmapDetails';

const RoadmapsPage = () => {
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
      <div className="fixed top-0 left-0 bg-red-500 text-white z-[9999] p-2">Roadmaps Page Active</div>
      {currentView === 'explorer' ? (
        <RoadmapsExplorer onSelectRoadmap={handleSelectRoadmap} />
      ) : (
        <RoadmapDetails roadmapId={selectedRoadmapId} onBack={handleBackToExplorer} />
      )}
    </div>
  );
};

export default RoadmapsPage;


