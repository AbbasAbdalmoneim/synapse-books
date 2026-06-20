import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { useSettings } from '../context/SettingsContext';
import {
  ChevronRight, Menu, X, Brain, Layout, BookOpen,
  MessageCircle, Users, ArrowRight, TrendingUp, CheckCircle,
  Globe, Code, Camera, Disc, BarChart3, Sparkles,
  Target, BookMarked, Award, FileText, Send, MoreHorizontal, Bookmark, Share2,
  Sun, Moon
} from 'lucide-react';
import { API_BASE } from '../lib/api';
import { renderContent, CodeBlock } from '../lib/renderContent';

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

function formatTag(tag) {
  return tag
    .split(/[\s_\-./]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function timeAgo(dateStr) {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function SlideUp({ children, delay = 0 }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) { setVisible(true); obs.unobserve(el); }
      },
      { threshold: 0.1 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-out ${
        visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'
      }`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
}

function AnimatedCounter({ value, suffix = '', duration = 2000 }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const counted = useRef(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !counted.current) {
          counted.current = true;
          const start = performance.now();
          const animate = (now) => {
            const elapsed = now - start;
            const progress = Math.min(elapsed / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);
            setCount(Math.floor(eased * value));
            if (progress < 1) requestAnimationFrame(animate);
          };
          requestAnimationFrame(animate);
          obs.unobserve(el);
        }
      },
      { threshold: 0.3 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [value, duration]);

  return <span ref={ref}>{count}{suffix}</span>;
}

const HomePage = ({ onNavigate, isDarkMode, onThemeToggle }) => {
  const { user, isAuthenticated } = useAuth();
  const { platform_name } = useSettings();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState('hero');
  const [books, setBooks] = useState([]);
  const [learningPaths, setLearningPaths] = useState(null);
  const [communityPosts, setCommunityPosts] = useState([
    {
      id: 'static-post-1',
      title: 'How to build a custom AI Assistant using RAG?',
      content: 'I\'ve been experimenting with Groq, Qdrant vector database, and LangChain to build a context-aware chat bot. It\'s lightning fast and incredibly accurate for semantic searches! Let me know if you want a complete walkthrough tutorial.',
      author_name: 'Mohamed Ahmed',
      author_role: 'mentor',
      author_avatar: null,
      created_at: new Date(Date.now() - 7200000).toISOString(),
      tags: ['AI', 'Python', 'Qdrant'],
      comments_count: 12,
    }
  ]);
  const [trendingTopics, setTrendingTopics] = useState([
    { tag: 'Generative AI', count: '9.5k' },
    { tag: 'React Native', count: '8.2k' },
    { tag: 'Next.js App Router', count: '7.4k' },
    { tag: 'TypeScript 5.0', count: '6.1k' },
    { tag: 'Qdrant Vector DB', count: '5.3k' }
  ]);
  const [communityStats, setCommunityStats] = useState({
    totalPosts: 342,
    totalComments: 1800,
    activeUsers: 4600
  });
  const [contributors, setContributors] = useState([
    { id: 'c1', rank: 1, full_name: 'Alex Rivera', xp_points: 28450, avatar_url: null },
    { id: 'c2', rank: 2, full_name: 'Fatima Zahra', xp_points: 24120, avatar_url: null },
    { id: 'c3', rank: 3, full_name: 'Chen Wei', xp_points: 21980, avatar_url: null },
    { id: 'c4', rank: 4, full_name: 'Emma Watson', xp_points: 18650, avatar_url: null },
    { id: 'c5', rank: 5, full_name: 'Raj Patel', xp_points: 15300, avatar_url: null }
  ]);
  const [featuredComments, setFeaturedComments] = useState([
    {
      author_name: 'Amelia Watson',
      author_role: 'user',
      author_avatar: null,
      created_at: new Date(Date.now() - 3600000).toISOString(),
      content: 'This is amazing! RAG is definitely the future of context-aware bots. A tutorial on Qdrant integrations would be extremely helpful.'
    }
  ]);

  useEffect(() => {
    const sectionIds = ['hero', 'library', 'learning-paths', 'community', 'contact'];
    const observers = [];
    sectionIds.forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveSection(id);
        },
        { rootMargin: '-40% 0px -55% 0px' }
      );
      obs.observe(el);
      observers.push(obs);
    });
    return () => observers.forEach((obs) => obs.disconnect());
  }, []);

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

  // Static community section - fetching logic removed to preserve high quality visitor statistics

  const formatNumber = (num) => {
    if (!num) return '0';
    if (num >= 1000) return (num / 1000).toFixed(1).replace(/\.0$/, '') + 'k';
    return num.toLocaleString();
  };

  const effectivePaths = learningPaths || FALLBACK_PATHS;

  const navItems = [
    { name: 'Home', isScroll: true, target: 'hero' },
    { name: 'Library', isScroll: true, target: 'library' },
    { name: 'Learning Paths', isScroll: true, target: 'learning-paths' },
    { name: 'Community', isScroll: true, target: 'community' },
    { name: 'Contact', isScroll: true, target: 'contact' },
  ];

  return (
    <div className="min-h-screen bg-bg text-text font-inter selection:bg-accent/30 selection:text-white antialiased overflow-x-hidden">
      <style>{`
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes float { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-8px); } }
        @keyframes pulse-glow { 0%, 100% { box-shadow: 0 0 20px rgba(124,109,250,0.15); } 50% { box-shadow: 0 0 45px rgba(124,109,250,0.3); } }
        @keyframes gradient-shift { 0% { background-position: 0% 50%; } 50% { background-position: 100% 50%; } 100% { background-position: 0% 50%; } }
        @keyframes shimmer { 0% { background-position: -200% center; } 100% { background-position: 200% center; } }
        @keyframes hero-bg-fade { 0% { opacity: 0; } 100% { opacity: 1; } }
        @keyframes hero-badge-drop { 0% { opacity: 0; transform: translateY(-20px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes hero-headline { 0% { opacity: 0; transform: translateY(40px) scale(0.95); } 100% { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes hero-description { 0% { opacity: 0; transform: translateY(12px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes hero-cta { 0% { opacity: 0; transform: translateY(20px); } 100% { opacity: 1; transform: translateY(0); } }
        @keyframes hero-visual { 0% { opacity: 0; transform: scale(0.9) rotate(3deg); } 100% { opacity: 1; transform: scale(1) rotate(0deg); } }
        @keyframes orbit { 0% { transform: rotate(0deg) translateX(35px) rotate(0deg); } 100% { transform: rotate(360deg) translateX(35px) rotate(-360deg); } }
        @keyframes orbit-reverse { 0% { transform: rotate(360deg) translateX(25px) rotate(-360deg); } 100% { transform: rotate(0deg) translateX(25px) rotate(0deg); } }

        .anim-bg-fade { animation: hero-bg-fade 3000ms ease-out forwards; }
        .anim-badge-drop { animation: hero-badge-drop 1500ms cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .anim-headline { animation: hero-headline 1500ms cubic-bezier(0.16, 1, 0.3, 1) 300ms forwards; }
        .anim-description { animation: hero-description 1200ms cubic-bezier(0.16, 1, 0.3, 1) 600ms forwards; }
        .anim-cta { animation: hero-cta 1200ms cubic-bezier(0.16, 1, 0.3, 1) 900ms forwards; }
        .anim-visual { animation: hero-visual 1800ms cubic-bezier(0.16, 1, 0.3, 1) 700ms forwards; }
        .marquee-track { animation: marquee 50s linear infinite; will-change: transform; }
        .marquee-track:hover { animation-play-state: paused; }
        .animate-float { animation: float 5s ease-in-out infinite; will-change: transform; }
        .animate-pulse-glow { animation: pulse-glow 3s ease-in-out infinite; }
        .animate-gradient { background-size: 200% 200%; animation: gradient-shift 8s ease infinite; }
      `}</style>

      {/* --- FIXED NAVBAR --- */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-4 md:px-8 h-16 bg-bg/80 backdrop-blur-xl border-b-2 border-accent/15">
        
        <button className="flex items-center gap-2 shrink-0" onClick={(e) => { e.preventDefault(); const el = document.getElementById('hero'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }}>
          <div className="w-8 h-8 flex items-center justify-center shrink-0">
            <img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} />
            <img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} />
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
        </button>

        <div className="hidden lg:flex items-center gap-10">
          {navItems.map((item) => {
            const isActive = item.isScroll && activeSection === item.target;
            return (
              <button
                key={item.name}
                onClick={(e) => {
                  e.preventDefault();
                  if (item.isScroll) {
                    const el = document.getElementById(item.target);
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    onNavigate && onNavigate(item.target);
                  }
                }}
                className={`text-sm font-bold uppercase tracking-widest transition-all duration-300 relative pb-1 ${
                  isActive ? 'text-text' : 'text-text2 hover:text-text'
                } after:content-[''] after:absolute after:bottom-0 after:left-0 after:w-full after:h-[2px] after:bg-accent after:origin-left after:transition-transform after:duration-300 ${
                  isActive ? 'after:scale-x-100' : 'after:scale-x-0 hover:after:scale-x-100'
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="hidden lg:flex items-center gap-4">
          <button 
            onClick={onThemeToggle}
            className="w-10 h-10 flex items-center justify-center text-text2 hover:bg-bg2 rounded-xl transition-all cursor-pointer mr-2"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-orange-500" /> : <Moon className="w-5 h-5 text-accent" />}
          </button>
          <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Login'); }} className="text-text2 hover:text-text text-sm font-bold px-4 py-2 uppercase tracking-widest transition-colors">
            Login
          </button>
          <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Sign Up'); }} className="bg-text text-bg text-sm font-extrabold px-6 py-2.5 rounded-full shadow-glow2 hover:scale-105 transition-transform duration-200 tracking-wide overflow-hidden group relative">
            <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer opacity-0 group-hover:opacity-100" />
            <span className="relative z-10">Sign Up</span>
          </button>
        </div>

        <button className="lg:hidden p-2 text-text hover:bg-bg2 rounded-lg transition-colors" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* --- MOBILE MENU --- */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[99] lg:hidden bg-bg/95 backdrop-blur-xl flex flex-col items-center justify-center space-y-8">
          {navItems.map((item) => {
            const isActive = item.isScroll && activeSection === item.target;
            return (
              <button
                key={item.name}
                onClick={(e) => {
                  e.preventDefault();
                  setIsMenuOpen(false);
                  if (item.isScroll) {
                    const el = document.getElementById(item.target);
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  } else {
                    onNavigate && onNavigate(item.target);
                  }
                }}
                className={`text-2xl font-display font-bold uppercase tracking-widest transition-colors relative pb-1 ${isActive ? 'text-accent' : 'text-text hover:text-accent'}`}
              >
                {item.name}
                {isActive && <span className="absolute -bottom-1 left-1/2 -translate-x-1/2 w-8 h-[3px] rounded-full bg-accent" />}
              </button>
            );
          })}
          <div className="flex flex-col w-full px-8 gap-4 pt-8 border-t border-border mt-8">
            <button 
              onClick={(e) => { e.preventDefault(); onThemeToggle && onThemeToggle(); }}
              className="w-full py-4 rounded-2xl border border-border text-text font-bold uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer"
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-orange-500" /> : <Moon className="w-5 h-5 text-accent" />}
              <span>{isDarkMode ? 'Light Mode' : 'Dark Mode'}</span>
            </button>
            <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Login'); setIsMenuOpen(false); }} className="w-full py-4 rounded-2xl border border-border text-text font-bold uppercase tracking-widest">Login</button>
            <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Sign Up'); setIsMenuOpen(false); }} className="w-full py-4 rounded-2xl bg-accent text-white font-bold uppercase tracking-widest shadow-glow">Sign Up</button>
          </div>
        </div>
      )}

      {isAuthenticated && (
        <div className="pt-16">
          <div className="max-w-7xl mx-auto px-4 md:px-6 lg:px-8 py-8 md:py-12">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 md:mb-12">
              <div>
                <h1 className="text-2xl md:text-4xl font-extrabold font-display tracking-tight text-text">Welcome back, {user?.full_name || 'Learner'}</h1>
                <p className="text-text3 text-sm md:text-base mt-1">Pick up where you left off.</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="bg-card border border-border rounded-2xl px-5 py-3 flex items-center gap-3 shadow-sm">
                  <TrendingUp className="w-5 h-5 text-accent" />
                  <div>
                    <p className="text-[10px] font-bold text-text3 uppercase tracking-widest">XP</p>
                    <p className="text-sm font-extrabold text-text">{user?.xp?.toLocaleString() || '0'}</p>
                  </div>
                </div>
                <div className="bg-card border border-border rounded-2xl px-5 py-3 flex items-center gap-3 shadow-sm">
                  <Award className="w-5 h-5 text-orange" />
                  <div>
                    <p className="text-[10px] font-bold text-text3 uppercase tracking-widest">Streak</p>
                    <p className="text-sm font-extrabold text-text">{user?.streak || 0} days</p>
                  </div>
                </div>
                <div className="bg-card border border-border rounded-2xl px-5 py-3 flex items-center gap-3 shadow-sm">
                  <Users className="w-5 h-5 text-cyan" />
                  <div>
                    <p className="text-[10px] font-bold text-text3 uppercase tracking-widest">Role</p>
                    <p className="text-sm font-extrabold text-text capitalize">{user?.role || 'learner'}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-accent/20 via-accent/5 to-transparent border border-accent/20 rounded-3xl md:rounded-[40px] p-8 md:p-12 shadow-lg">
              <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
                <div className="space-y-2">
                  <h2 className="text-xl md:text-3xl font-extrabold font-display tracking-tight text-text">Continue Reading</h2>
                  <p className="text-text3 text-sm md:text-base max-w-lg">Jump back into your latest book or explore new titles in the library.</p>
                </div>
                <button onClick={() => onNavigate && onNavigate('Library')} className="bg-accent text-white font-extrabold px-8 py-4 rounded-2xl hover:opacity-90 transition-all text-sm shadow-glow flex items-center gap-2 shrink-0">
                  Go to Library <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
      
      {!isAuthenticated && (
      <main>
        {/* HERO */}
        <section id="hero" className="relative pt-[120px] md:pt-[200px] pb-[80px] md:pb-[140px] overflow-hidden scroll-mt-20">
          <div className="absolute inset-0 opacity-[0.04] pointer-events-none z-0 mix-blend-overlay bg-repeat anim-bg-fade" style={{ backgroundImage: 'url(/brand/pattern-mauve.png)', backgroundSize: '400px' }} />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(124,109,250,0.2)_0%,transparent_70%)] pointer-events-none animate-gradient anim-bg-fade" />
          <div className="w-full mx-auto px-4 md:px-6 lg:px-8 max-w-7xl grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-24 items-center">
            <div className="space-y-6 md:space-y-10 relative z-10 text-center lg:text-left">
              <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-accent/30 bg-accent/10 text-[0.7rem] md:text-[0.75rem] text-accent2 font-bold uppercase tracking-[0.15em] anim-badge-drop">
                <span className="w-2 h-2 rounded-full bg-green animate-pulse" />
                AI-Powered Learning Platform v2.0
              </div>
              <h1 className="font-display font-extrabold text-[clamp(2.5rem,10vw,5.5rem)] leading-[0.95] tracking-tighter text-text anim-headline">
                Learn<br /><span className="text-transparent bg-clip-text bg-gradient-to-br from-accent2 via-pink to-orange animate-gradient">Smarter</span><br />with AI.
              </h1>
              <p className="text-text2 text-lg md:text-xl max-w-[540px] mx-auto lg:mx-0 leading-relaxed font-medium anim-description">
                Unlock your ultimate potential. Personalized learning paths, real-time AI tutoring, and a vibrant community of future innovators.
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 md:gap-5 pt-2 anim-cta">
                <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Sign Up'); }} className="w-full sm:w-auto bg-gradient-to-br from-accent to-[#6366f1] text-white font-extrabold px-8 md:px-11 py-4 md:py-5 rounded-2xl shadow-glowHero hover:scale-[1.02] transition-transform duration-200 text-base md:text-lg tracking-tight animate-pulse-glow overflow-hidden group relative">
                  <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700" />
                  <span className="relative z-10">Start Learning Free</span>
                </button>
                <button onClick={(e) => { e.preventDefault(); const el = document.getElementById('learning-paths'); if (el) el.scrollIntoView({ behavior: 'smooth' }); }} className="w-full sm:w-auto bg-card border-2 border-border/80 hover:border-accent/40 text-text font-extrabold px-8 md:px-11 py-4 md:py-5 rounded-2xl transition-all duration-200 text-base md:text-lg tracking-tight flex items-center justify-center gap-2 group">
                  Explore Paths <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-200" />
                </button>
              </div>
              <div className="flex items-center justify-center lg:justify-start gap-4 pt-4 anim-cta">
                <div className="flex -space-x-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-bg bg-card overflow-hidden shadow-lg hover:scale-110 transition-transform duration-200"><img src={`https://i.pravatar.cc/100?u=user${i}`} alt="" className="w-full h-full object-cover" /></div>
                  ))}
                  <div className="w-8 h-8 md:w-10 md:h-10 rounded-full border-2 border-bg bg-accent/20 flex items-center justify-center text-[8px] md:text-[10px] font-bold text-accent shadow-lg backdrop-blur-sm">+<AnimatedCounter value={50} suffix="k" /></div>
                </div>
                <span className="text-[10px] md:text-sm font-bold text-text3 uppercase tracking-widest font-display">Join 50k+ students globally</span>
              </div>
            </div>

            <div className="relative mt-12 lg:mt-0 anim-visual">
              <div className="absolute -inset-10 bg-accent/20 rounded-full blur-[120px] opacity-50" />
              <div className="relative z-10 aspect-square rounded-[32px] md:rounded-[48px] bg-gradient-to-br from-accent/20 to-pink/10 border border-border backdrop-blur-3xl flex items-center justify-center overflow-hidden shadow-[0_0_80px_rgba(124,109,250,0.1)]">
                <div className="w-48 h-48 md:w-72 md:h-72 flex items-center justify-center rotate-3 hover:rotate-0 transition-transform duration-500 relative">
                  <img src="/brand/bot.png" className="w-full h-full object-contain" alt="AI Chat Bot" />
                </div>
                <div className="absolute w-[72px] h-[72px] rounded-full border border-accent/20 top-6 right-6" style={{ animation: 'orbit 10s linear infinite' }}><div className="w-2.5 h-2.5 rounded-full bg-accent/40 absolute -top-1 left-1/2 -translate-x-1/2" /></div>
                <div className="absolute w-[100px] h-[100px] rounded-full border border-pink/10 bottom-10 left-6" style={{ animation: 'orbit-reverse 14s linear infinite' }}><div className="w-2 h-2 rounded-full bg-pink/40 absolute -top-1 left-1/2 -translate-x-1/2" /></div>
              </div>
              <div className="absolute top-0 left-0 -translate-x-1/3 -translate-y-1/3 z-20 animate-float" style={{ animationDuration: '6s' }}>
                <div className="bg-card/90 backdrop-blur-2xl border border-border rounded-2xl md:rounded-[28px] p-3 md:p-5 shadow-[0_15px_40px_rgba(0,0,0,0.15)]">
                  <div className="flex items-center gap-2.5 md:gap-3.5">
                    <div className="w-9 h-9 md:w-13 md:h-13 rounded-xl md:rounded-2xl bg-orange/20 flex items-center justify-center text-orange shadow-inner shrink-0"><TrendingUp className="w-4 h-4 md:w-6 md:h-6" /></div>
                    <div><p className="text-[7px] md:text-[9px] font-bold text-text3 uppercase tracking-[0.2em] mb-0.5">Current Streak</p><p className="text-base md:text-2xl font-extrabold font-display text-orange tracking-tight leading-none"><AnimatedCounter value={14} suffix=" Days" /></p></div>
                  </div>
                </div>
              </div>
              <div className="absolute bottom-0 right-0 translate-x-1/3 translate-y-1/3 z-20" style={{ animation: 'float 7s ease-in-out 1.5s infinite', willChange: 'transform' }}>
                <div className="bg-card/90 backdrop-blur-2xl border border-border rounded-2xl md:rounded-[28px] p-3 md:p-6 shadow-[0_15px_40px_rgba(0,0,0,0.15)] w-48 md:w-64">
                  <div className="flex items-center justify-between mb-2 md:mb-3"><p className="text-[9px] md:text-xs font-bold text-text uppercase tracking-[0.15em]">Python Mastery</p><p className="text-xs md:text-base font-extrabold text-accent">85%</p></div>
                  <div className="h-2 md:h-2.5 bg-bg3 rounded-full overflow-hidden border border-border/50"><div className="h-full bg-gradient-to-r from-accent to-pink rounded-full shadow-glow" style={{ width: '85%' }} /></div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* LIBRARY */}
        <section id="library" className="scroll-mt-20">
          <SlideUp>
            <div className="py-16 md:py-32 bg-bg2/40">
              <div className="w-full mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
                <div className="mb-12 md:mb-20">
                  <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-8">
                    <div className="space-y-3 md:space-y-4">
                      <p className="text-accent text-xs font-bold uppercase tracking-[0.3em]">Popular Reads</p>
                      <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Trending Books</h2>
                      <p className="text-text3 text-base md:text-xl max-w-3xl font-medium leading-relaxed">Discover what the community is reading right now.</p>
                    </div>
                    <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Library'); }} className="text-accent font-black flex items-center gap-2 group hover:gap-4 transition-all uppercase tracking-[0.3em] text-[10px] md:text-xs pb-1 shrink-0">
                      Browse Library <ChevronRight className="w-5 h-5 md:w-6 md:h-6 group-hover:translate-x-1 transition-transform duration-200" />
                    </button>
                  </div>
                </div>
                {books.length > 0 ? (
                  <div className="relative">
                    <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-bg2/40 to-transparent z-10 pointer-events-none" />
                    <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-bg2/40 to-transparent z-10 pointer-events-none" />
                    <div className="overflow-hidden rounded-3xl">
                      <div className="flex gap-6 marquee-track" style={{ width: 'max-content' }}>
                        {[...books, ...books].map((book, idx) => (
                          <div key={idx} className="w-52 md:w-60 shrink-0 group cursor-pointer" onClick={() => onNavigate && onNavigate('Library')}>
                            <div className="relative mb-4 aspect-[3/4] rounded-2xl overflow-hidden bg-card border-2 border-border/80 shadow-lg group-hover:shadow-xl group-hover:border-accent/40 transition-all duration-300">
                              {book.cover_url ? (
                                <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500" />
                              ) : (
                                <div className="w-full h-full bg-gradient-to-br from-accent/20 to-pink/20 flex items-center justify-center"><BookOpen className="w-10 h-10 md:w-14 md:h-14 text-accent/40" /></div>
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
                                  <span key={ti} className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-accent/10 text-accent/80 border border-accent/10">{tag}</span>
                                ))}
                                {book.tags.length > 2 && <span className="text-[9px] md:text-[10px] font-bold text-text3">+{book.tags.length - 2}</span>}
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
                      <div key={s} className="w-52 md:w-60 shrink-0 animate-pulse"><div className="aspect-[3/4] rounded-2xl bg-card border-2 border-border/80 mb-4" /><div className="h-4 bg-card rounded-lg w-3/4 mb-2" /><div className="h-3 bg-card rounded-lg w-1/2" /></div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </SlideUp>
        </section>

        {/* LEARNING PATHS */}
        <section id="learning-paths" className="scroll-mt-20">
          <SlideUp>
            <div className="py-16 md:py-32">
              <div className="w-full mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
                <div className="text-center space-y-4 mb-16 md:mb-24">
                  <p className="text-accent text-xs font-bold uppercase tracking-[0.3em]">Learning Paths</p>
                  <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Choose Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-accent2 to-pink animate-gradient">Journey</span></h2>
                  <p className="text-text3 text-base md:text-xl max-w-3xl mx-auto font-medium leading-relaxed">Structured roadmaps designed by experts to take you from beginner to job-ready.</p>
                </div>
                <div className="grid md:grid-cols-3 gap-8 md:gap-10">
                  {effectivePaths.slice(0, 3).map((path, i) => {
                    const PathIcon = path.icon || BookMarked;
                    const diffColor = difficultyColors[path.difficulty_level] || 'text-accent border-accent/30 bg-accent/10';
                    const tags = path.tags || [];
                    const displayTags = tags.slice(0, 3);
                    const steps = path.steps || [];
                    return (
                      <SlideUp key={path.id} delay={i * 100}>
                        <div className="group relative bg-bg2/80 backdrop-blur-sm border border-border/80 hover:border-accent rounded-[32px] md:rounded-[40px] p-8 md:p-10 hover:-translate-y-1 transition-transform duration-300 overflow-hidden flex flex-col h-full">
                          <div className="absolute inset-0 bg-gradient-to-b from-accent/5 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                          <div className="absolute -top-20 -right-20 w-40 h-40 bg-accent/5 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500" />
                          <div className="relative z-10 flex flex-col flex-1">
                            <div className="flex items-start justify-between mb-6">
                              <div className="w-14 h-14 md:w-16 md:h-16 rounded-2xl bg-accent/10 flex items-center justify-center text-accent group-hover:scale-110 transition-transform duration-300 shadow-lg"><PathIcon className="w-7 h-7 md:w-8 md:h-8" /></div>
                              <span className={`flex items-center gap-1.5 text-[9px] md:text-[10px] font-black uppercase tracking-[0.15em] px-3 py-1.5 rounded-full border ${diffColor}`}>{path.difficulty_level || 'All Levels'}</span>
                            </div>
                            <div className="flex-1">
                              <h3 className="text-2xl md:text-3xl font-extrabold font-display tracking-tight text-text mb-3 group-hover:text-accent transition-colors duration-300">{path.title}</h3>
                              <p className="text-text3 text-sm md:text-base leading-relaxed font-medium mb-6 opacity-80">{path.description}</p>
                              {displayTags.length > 0 && (
                                <div className="flex flex-wrap gap-2 mb-8">
                                  {displayTags.map((tag, ti) => (<span key={ti} className="text-[9px] md:text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-accent/10 text-accent/80 border border-accent/10">{tag}</span>))}
                                </div>
                              )}
                              {steps.length > 0 && (
                                <div className="mb-8 space-y-2">
                                  {steps.map((step, si) => (
                                    <div key={si} className="flex items-center gap-3">
                                      <div className={`relative flex items-center justify-center w-6 h-6 rounded-full border-2 shrink-0 ${step.completed ? 'bg-green border-green text-white' : 'border-border/60 bg-bg3/50'}`}>
                                        {step.completed ? <CheckCircle className="w-4 h-4" /> : <div className="w-2 h-2 rounded-full bg-border/40" />}
                                        {si < steps.length - 1 && <div className={`absolute top-full left-1/2 -translate-x-1/2 w-px h-2 ${step.completed ? 'bg-green/50' : 'bg-border/30'}`} />}
                                      </div>
                                      <span className={`text-xs md:text-sm font-bold ${step.completed ? 'text-text' : 'text-text3'}`}>{step.title}</span>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                            <div className="flex items-center justify-between pt-6 border-t border-border/60">
                              <div className="flex items-center gap-3">
                                {path.enrolled_count != null && (
                                  <span className="flex items-center gap-1.5 text-[10px] md:text-xs font-bold text-text3"><Users className="w-3.5 h-3.5" /><AnimatedCounter value={path.enrolled_count} /> enrolled</span>
                                )}
                              </div>
                              <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Learning Paths'); }} className="bg-accent/10 text-accent font-black px-5 md:px-6 py-2.5 md:py-3 rounded-xl md:rounded-2xl hover:bg-accent hover:text-white transition-colors duration-200 text-[9px] md:text-[10px] uppercase tracking-[0.25em] flex items-center gap-2 group/btn">
                                Explore <ArrowRight className="w-3.5 h-3.5 group-hover/btn:translate-x-1 transition-transform duration-200" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </SlideUp>
                    );
                  })}
                </div>
                <SlideUp delay={200}>
                  <div className="text-center mt-12 md:mt-16">
                    <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Learning Paths'); }} className="inline-flex items-center gap-3 bg-card border-2 border-border/80 hover:border-accent/40 text-text font-extrabold px-8 md:px-12 py-4 md:py-5 rounded-2xl transition-all duration-200 text-sm md:text-base uppercase tracking-[0.2em] shadow-lg group">
                      View All Paths <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform duration-200" />
                    </button>
                  </div>
                </SlideUp>
              </div>
            </div>
          </SlideUp>
        </section>

        {/* COMMUNITY */}
        <section id="community" className="scroll-mt-20">
          <SlideUp>
            <div className="py-16 md:py-32 bg-bg2/40">
              <div className="w-full mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
                <div className="text-center space-y-4 mb-16 md:mb-24">
                  <p className="text-accent2 text-xs font-bold uppercase tracking-[0.3em]">Community Hivemind</p>
                  <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Where Knowledge Multiplies</h2>
                  <p className="text-text3 text-base md:text-xl max-w-3xl mx-auto font-medium leading-relaxed">Join the conversation. Ask questions, share insights, and learn from the collective intelligence of thousands of learners.</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_320px] gap-8 md:gap-10">
                  {/* Sidebar 1 - Trending */}
                  <div className="space-y-6 md:space-y-8 order-2 lg:order-1">
                    <div className="bg-card border border-border rounded-3xl md:rounded-[32px] p-6 md:p-8 space-y-6 md:space-y-8 shadow-2xl">
                      <h4 className="font-display font-bold text-sm uppercase tracking-[0.2em] text-text2">Trending Topics</h4>
                      <div className="space-y-4 md:space-y-5">
                        {trendingTopics.length > 0 ? trendingTopics.map((topic, i) => (
                          <div key={i} className="flex items-center justify-between group cursor-pointer">
                            <span className="text-sm font-bold text-accent group-hover:text-accent/80 transition-colors tracking-tight">{topic.tag}</span>
                            <span className="text-xs font-bold text-text3">{topic.count}</span>
                          </div>
                        )) : (
                          <p className="text-text3 text-sm font-medium">No trending topics yet</p>
                        )}
                      </div>
                      <button className="w-full py-3 md:py-4 rounded-xl md:rounded-2xl border border-border text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-text3 hover:text-text hover:border-accent/20 transition-all bg-bg2/50">
                        Explore All Topics
                      </button>
                    </div>

                    <div className="bg-card border border-border rounded-3xl md:rounded-[32px] p-6 md:p-8 space-y-5 md:space-y-6 shadow-2xl">
                      <h4 className="font-display font-bold text-sm uppercase tracking-[0.2em] text-text2">Today's Activity</h4>
                      <div className="space-y-4 md:space-y-5">
                        {[
                          ['New Posts', communityStats?.totalPosts],
                          ['Replies', communityStats?.totalComments],
                          ['Active Users', communityStats?.activeUsers],
                        ].map(([label, val], i) => (
                          <div key={i} className="flex items-center justify-between">
                            <span className="text-sm font-bold text-text3 tracking-tight">{label}</span>
                            <span className="text-base font-extrabold text-text">{val != null ? formatNumber(val) : '...'}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Main Content - Feed */}
                  <div className="space-y-6 md:space-y-8 order-1 lg:order-2">
                    <div className="bg-card2 border border-border rounded-3xl md:rounded-[32px] p-6 md:p-8 space-y-5 md:space-y-6 shadow-2xl relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-accent/5 rounded-full blur-3xl" />
                      <textarea 
                        placeholder="Share your knowledge or ask a question..." 
                        className="w-full bg-transparent border-none focus:ring-0 text-text text-base md:text-lg resize-none h-20 md:h-24 placeholder:text-text3 font-medium leading-relaxed"
                      />
                      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 md:pt-6 border-t border-border">
                        <div className="flex gap-2 md:gap-3 flex-wrap">
                          {[
                            { icon: Code, label: 'Code' },
                            { icon: Camera, label: 'Image' },
                            { icon: FileText, label: 'Post' },
                          ].map((btn) => (
                            <button key={btn.label} className="flex items-center gap-2 px-3 md:px-5 py-2 md:py-2.5 rounded-xl md:rounded-2xl bg-bg2/50 hover:bg-bg2 text-text2 hover:text-text transition-all text-[10px] md:text-[11px] font-bold uppercase tracking-[0.15em] border border-border">
                              <btn.icon className="w-4 h-4" /> {btn.label}
                            </button>
                          ))}
                        </div>
                        <button className="bg-accent text-white font-extrabold px-6 md:px-10 py-2.5 md:py-3 rounded-xl md:rounded-2xl hover:opacity-90 transition-all text-sm tracking-tight shadow-glow flex items-center justify-center gap-2">
                          Post <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {communityPosts.length > 0 ? (() => {
                      const post = communityPosts[0];
                      const roleBadge = post.author_role === 'admin' ? { label: 'Admin', color: 'bg-red-500/10 text-red-500 border-red-500/20' }
                        : post.author_role === 'mentor' ? { label: 'Mentor', color: 'bg-orange-500/10 text-orange-500 border-orange-500/20' }
                        : null;
                      return (
                      <div className="bg-card2 border border-border rounded-3xl md:rounded-[40px] p-6 md:p-10 space-y-6 md:space-y-8 shadow-2xl relative group">
                        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-4 md:gap-5">
                            {post.author_avatar ? (
                              <img src={post.author_avatar} alt={post.author_name} className="w-10 h-10 md:w-14 md:h-14 rounded-full object-cover shadow-xl" />
                            ) : (
                              <div className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-[#7c6dfa] to-[#a78bfa] flex items-center justify-center text-white font-extrabold text-base md:text-xl shadow-xl">
                                {post.author_name?.charAt(0) || '?'}
                              </div>
                            )}
                            <div>
                              <div className="flex flex-wrap items-center gap-2 md:gap-3">
                                <span className="font-extrabold text-base md:text-lg tracking-tight text-text">{post.author_name}</span>
                                {roleBadge && (
                                  <span className={`text-[8px] md:text-[10px] px-2 py-0.5 md:px-2.5 md:py-1 rounded uppercase font-extrabold tracking-[0.15em] border ${roleBadge.color}`}>{roleBadge.label}</span>
                                )}
                              </div>
                              <span className="text-[8px] md:text-[10px] text-text3 font-bold uppercase tracking-[0.2em] mt-1 block">{timeAgo(post.created_at)}</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 md:gap-4 self-end sm:self-auto">
                            {post.tags?.length > 0 && (
                              <span className="text-[8px] md:text-[10px] font-extrabold uppercase tracking-[0.2em] text-accent2 bg-accent/10 px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-accent/20 shadow-inner">#{formatTag(post.tags[0])}</span>
                            )}
                            <MoreHorizontal className="w-5 h-5 text-text3 cursor-pointer hover:text-text transition-colors" />
                          </div>
                        </div>
                        <div className="space-y-4 md:space-y-5">
                          <h3 className="text-xl md:text-2xl font-extrabold leading-tight tracking-tight text-text">{post.title}</h3>
                          <div className="text-text2 text-base md:text-lg leading-relaxed font-medium opacity-90 [&_p]:my-1.5">
                            {renderContent(post.content)}
                          </div>
                        </div>
                        {post.code && (
                          <CodeBlock language={post.code_language} code={post.code} />
                        )}
                        <div className="flex flex-wrap items-center gap-6 md:gap-10 pt-4 border-t border-border">
                          <button className="flex items-center gap-2 text-text3 hover:text-text transition-all text-[10px] md:text-xs font-extrabold uppercase tracking-[0.15em] group-hover:text-accent2"><MessageCircle className="w-4 h-4 md:w-5 md:h-5" /> {post.comments_count} {post.comments_count === 1 ? 'reply' : 'replies'}</button>
                          <button className="flex items-center gap-2 text-text3 hover:text-text transition-all text-[10px] md:text-xs font-extrabold uppercase tracking-[0.15em]"><Bookmark className="w-4 h-4 md:w-5 md:h-5" /> Save</button>
                          <button className="flex items-center gap-2 text-text3 hover:text-text transition-all text-[10px] md:text-xs font-extrabold uppercase tracking-[0.15em]"><Share2 className="w-4 h-4 md:w-5 md:h-5" /> Share</button>
                        </div>
                        {featuredComments.length > 0 && (() => {
                          const comment = featuredComments[0];
                          const commentRoleBadge = comment.author_role === 'admin' ? { label: 'Admin', color: 'bg-red-500/10 text-red-500 border-red-500/20' }
                            : comment.author_role === 'mentor' ? { label: 'Mentor', color: 'bg-orange-500/10 text-orange-500 border-orange-500/20' }
                            : null;
                          return (
                          <div className="pl-6 md:pl-10 border-l-4 border-accent/20 space-y-4 md:space-y-6 mt-6 md:mt-8">
                            <div className="flex items-center gap-3 md:gap-4">
                              {comment.author_avatar ? (
                                <img src={comment.author_avatar} alt={comment.author_name} className="w-8 h-8 md:w-10 md:h-10 rounded-full object-cover shadow-lg" />
                              ) : (
                                <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-orange to-pink flex items-center justify-center text-white font-extrabold text-xs shadow-lg">
                                  {comment.author_name?.charAt(0) || '?'}
                                </div>
                              )}
                              <div>
                                <div className="flex items-center gap-2 md:gap-3">
                                  <span className="font-extrabold text-xs md:text-sm tracking-tight text-text">{comment.author_name}</span>
                                  {commentRoleBadge && (
                                    <span className={`text-[8px] md:text-[9px] px-2 py-0.5 rounded uppercase font-extrabold tracking-[0.15em] border ${commentRoleBadge.color}`}>{commentRoleBadge.label}</span>
                                  )}
                                </div>
                                <span className="text-[8px] md:text-[10px] text-text3 font-bold uppercase tracking-widest">{timeAgo(comment.created_at)}</span>
                              </div>
                            </div>
                            <p className="text-text2 text-sm md:text-base leading-relaxed font-medium opacity-90">{comment.content}</p>
                          </div>
                          );
                        })()}
                      </div>
                      );
                    })() : (
                      <div className="bg-card2 border border-border rounded-3xl md:rounded-[40px] p-6 md:p-10 shadow-2xl">
                        <p className="text-text3 text-center text-sm font-medium">No community posts yet. Be the first to share!</p>
                      </div>
                    )}
                    <div className="text-center">
                      <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Community'); }} className="inline-flex items-center gap-3 bg-accent text-white font-extrabold px-8 md:px-12 py-4 md:py-5 rounded-2xl hover:opacity-90 transition-opacity text-sm md:text-base uppercase tracking-[0.2em] shadow-glow group">
                        Join the Community <ArrowRight className="w-5 h-5 group-hover:translate-x-1.5 transition-transform duration-200" />
                      </button>
                    </div>
                  </div>

                  {/* Sidebar 2 - Contributors */}
                  <div className="space-y-8 md:space-y-12 order-3">
                    <div className="bg-card border border-border rounded-3xl md:rounded-[40px] p-6 md:p-10 space-y-8 md:space-y-10 shadow-2xl">
                      <h4 className="font-display font-extrabold text-sm uppercase tracking-[0.3em] text-text2">Top Contributors</h4>
                      <div className="space-y-6 md:space-y-8">
                        {contributors.length > 0 ? contributors.map((user) => (
                          <div key={user.id} className="flex items-center gap-4 md:gap-5 group cursor-pointer">
                            <span className="text-[10px] md:text-xs font-black text-text3 w-4 md:w-5 text-center group-hover:text-text transition-colors">{user.rank}</span>
                            {user.avatar_url ? (
                              <img src={user.avatar_url} alt={user.full_name} className="w-9 h-9 md:w-11 md:h-11 rounded-full object-cover border-2 border-accent/20 group-hover:scale-110 transition-transform" />
                            ) : (
                              <div className="w-9 h-9 md:w-11 md:h-11 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs md:text-sm font-black border border-accent/20 group-hover:scale-110 transition-transform">
                                {user.full_name?.split(' ').map(n => n[0]).join('')}
                              </div>
                            )}
                            <div className="flex-1">
                              <p className="text-sm md:text-base font-black tracking-tight group-hover:text-accent transition-colors text-text">{user.full_name}</p>
                              <p className="text-[9px] md:text-[11px] text-text3 font-black uppercase tracking-[0.2em] mt-0.5">{user.xp_points?.toLocaleString()} XP</p>
                            </div>
                          </div>
                        )) : (
                          <p className="text-text3 text-sm font-medium">No contributors yet</p>
                        )}
                      </div>
                      <button className="w-full py-3 md:py-4 rounded-xl md:rounded-2xl border border-border text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-text3 hover:text-text hover:border-accent/20 transition-all bg-bg2/50">
                        View Full Leaderboard
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SlideUp>
        </section>

        {/* --- CONTACT SECTION --- */}
        <section id="contact" className="scroll-mt-20">
          <SlideUp>
            <div className="py-16 md:py-32 bg-bg2/20">
              <div className="w-full mx-auto px-4 md:px-6 lg:px-8 max-w-7xl">
                <div className="text-center space-y-4 mb-16 md:mb-24">
                  <p className="text-accent2 text-xs font-bold uppercase tracking-[0.3em]">Get In Touch</p>
                  <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Let's Build Together</h2>
                  <p className="text-text3 text-base md:text-xl max-w-3xl mx-auto font-medium leading-relaxed">
                    Have questions, feedback, or ideas? We'd love to hear from you.
                  </p>
                </div>

                <div className="max-w-4xl mx-auto">
                  <div className="bg-gradient-to-br from-card to-bg2 border border-border rounded-3xl md:rounded-[40px] p-8 md:p-12 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/5 rounded-full blur-3xl" />

                    <div className="relative z-10 text-center mb-10 md:mb-12">
                      <div className="w-16 h-16 mx-auto mb-6 rounded-2xl bg-accent/10 flex items-center justify-center">
                        <MessageCircle className="w-8 h-8 text-accent" />
                      </div>
                      <h3 className="text-2xl md:text-4xl font-extrabold font-display tracking-tight text-text mb-3">We'd Love to Hear From You</h3>
                      <p className="text-text3 text-base md:text-lg max-w-2xl mx-auto font-medium leading-relaxed">
                        Whether it's feedback, a bug report, or just to say hi — reach out and we'll get back to you within 24 hours.
                      </p>
                    </div>

                    <div className="relative mb-10 md:mb-12">
                      <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-card via-card/80 to-transparent z-10 pointer-events-none" />
                      <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-card via-card/80 to-transparent z-10 pointer-events-none" />
                      <div className="overflow-hidden rounded-3xl">
                        <div className="flex gap-3 marquee-track" style={{ width: 'max-content' }}>
                          {['General Inquiry', 'Technical Support', 'Bug Report', 'Feature Request', 'Partnerships', 'Account Help', 'Billing', 'Course Suggestions'].map((topic, i) => (
                            <button key={i} onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Contact'); }} className="px-6 py-3 rounded-xl bg-bg2/50 border border-border text-text2 hover:text-text hover:border-accent/20 transition-all text-[10px] md:text-xs font-bold uppercase tracking-[0.15em] whitespace-nowrap shrink-0">
                              {topic}
                            </button>
                          ))}
                          {['General Inquiry', 'Technical Support', 'Bug Report', 'Feature Request', 'Partnerships', 'Account Help', 'Billing', 'Course Suggestions'].map((topic, i) => (
                            <button key={i + 100} onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Contact'); }} className="px-6 py-3 rounded-xl bg-bg2/50 border border-border text-text2 hover:text-text hover:border-accent/20 transition-all text-[10px] md:text-xs font-bold uppercase tracking-[0.15em] whitespace-nowrap shrink-0">
                              {topic}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="text-center">
                      <button onClick={(e) => { e.preventDefault(); onNavigate && onNavigate('Contact'); }} className="inline-flex items-center gap-3 bg-gradient-to-r from-accent to-purple-600 text-white font-extrabold px-10 md:px-14 py-4 md:py-5 rounded-2xl hover:scale-[1.04] active:scale-[0.97] transition-all duration-200 text-sm md:text-base uppercase tracking-[0.2em] shadow-glow group relative overflow-hidden">
                        <span className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-shimmer opacity-0 group-hover:opacity-100" />
                        <span className="relative z-10">Open Contact Form</span>
                        <ArrowRight className="w-5 h-5 relative z-10 group-hover:translate-x-1.5 transition-transform duration-200" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </SlideUp>
        </section>
      </main>
      )}

      {/* Footer */}
      <footer className="relative bg-bg2 pt-20 pb-10 border-t border-border px-6">
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-blue-500 via-purple-600 to-orange-500 opacity-50"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 lg:gap-8 mb-16">
            <div className="lg:col-span-4 flex flex-col gap-6">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 flex items-center justify-center flex-shrink-0"><img src="/brand/logo-purple.png" className="w-full h-full object-contain logo-light-theme" alt={platform_name} /><img src="/brand/logo-white.png" className="w-full h-full object-contain logo-dark-theme" alt={platform_name} /></div><span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
              </div>
              <p className="text-text2 text-sm leading-relaxed max-w-xs">
                Empower your learning journey with AI-driven paths, interactive books, and a thriving community.
              </p>
              <div className="flex items-center gap-4 mt-2">
                {[X, Camera, Disc, Globe].map((Icon, i) => (
                  <a key={i} href="#" className="w-10 h-10 rounded-full bg-bg2 border border-border flex items-center justify-center text-text3 hover:text-blue-600 hover:border-blue-600 transition-all shadow-sm">
                    <Icon className="w-4 h-4" />
                  </a>
                ))}
              </div>
            </div>
            <div className="lg:col-span-2">
              <h5 className="font-bold text-text mb-6 uppercase text-sm tracking-wider">Product</h5>
              <ul className="flex flex-col gap-4">
                {[{ name: 'Library', id: 'library' }, { name: 'Learning Paths', id: 'learning-paths' }, { name: 'Community', id: 'community' }].map(item => (
                  <li key={item.name}><button onClick={() => { document.getElementById(item.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }); }} className="text-text2 hover:text-blue-600 text-sm transition-colors">{item.name}</button></li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-2">
              <h5 className="font-bold text-text mb-6 uppercase text-sm tracking-wider">Resources</h5>
              <ul className="flex flex-col gap-4">
                {[{ name: 'Contact Us', page: 'Contact' }, { name: 'Privacy Policy', page: 'Privacy Policy' }, { name: 'Terms of Service', page: 'Terms of Service' }].map(item => (
                  <li key={item.name}><button onClick={() => onNavigate && onNavigate(item.page)} className="text-text2 hover:text-purple-600 text-sm transition-colors">{item.name}</button></li>
                ))}
              </ul>
            </div>
            <div className="lg:col-span-4 bg-bg2/50 backdrop-blur-sm p-6 rounded-2xl border border-border shadow-lg">
              <h5 className="font-bold text-text mb-3 text-lg">Stay Updated</h5>
              <p className="text-text2 text-sm mb-6">Get learning tips and platform updates.</p>
              <form className="flex gap-2">
                <input type="email" placeholder="Enter your email" className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-sm text-text focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all" />
                <button type="submit" className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-xl font-bold text-sm hover:shadow-lg transition-all flex-shrink-0">
                  Subscribe
                </button>
              </form>
            </div>
          </div>
          <div className="flex flex-col md:flex-row justify-between items-center pt-8 border-t border-border gap-4">
            <p className="text-text3 text-sm">© 2026 {platform_name} Learning. All rights reserved.</p>
            <div className="flex gap-6">
              <button onClick={() => onNavigate && onNavigate('Privacy Policy')} className="text-text3 hover:text-text text-sm transition-colors">Privacy Policy</button>
              <button onClick={() => onNavigate && onNavigate('Terms of Service')} className="text-text3 hover:text-text text-sm transition-colors">Terms of Service</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;
