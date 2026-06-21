import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import {
  Sparkles,
  ArrowLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  Loader2,
  Wand2,
  RotateCcw,
  Check
} from 'lucide-react';

const CurriculumSection = ({ secNum, title, books, onBookSelect, defaultExpanded }) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  return (
    <div className="space-y-4">
      <h3
        className="text-base md:text-lg font-bold text-text border-b border-border pb-2 flex items-center justify-between cursor-pointer group hover:border-purple-600/50 transition-colors"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 md:w-6 md:h-6 rounded-full bg-purple-600/20 text-purple-500 flex items-center justify-center text-[10px] md:text-xs shrink-0">{secNum}</span>
          <span className="truncate">{title || `Section ${secNum}`}</span>
        </div>
        <div className="flex items-center gap-2 text-text3 group-hover:text-purple-600 transition-colors shrink-0">
          <span className="text-[8px] md:text-[10px] font-bold uppercase tracking-widest">{books.length} {books.length === 1 ? 'Book' : 'Books'}</span>
          {isExpanded ? <ChevronDown className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
        </div>
      </h3>

      {isExpanded && (
        <div className="space-y-3 md:space-y-4 animate-in fade-in slide-in-from-top-2 duration-300">
          {books.map((b, idx) => (
            <div
              key={idx}
              className="bg-bg2 border border-border p-4 md:p-6 rounded-xl md:rounded-2xl flex gap-4 md:gap-6 hover:border-purple-600/50 transition-colors cursor-pointer group"
              onClick={() => onBookSelect && onBookSelect(b.id)}
            >
              {b.cover_url ? (
                <img src={b.cover_url} alt={b.title} className="w-10 h-14 md:w-12 md:h-16 object-cover rounded shadow-sm border border-border flex-shrink-0" />
              ) : (
                <div className="w-10 h-14 md:w-12 md:h-16 bg-bg rounded flex items-center justify-center text-lg md:text-xl font-black text-text3 group-hover:text-purple-600 group-hover:bg-purple-600/10 transition-all flex-shrink-0 border border-border">
                  {idx + 1}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <h3 className="text-base md:text-xl font-bold text-text group-hover:text-purple-500 transition-colors truncate">{b.title}</h3>
                <p className="text-text3 text-xs md:text-sm mt-1 truncate">{b.author}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const LoadingSpinner = ({ message }) => (
  <div className="flex flex-col items-center justify-center py-20 gap-6">
    <div className="relative">
      <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-purple-600 to-blue-500 flex items-center justify-center shadow-lg shadow-purple-500/20 animate-pulse">
        <Wand2 className="w-10 h-10 text-white" />
      </div>
      <div className="absolute -bottom-2 -right-2">
        <div className="w-8 h-8 rounded-full bg-purple-600 flex items-center justify-center">
          <Loader2 className="w-5 h-5 text-white animate-spin" />
        </div>
      </div>
    </div>
    <p className="text-text2 text-lg font-medium animate-pulse">{message}</p>
    <div className="flex gap-1.5">
      <span className="w-2 h-2 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '0ms' }}></span>
      <span className="w-2 h-2 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '150ms' }}></span>
      <span className="w-2 h-2 rounded-full bg-purple-600 animate-bounce" style={{ animationDelay: '300ms' }}></span>
    </div>
  </div>
);

const GeneratePathPage = ({ onBack, onBookSelect, onNotify, onNavigate }) => {
  const { user } = useAuth();
  const [step, setStep] = useState('form');
  const [formData, setFormData] = useState({
    topic: '',
    difficulty: 'beginner',
    goal: '',
    num_sections: 4
  });
  const [generatedPath, setGeneratedPath] = useState(null);
  const [loadingMessage, setLoadingMessage] = useState('');
  const [error, setError] = useState(null);

  const loadingMessages = [
    'Analyzing your topic...',
    'Searching the book catalog...',
    'Designing your curriculum...',
    'Organizing sections...',
    'Finalizing your learning path...'
  ];

  const handleSubmit = async () => {
    if (!formData.topic.trim()) {
      onNotify?.('Please enter a topic for your learning path.');
      return;
    }

    setStep('generating');
    setError(null);

    for (let i = 0; i < loadingMessages.length; i++) {
      setLoadingMessage(loadingMessages[i]);
      await new Promise(r => setTimeout(r, 800));
    }

    try {
      const res = await apiFetch('/api/learningPaths/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: formData.topic.trim(),
          difficulty: formData.difficulty,
          goal: formData.goal.trim() || undefined,
          num_sections: formData.num_sections
        })
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate learning path');
      }

      setGeneratedPath(data);
      setStep('preview');
    } catch (err) {
      setError(err.message);
      setStep('form');
    }
  };

  const handleRegenerate = () => {
    setGeneratedPath(null);
    setStep('form');
  };

  const handleStartLearning = () => {
    if (!generatedPath) return;
    onNotify?.('Learning path created and enrolled successfully!');
    onNavigate?.('Learning Path', null, null, generatedPath.path.id);
  };

  const sectionsMap = {};
  if (generatedPath) {
    (generatedPath.books || []).forEach(b => {
      if (!b.books) return;
      const sec = b.section || 1;
      if (!sectionsMap[sec]) sectionsMap[sec] = [];
      sectionsMap[sec].push(b.books);
    });
  }

  const sectionTitles = {};
  if (generatedPath) {
    (generatedPath.sections || []).forEach(s => {
      sectionTitles[s.position] = s.title;
    });
  }

  const sectionKeys = Object.keys(sectionsMap).map(Number).sort((a, b) => a - b);

  return (
    <div className="min-h-screen bg-bg font-inter p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-6 md:space-y-8">

        <button onClick={onBack} className="flex items-center gap-2 text-text3 hover:text-text transition-colors text-sm">
          <ArrowLeft className="w-4 h-4" /> Back to Learning Paths
        </button>

        {step === 'form' && (
          <>
            <div className="text-center max-w-2xl mx-auto mb-8">
              <div className="inline-flex items-center gap-2 bg-purple-600/10 border border-purple-600/20 px-4 py-2 rounded-full mb-6">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-bold text-purple-600">AI-Powered Curriculum Designer</span>
              </div>
              <h1 className="font-display font-bold text-4xl md:text-5xl text-text mb-4">
                Create Your <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-orange-500 bg-clip-text text-transparent">Custom Learning Path</span>
              </h1>
              <p className="text-text2 text-lg">
                Tell us what you want to learn, and our AI will design a personalized curriculum from our book catalog.
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-4 text-red-500 text-sm">
                {error}
              </div>
            )}

            <div className="bg-bg2 border border-border rounded-[2rem] p-6 md:p-10 space-y-8">
              <div className="space-y-2">
                <label className="block text-sm font-bold text-text uppercase tracking-wider">What do you want to learn?</label>
                <input
                  type="text"
                  value={formData.topic}
                  onChange={e => setFormData({ ...formData, topic: e.target.value })}
                  placeholder="e.g., Machine Learning, Web Development, Python for Data Science..."
                  className="w-full bg-bg border border-border rounded-xl px-5 py-4 text-text placeholder:text-text3 focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 transition-all text-lg"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-text uppercase tracking-wider">Difficulty Level</label>
                <div className="flex gap-3">
                  {['beginner', 'intermediate', 'advanced'].map(level => (
                    <button
                      key={level}
                      onClick={() => setFormData({ ...formData, difficulty: level })}
                      className={`flex-1 py-3.5 rounded-xl font-bold text-sm transition-all capitalize ${
                        formData.difficulty === level
                          ? 'bg-gradient-to-r from-purple-600 to-blue-500 text-white shadow-lg'
                          : 'bg-bg border border-border text-text2 hover:border-purple-600 hover:text-purple-600'
                      }`}
                    >
                      {level}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-text uppercase tracking-wider">Your Goal (optional)</label>
                <textarea
                  value={formData.goal}
                  onChange={e => setFormData({ ...formData, goal: e.target.value })}
                  placeholder="e.g., I want to build a portfolio website, understand ML algorithms from scratch..."
                  rows={3}
                  className="w-full bg-bg border border-border rounded-xl px-5 py-4 text-text placeholder:text-text3 focus:outline-none focus:border-purple-600 focus:ring-1 focus:ring-purple-600 transition-all resize-none"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-sm font-bold text-text uppercase tracking-wider">
                  Number of Sections: <span className="text-purple-600">{formData.num_sections}</span>
                </label>
                <input
                  type="range"
                  min="2"
                  max="6"
                  value={formData.num_sections}
                  onChange={e => setFormData({ ...formData, num_sections: parseInt(e.target.value) })}
                  className="w-full h-2 bg-bg3 rounded-full appearance-none cursor-pointer accent-purple-600"
                />
                <div className="flex justify-between text-xs text-text3">
                  <span>2</span>
                  <span>6</span>
                </div>
              </div>

              <button
                onClick={handleSubmit}
                className="w-full py-4 bg-gradient-to-r from-purple-600 to-blue-500 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-3 group"
              >
                <Wand2 className="w-5 h-5 group-hover:animate-spin-once" />
                Generate Learning Path
              </button>
            </div>
          </>
        )}

        {step === 'generating' && (
          <LoadingSpinner message={loadingMessage} />
        )}

        {step === 'preview' && generatedPath && (
          <>
            <div className="bg-gradient-to-r from-purple-600/10 via-blue-600/5 to-purple-600/10 border border-purple-500/20 rounded-[2rem] p-6 md:p-10 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-purple-600/5 rounded-full -mr-32 -mt-32 blur-3xl" />
              <div className="relative z-10">
                <div className="flex items-center gap-2 text-purple-600 text-xs md:text-sm font-bold uppercase tracking-wider mb-4">
                  <Sparkles className="w-4 h-4 md:w-5 md:h-5" /> AI-Generated Path
                </div>
                <h1 className="text-3xl md:text-5xl font-display font-bold text-text mb-4">
                  {generatedPath.path.title}
                </h1>
                <p className="text-text2 text-base md:text-lg max-w-2xl leading-relaxed mb-6">
                  {generatedPath.path.description}
                </p>
                <div className="flex flex-wrap gap-2 mb-6">
                  <span className="px-3 py-1 rounded-full bg-purple-500/10 text-purple-600 text-xs font-semibold uppercase tracking-wider">
                    {generatedPath.path.difficulty_level}
                  </span>
                  <span className="px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 text-xs font-semibold">
                    {generatedPath.total_count} books
                  </span>
                  <span className="px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-600 text-xs font-semibold">
                    {generatedPath.sections.length} sections
                  </span>
                  {(generatedPath.path.tags || []).map((tag, i) => (
                    <span key={i} className="px-2.5 py-1 bg-bg rounded-full text-[10px] md:text-xs font-bold text-text3 border border-border">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-6 md:space-y-8">
              <h2 className="text-xl md:text-2xl font-display font-bold text-text flex items-center gap-2">
                <BookOpen className="w-5 h-5 md:w-6 md:h-6 text-purple-600" /> Curriculum Preview
              </h2>

              {sectionKeys.length === 0 ? (
                <div className="text-text3 text-sm italic p-4 bg-bg2 rounded-xl border border-border">No books were assigned to sections.</div>
              ) : (
                <div className="space-y-6 md:space-y-8">
                  {sectionKeys.map((secNum, idx) => (
                    <CurriculumSection
                      key={secNum}
                      secNum={secNum}
                      title={sectionTitles[secNum] || `Section ${secNum}`}
                      books={sectionsMap[secNum]}
                      onBookSelect={onBookSelect}
                      defaultExpanded={idx === 0}
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button
                onClick={handleStartLearning}
                className="flex-1 py-4 bg-gradient-to-r from-purple-600 to-blue-500 text-white rounded-2xl font-bold text-lg hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center justify-center gap-3"
              >
                <Check className="w-5 h-5" />
                Create & Start Learning
              </button>
              <button
                onClick={handleRegenerate}
                className="flex-1 py-4 bg-bg2 border border-border text-text2 rounded-2xl font-bold text-lg hover:border-purple-600 hover:text-purple-600 transition-all flex items-center justify-center gap-3"
              >
                <RotateCcw className="w-5 h-5" />
                Regenerate
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default GeneratePathPage;
