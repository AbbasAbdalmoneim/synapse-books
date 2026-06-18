import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ChevronRight, Clock, Menu, X, Brain, Layout, BookOpen,
  MessageCircle, Bot, Users, ArrowRight, TrendingUp, CheckCircle,
  Globe, Code, Camera, Disc, BarChart3, Sparkles, GraduationCap,
  Target, BookMarked, Layers, Star, Award, Database, Terminal,
  LineChart, Rocket, Server, Smartphone, Workflow
} from 'lucide-react';
import { API_BASE } from '../lib/api';

const FALLBACK_PATHS = [
  {
    id: 'fallback-1',
    title: 'Python Data Science',
    description: 'Master data analysis, visualization, and machine learning with Python. From Pandas to TensorFlow, become a job-ready data scientist.',
    difficulty_level: 'intermediate',
    enrolled_count: 12450,
    tags: ['Python', 'Data Science', 'ML', 'Pandas'],
    icon: BarChart3,
    steps: [
      { title: 'Python Fundamentals', completed: true },
      { title: 'NumPy & Pandas', completed: true },
      { title: 'Data Visualization', completed: false },
      { title: 'Machine Learning', completed: false },
      { title: 'Deep Learning', completed: false },
    ],
  },
  {
    id: 'fallback-2',
    title: 'Full-Stack Web Development',
    description: 'Build modern web apps from scratch. React, Node.js, databases, and deployment — the complete MERN/Next.js stack.',
    difficulty_level: 'advanced',
    enrolled_count: 18320,
    tags: ['React', 'Node.js', 'Next.js', 'TypeScript'],
    icon: Code,
    steps: [
      { title: 'HTML & CSS Foundations', completed: true },
      { title: 'JavaScript Deep Dive', completed: true },
      { title: 'React & Next.js', completed: true },
      { title: 'Backend with Node.js', completed: false },
      { title: 'Deployment & DevOps', completed: false },
    ],
  },
  {
    id: 'fallback-3',
    title: 'Machine Learning & AI',
    description: 'Dive into regression, neural networks, NLP, and transformers. Build and deploy real-world AI models.',
    difficulty_level: 'advanced',
    enrolled_count: 9870,
    tags: ['ML', 'AI', 'Neural Nets', 'NLP'],
    icon: Brain,
    steps: [
      { title: 'Math for ML', completed: true },
      { title: 'Supervised Learning', completed: true },
      { title: 'Neural Networks', completed: false },
      { title: 'NLP & Transformers', completed: false },
      { title: 'Model Deployment', completed: false },
    ],
  },
];

const difficultyColors = {
  beginner: 'text-green border-green/30 bg-green/10',
  intermediate: 'text-orange border-orange/30 bg-orange/10',
  advanced: 'text-pink border-pink/30 bg-pink/10',
};

function useScrollReveal(threshold = 0.1) {
  const ref = useRef(null);
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [threshold]);

  return [ref, isVisible];
}

function RevealOnScroll({ children, id }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          obs.unobserve(el);
        }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      id={id}
      ref={ref}
      className={`transition-all duration-1000 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'
      }`}
    >
      {children}
    </div>
  );
}

function AnimateIn({ children, className = '', delay = 0, threshold = 0.15 }) {
  const [ref, visible] = useScrollReveal(threshold);
  return (
    <div
      ref={ref}
      className={`transition-all duration-1000 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10'
      } ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

const HomePage = ({ onNavigate }) => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [books, setBooks] = useState([]);
  const [learningPaths, setLearningPaths] = useState(null);

  useEffect(() => {
    fetch(`${API_BASE}/api/books?limit=10&offset=0`)
      .then(res => res.json())
      .then(data => setBooks(data.books || data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    fetch(`${API_BASE}/api/learningPaths`)
      .then(res => res.json())
      .then(data => {
        const paths = data.learningPaths || data || [];
        setLearningPaths(Array.isArray(paths) && paths.length > 0 ? paths : FALLBACK_PATHS);
      })
      .catch(() => setLearningPaths(FALLBACK_PATHS));
  }, []);

  const effectivePaths = learningPaths || FALLBACK_PATHS;

  const handleNavClick = useCallback((target) => {
    if (target === 'Login' || target === 'Sign Up') {
      onNavigate && onNavigate(target);
      return;
    }
    const idMap = {
      'Home': 'hero',
      'Library': 'library',
      'Learning Paths': 'learning-paths',
      'Community': 'community',
    };
    const el = document.getElementById(idMap[target] || target.toLowerCase().replace(/\s+/g, '-'));
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  }, [onNavigate]);

  const navItems = [
    { name: 'Home', target: 'Home' },
    { name: 'Library', target: 'Library' },
    { name: 'Learning Paths', target: 'Learning Paths' },
    { name: 'Community', target: 'Community' },
  ];

  return (
    <div className="min-h-screen bg-bg text-text font-inter selection:bg-accent/30 selection:text-white antialiased overflow-x-hidden">
      <style>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .marquee-track {
          animation: marquee 50s linear infinite;
          will-change: transform;
        }
        .marquee-track:hover {
          animation-play-state: paused;
        }
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-8px); }
        }
        @keyframes pulse-glow {
          0%, 100% { box-shadow: 0 0 20px rgba(124,109,250,0.15); }
          50% { box-shadow: 0 0 40px rgba(124,109,250,0.3); }
        }
        .animate-float { animation: float 4s ease-in-out infinite; }
        .animate-pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }
      `}</style>

      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-4 md:px-8 h-16 bg-bg/80 backdrop-blur-xl border-b border-border">
        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => handleNavClick('Home')}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0">
            <i className="fa-solid fa-brain text-white text-sm"></i>
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-text">Synapse</span>
        </div>

        <div className="hidden lg:flex items-center gap-10">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => handleNavClick(item.target)}
              className="flex items-center gap-2 text-sm font-bold transition-all uppercase tracking-widest text-text2 hover:text-text"
            >
              {item.name}
            </button>
          ))}
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <button onClick={() => handleNavClick('Login')} className="text-text2 hover:text-text text-sm font-bold transition-all px-4 py-2 uppercase tracking-widest">
            Login
          </button>
          <button onClick={() => handleNavClick('Sign Up')} className="bg-text text-bg text-sm font-extrabold px-6 py-2.5 rounded-full shadow-glow2 hover:scale-105 transition-all tracking-wide">
            Sign Up
          </button>
        </div>

        <button
          className="lg:hidden p-2 text-text hover:bg-bg2 rounded-lg transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {isMenuOpen && (
        <div className="fixed inset-0 z-[99] lg:hidden bg-bg/95 backdrop-blur-xl flex flex-col items-center justify-center space-y-8">
          {navItems.map((item) => (
            <button
              key={item.name}
              onClick={() => {
                handleNavClick(item.target);
                setIsMenuOpen(false);
              }}
              className="text-2xl font-display font-bold uppercase tracking-widest text-text hover:text-accent transition-colors"
            >
              {item.name}
            </button>
          ))}
          <div className="flex flex-col w-full px-8 gap-4 pt-8 border-t border-border mt-8">
            <button
              onClick={() => { handleNavClick('Login'); setIsMenuOpen(false); }}
              className="w-full py-4 rounded-2xl border border-border text-text font-bold uppercase tracking-widest"
            >
              Login
            </button>
            <button
              onClick={() => { handleNavClick('Sign Up'); setIsMenuOpen(false); }}
              className="w-full py-4 rounded-2xl bg-accent text-white font-bold uppercase tracking-widest shadow-glow"
            >
              Sign Up
            </button>
          </div>
        </div>
      )}

      <main>
        {/* --- HERO --- */}
        <RevealOnScroll>
          <section id="hero" className="relative pt-[120px] md:pt-[200px] pb-[80px] md:pb-[140px] overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none z-0 mix-blend-overlay bg-repeat" style={{ backgroundImage: 'url(/brand/pattern-mauve.png)', backgroundSize: '400px' }} />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(124,109,250,0.2)_0%,transparent_70%)] pointer-events-none" />

          <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-24 items-center">
            <div className="space-y-6 md:space-y-10 relative z-10 text-center lg:text-left">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-accent/30 bg-accent/10 text-[0.7rem] md:text-[0.75rem] text-accent2 font-bold uppercase tracking-[0.15em]">
                <span className="w-2 h-2 rounded-full bg-green animate-pulse" />
                AI-Powered Learning Platform v2.0
              </div>

              <h1 className="font-display font-extrabold text-[clamp(2.5rem,10vw,5.5rem)] leading-[0.95] tracking-tighter text-text">
                Learn<br />
                <span className="text-transparent bg-clip-text bg-gradient-to-br from-accent2 via-pink to-orange">Smarter</span><br />
                with AI.
              </h1>

              <p className="text-text2 text-lg md:text-xl max-w-[540px] mx-auto lg:mx-0 leading-relaxed font-medium">
                Unlock your ultimate potential. Personalized learning paths, real-time AI tutoring, and a vibrant community of future innovators.
              </p>

              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 md:gap-5 pt-2">
                <button onClick={() => handleNavClick('Sign Up')} className="w-full sm:w-auto bg-gradient-to-br from-accent to-[#6366f1] text-white font-extrabold px-8 md:px-11 py-4 md:py-5 rounded-2xl shadow-glowHero hover:scale-[1.02] active:scale-[0.98] transition-all text-base md:text-lg tracking-tight animate-pulse-glow">
                  Start Learning Free
                </button>
              </div>

              <div className="flex items-center justify-center lg:justify-start gap-4 pt-4">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-bg bg-card flex items-center justify-center overflow-hidden shadow-lg">
                      <img src={`https://i.pravatar.cc/100?u=user${i}`} alt="user" className="w-full h-full object-cover" />
                    </div>
                  ))}
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-bg bg-accent/20 flex items-center justify-center text-[8px] md:text-[10px] font-bold text-accent shadow-lg backdrop-blur-sm">+50k</div>
                </div>
                <span className="text-[10px] md:text-sm font-bold text-text3 uppercase tracking-widest font-display">Join 50k+ students globally</span>
              </div>
            </div>

            <div className="relative group mt-12 lg:mt-0 px-4 md:px-0">
              <div className="absolute -inset-10 bg-accent/20 rounded-full blur-[120px] opacity-50 group-hover:opacity-80 transition-opacity duration-1000" />
              <div className="relative z-10 aspect-square rounded-[32px] md:rounded-[48px] bg-gradient-to-br from-accent/20 to-pink/10 border border-border backdrop-blur-3xl flex items-center justify-center overflow-hidden shadow-[0_0_100px_rgba(124,109,250,0.1)]">
                <div className="w-48 h-48 md:w-72 md:h-72 bg-bg border border-border rounded-2xl md:rounded-3xl flex items-center justify-center shadow-2xl transform rotate-3 hover:rotate-0 transition-transform duration-700 relative overflow-hidden">
                  <div className="absolute inset-0 bg-gradient-to-tr from-accent/10 to-transparent" />
                  <div className="w-24 h-24 md:w-40 md:h-40 bg-accent rounded-2xl md:rounded-3xl rotate-45 flex items-center justify-center shadow-[0_0_50px_rgba(124,109,250,0.4)]">
                    <div className="w-full h-full bg-bg/20 rotate-45 flex items-center justify-center">
                      <Layout className="w-12 h-12 md:w-20 md:h-20 text-white -rotate-[90deg] drop-shadow-glow" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="absolute -top-6 -left-2 md:-top-12 md:-left-12 z-20 bg-card/90 backdrop-blur-2xl border border-border p-4 md:p-6 rounded-2xl md:rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] animate-float">
                <div className="flex items-center gap-3 md:gap-4">
                  <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl md:rounded-2xl bg-orange/20 flex items-center justify-center text-orange shadow-inner">
                    <TrendingUp className="w-5 h-5 md:w-7 md:h-7" />
                  </div>
                  <div>
                    <p className="text-[8px] md:text-[10px] font-bold text-text3 uppercase tracking-[0.2em] mb-1">Current Streak</p>
                    <p className="text-lg md:text-2xl font-extrabold font-display text-orange tracking-tight">14 Days</p>
                  </div>
                </div>
              </div>

              <div className="absolute -bottom-6 -right-2 md:-bottom-10 md:-right-10 z-20 bg-card/90 backdrop-blur-2xl border border-border p-4 md:p-7 rounded-2xl md:rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] w-56 md:w-72 space-y-3 md:space-y-5">
                <div className="flex items-center justify-between">
                  <p className="text-xs md:text-sm font-bold text-text uppercase tracking-[0.15em]">Python Mastery</p>
                  <p className="text-sm md:text-base font-extrabold text-accent">85%</p>
                </div>
                <div className="h-2 md:h-3 bg-bg3 rounded-full overflow-hidden p-0.5 border border-border">
                  <div className="h-full bg-gradient-to-r from-accent to-pink rounded-full shadow-glow relative" style={{ width: '85%' }}>
                    <div className="absolute inset-0 bg-bg2/20 animate-pulse" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        </RevealOnScroll>

        {/* --- LIBRARY / POPULAR READS --- */}
        <RevealOnScroll id="library">
          <div className="py-16 md:py-32 bg-bg2/40">
            <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
              <AnimateIn>
                <div className="mb-12 md:mb-20">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-8">
                    <div className="space-y-3 md:space-y-4">
                      <p className="text-accent text-xs font-bold uppercase tracking-[0.3em]">Popular Reads</p>
                      <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Trending Books</h2>
                      <p className="text-text3 text-base md:text-xl max-w-3xl font-medium leading-relaxed">Discover what the community is reading right now.</p>
                    </div>
                    <button onClick={() => onNavigate && onNavigate('Library')} className="text-accent font-black flex items-center gap-2 md:gap-3 group hover:gap-4 transition-all uppercase tracking-[0.3em] text-[10px] md:text-xs pb-1 flex-shrink-0">
                      Browse Library <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
                    </button>
                  </div>
                </div>
              </AnimateIn>

              {books.length > 0 ? (
                <div className="relative">
                  <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-bg2/40 to-transparent z-10 pointer-events-none" />
                  <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-bg2/40 to-transparent z-10 pointer-events-none" />
                  <div className="overflow-hidden rounded-3xl">
                    <div className="flex gap-6 marquee-track" style={{ width: 'max-content' }}>
                      {[...books, ...books].map((book, idx) => (
                        <div key={idx} className="w-52 md:w-60 flex-shrink-0 group cursor-pointer" onClick={() => onNavigate && onNavigate('Library')}>
                          <div className="relative mb-4 aspect-[3/4] rounded-2xl overflow-hidden bg-card border-2 border-border/80 shadow-lg group-hover:shadow-xl group-hover:border-accent/40 transition-all duration-300">
                            {book.cover_url ? (
                              <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-accent/20 to-pink/20 flex items-center justify-center">
                                <BookOpen className="w-10 h-10 md:w-14 md:h-14 text-accent/40" />
                              </div>
                            )}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                              <span className="text-white text-xs font-bold uppercase tracking-widest">Read More</span>
                            </div>
                          </div>
                          <h3 className="text-sm md:text-base font-bold text-text leading-tight truncate group-hover:text-accent transition-colors">{book.title}</h3>
                          <p className="text-xs text-text3 font-medium mt-1 truncate">{book.author}</p>
                          {book.tags && book.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {book.tags.slice(0, 2).map((tag, ti) => (
                                <span key={ti} className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent/10 text-accent/80 border border-accent/10">
                                  {tag}
                                </span>
                              ))}
                              {book.tags.length > 2 && (
                                <span className="text-[9px] md:text-[10px] font-bold text-text3">+{book.tags.length - 2}</span>
                              )}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex gap-6 overflow-hidden">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <div key={s} className="w-52 md:w-60 flex-shrink-0 animate-pulse">
                      <div className="aspect-[3/4] rounded-2xl bg-card border-2 border-border/80 mb-4" />
                      <div className="h-4 bg-card rounded-lg w-3/4 mb-2" />
                      <div className="h-3 bg-card rounded-lg w-1/2" />
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </RevealOnScroll>

        {/* --- LEARNING PATHS --- */}
        <RevealOnScroll id="learning-paths">
          <div className="py-16 md:py-32">
            <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
              <AnimateIn>
                <div className="text-center space-y-4 mb-16 md:mb-24">
                  <p className="text-accent text-xs font-bold uppercase tracking-[0.3em]">Learning Paths</p>
                  <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Choose Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent2 to-pink">Journey</span></h2>
                  <p className="text-text3 text-base md:text-xl max-w-3xl mx-auto font-medium leading-relaxed">Structured roadmaps designed by experts to take you from beginner to job-ready.</p>
                </div>
              </AnimateIn>

              <div className="grid md:grid-cols-3 gap-8 md:gap-10">
                {effectivePaths.slice(0, 3).map((path, i) => {
                  const PathIcon = path.icon || BookMarked;
                  const diffColor = difficultyColors[path.difficulty_level] || 'text-accent border-accent/30 bg-accent/10';
                  const tags = path.tags || [];
                  const displayTags = tags.slice(0, 3);
                  const steps = path.steps || [];
                  return (
                    <AnimateIn key={path.id} delay={i * 150}>
                      <div className="group relative bg-bg2/80 backdrop-blur-sm border border-border/80 hover:border-accent rounded-[32px] md:rounded-[40px] p-8 md:p-10 hover:-translate-y-2 hover:shadow-2xl transition-all duration-500 overflow-hidden">
                        <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                        <div className="absolute -top-20 -right-20 w-40 h-40 bg-accent/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />

                        <div className="relative z-10">
                          <div className="flex items-start justify-between mb-6">
                            <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-accent/10 flex items-center justify-center text-accent group-hover:scale-110 transition-transform duration-500 shadow-lg">
                              <PathIcon className="w-7 h-7 md:w-8 md:h-8" />
                            </div>
                            <span className={`flex items-center gap-1.5 text-[9px] md:text-[10px] font-black uppercase tracking-[0.15em] px-3 py-1.5 rounded-full border ${diffColor} shadow-inner`}>
                              {path.difficulty_level || 'All Levels'}
                            </span>
                          </div>

                          <h3 className="text-2xl md:text-3xl font-extrabold font-display tracking-tight text-text mb-3 group-hover:text-accent transition-colors duration-300">{path.title}</h3>
                          <p className="text-text3 text-sm md:text-base leading-relaxed font-medium mb-6 opacity-80 line-clamp-3">{path.description}</p>

                          {displayTags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-8">
                              {displayTags.map((tag, ti) => (
                                <span key={ti} className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-accent/10 text-accent/80 border border-accent/10">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {steps.length > 0 && (
                            <div className="mb-8 space-y-2">
                              {steps.map((step, si) => (
                                <div key={si} className="flex items-center gap-3">
                                  <div className={`relative flex items-center justify-center w-6 h-6 rounded-full border-2 flex-shrink-0 ${
                                    step.completed
                                      ? 'bg-green border-green text-white'
                                      : 'border-border/60 bg-bg3/50'
                                  }`}>
                                    {step.completed ? (
                                      <CheckCircle className="w-4 h-4" />
                                    ) : (
                                      <div className="w-2 h-2 rounded-full bg-border/40" />
                                    )}
                                    {si < steps.length - 1 && (
                                      <div className={`absolute top-full left-1/2 -translate-x-1/2 w-px h-2 ${
                                        step.completed ? 'bg-green/50' : 'bg-border/30'
                                      }`} />
                                    )}
                                  </div>
                                  <span className={`text-xs md:text-sm font-bold ${
                                    step.completed ? 'text-text' : 'text-text3'
                                  }`}>
                                    {step.title}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center justify-between pt-6 border-t border-border/60">
                            <div className="flex items-center gap-3">
                              {path.enrolled_count != null && (
                                <span className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-text3">
                                  <Users className="w-3.5 h-3.5" />
                                  {(path.enrolled_count).toLocaleString()} enrolled
                                </span>
                              )}
                            </div>
                            <button
                              onClick={() => onNavigate && onNavigate('Learning Paths')}
                              className="bg-accent/10 text-accent font-black px-5 md:px-6 py-2.5 md:py-3 rounded-xl md:rounded-2xl hover:bg-accent hover:text-white transition-all text-[9px] md:text-[10px] uppercase tracking-[0.25em] flex items-center gap-2 group/btn"
                            >
                              Explore <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </AnimateIn>
                  );
                })}
              </div>

              <AnimateIn delay={300}>
                <div className="text-center mt-12 md:mt-16">
                  <button
                    onClick={() => onNavigate && onNavigate('Learning Paths')}
                    className="inline-flex items-center gap-3 bg-card border-2 border-border/80 hover:border-accent/40 text-text font-extrabold px-8 md:px-12 py-4 md:py-5 rounded-2xl hover:-translate-y-1 transition-all duration-300 text-sm md:text-base uppercase tracking-[0.2em] shadow-lg group"
                  >
                    View All Paths <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                  </button>
                </div>
              </AnimateIn>
            </div>
          </div>
        </RevealOnScroll>

        {/* --- COMMUNITY / FEATURES --- */}
        <RevealOnScroll id="community">
          <div className="py-16 md:py-32 bg-bg2/40">
            <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
              <AnimateIn>
                <div className="text-center space-y-4 mb-16 md:mb-24">
                  <p className="text-accent2 text-xs font-bold uppercase tracking-[0.3em]">Community</p>
                  <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Built for Modern Learners</h2>
                  <p className="text-text3 text-base md:text-xl max-w-3xl mx-auto font-medium leading-relaxed">Everything you need to accelerate your growth, designed with cutting-edge technology.</p>
                </div>
              </AnimateIn>

              <div className="grid md:grid-cols-3 gap-8 md:gap-10">
                {[
                  { icon: MessageCircle, title: 'Interactive Community', desc: 'Collaborate with thousands of learners worldwide. Share insights, ask questions, and grow together in real-time discussions.', gradient: 'from-accent/20 to-accent/5', iconBg: 'bg-accent/20', iconColor: 'text-accent', stat: '5k+ Daily Active' },
                  { icon: Users, title: 'Study Together', desc: 'Join live study rooms, form groups, and tackle challenges with peers who share your learning goals.', gradient: 'from-pink/20 to-pink/5', iconBg: 'bg-pink/20', iconColor: 'text-pink', stat: '200+ Rooms' },
                  { icon: Award, title: 'Earn & Showcase', desc: 'Gain XP, unlock achievements, and build a portfolio that showcases your skills to the world.', gradient: 'from-cyan/20 to-cyan/5', iconBg: 'bg-cyan/20', iconColor: 'text-cyan', stat: '50k+ Badges Earned' },
                ].map((feat, i) => (
                  <AnimateIn key={i} delay={i * 150}>
                    <div className="group relative bg-bg2/80 backdrop-blur-sm border border-border/80 hover:border-accent/40 rounded-[32px] md:rounded-[40px] p-8 md:p-12 hover:-translate-y-2 hover:shadow-xl transition-all duration-300 overflow-hidden">
                      <div className={`absolute inset-0 bg-gradient-to-br ${feat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                      <div className="relative z-10">
                        <div className={`w-14 h-14 md:w-18 md:h-18 rounded-2xl ${feat.iconBg} flex items-center justify-center ${feat.iconColor} mb-6 md:mb-8 group-hover:scale-110 transition-transform duration-300 shadow-lg`}>
                          <feat.icon className="w-7 h-7 md:w-9 md:h-9" />
                        </div>
                        <h3 className="text-xl md:text-2xl font-bold font-display tracking-tight text-text mb-4 md:mb-5">{feat.title}</h3>
                        <p className="text-text2 text-sm md:text-base leading-relaxed font-medium opacity-80 group-hover:opacity-100 transition-opacity mb-6">{feat.desc}</p>
                        <span className="inline-flex items-center gap-1.5 text-[10px] md:text-xs font-black uppercase tracking-wider text-accent bg-accent/10 px-3 py-1.5 rounded-full border border-accent/10">
                          <Sparkles className="w-3 h-3" /> {feat.stat}
                        </span>
                      </div>
                      <div className={`absolute top-0 left-0 w-full h-1 bg-gradient-to-r ${feat.gradient} opacity-0 group-hover:opacity-100 transition-opacity duration-300`} />
                    </div>
                  </AnimateIn>
                ))}
              </div>

              <AnimateIn delay={300}>
                <div className="text-center mt-12 md:mt-16">
                  <button
                    onClick={() => onNavigate && onNavigate('Community')}
                    className="inline-flex items-center gap-3 bg-accent text-white font-extrabold px-8 md:px-12 py-4 md:py-5 rounded-2xl hover:opacity-90 transition-all text-sm md:text-base uppercase tracking-[0.2em] shadow-glow group"
                  >
                    Join the Community <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform" />
                  </button>
                </div>
              </AnimateIn>
            </div>
          </div>
        </RevealOnScroll>
      </main>

      {/* --- FOOTER --- */}
      <RevealOnScroll>
        <footer className="py-16 md:py-32 border-t border-border bg-bg2/60 relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
        <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr] gap-12 md:gap-20 mb-16 md:mb-32 relative z-10">
          <div className="space-y-8 md:space-y-10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0">
                <i className="fa-solid fa-brain text-white text-sm md:text-base"></i>
              </div>
              <span className="font-display font-bold text-xl md:text-2xl tracking-tight text-text">Synapse</span>
            </div>
            <p className="text-text3 text-base md:text-lg leading-relaxed max-w-sm font-medium opacity-80">The definitive AI learning platform for the next generation. Learn smarter, faster, and together.</p>
            <div className="flex gap-4 md:gap-5">
              {[Globe, Camera, Disc, Smartphone].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 md:w-14 md:h-14 rounded-full border border-border flex items-center justify-center text-text3 hover:text-text hover:border-accent/20 hover:scale-110 transition-all bg-bg2/50 shadow-xl"><Icon className="w-5 h-5 md:w-6 md:h-6" /></a>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-display font-black text-[10px] md:text-xs uppercase tracking-[0.5em] text-text mb-6 md:mb-10">Product</h4>
            <ul className="space-y-4 md:space-y-6 text-[11px] md:text-[13px] font-black text-text3 uppercase tracking-[0.4em]">
              {['Features', 'Pricing', 'Mobile App', 'Enterprise'].map((link) => (<li key={link}><a href="#" className="hover:text-accent transition-all">{link}</a></li>))}
            </ul>
          </div>
          <div>
            <h4 className="font-display font-black text-[10px] md:text-xs uppercase tracking-[0.5em] text-text mb-6 md:mb-10">Resources</h4>
            <ul className="space-y-4 md:space-y-6 text-[11px] md:text-[13px] font-black text-text3 uppercase tracking-[0.4em]">
              {['Community Hub', 'Help Center', 'API Docs', 'Blog'].map((link) => (<li key={link}><a href="#" className="hover:text-accent transition-all">{link}</a></li>))}
            </ul>
          </div>
          <div className="space-y-6 md:space-y-10 sm:col-span-2 lg:col-span-1">
            <h4 className="font-display font-black text-[10px] md:text-xs uppercase tracking-[0.5em] text-text mb-6 md:mb-10">Stay Updated</h4>
            <p className="text-text3 text-sm md:text-base font-medium opacity-90">Get the latest AI learning tips and platform updates directly to your inbox.</p>
            <div className="flex flex-col sm:flex-row gap-3">
              <input type="email" placeholder="Enter your email" className="flex-1 bg-bg2/50 border border-border rounded-xl md:rounded-2xl px-4 md:px-6 py-3 md:py-4.5 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner text-text" />
              <button className="bg-accent text-white font-black px-6 md:px-8 py-3 md:py-4.5 rounded-xl md:rounded-2xl hover:opacity-90 transition-all text-[10px] md:text-[11px] uppercase tracking-[0.4em] shadow-glow active:scale-95">Subscribe</button>
            </div>
          </div>
        </div>
        <div className="container mx-auto px-4 md:px-6 lg:px-8 max-w-7xl pt-8 md:pt-12 border-t border-border flex flex-col md:flex-row items-center justify-between gap-6 md:gap-10 text-[9px] md:text-[11px] font-black uppercase tracking-[0.5em] text-text3">
          <p className="text-center md:text-left">&copy; 2026 Synapse Learning. All rights reserved.</p>
          <div className="flex gap-8 md:gap-12">
            <a href="#" className="hover:text-text transition-all">Privacy Policy</a>
            <a href="#" className="hover:text-text transition-all">Terms of Service</a>
          </div>
        </div>
      </footer>
        </RevealOnScroll>
    </div>
  );
};

export default HomePage;
