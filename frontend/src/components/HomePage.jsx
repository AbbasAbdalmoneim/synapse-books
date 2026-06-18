import React, { useState } from 'react';
import { useSettings } from '../context/SettingsContext';
import { 
  Zap, 
  Search, 
  MessageSquare, 
  Code, 
  Image as ImageIcon, 
  FileText, 
  TrendingUp, 
  Users, 
  Trophy, 
  Calendar, 
  ChevronRight, 
  Play, 
  Clock, 
  Heart, 
  Share2, 
  Bookmark,
  Bell,
  Menu,
  X,
  Mail,
  Disc,
  Globe,
  Brain,
  Sword,
  BarChart3,
  Cpu,
  Camera,
  Layout,
  Send,
  CheckCircle2,
  MoreHorizontal,
  Award,
  Home,
  Library,
  BookOpen
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const HomePage = ({ onNavigate }) => {
  const { isAuthenticated, user } = useAuth();
  const { platform_name } = useSettings();
  const [activeTab, setActiveTab] = useState('Recent');
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', target: 'Home' },
    { name: 'Library', target: 'Library' },
    { name: 'Roadmaps', target: 'Learning Paths' },
    { name: 'Community', target: 'Community' },
    { name: 'Contact', target: 'Contact' },
  ];

  if (isAuthenticated) {
    return (
      <div className="min-h-screen bg-bg text-text font-inter antialiased">
        <nav className="flex items-center justify-between px-8 h-16 bg-bg/80 backdrop-blur-xl border-b border-border">
          <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate && onNavigate('Home')}>
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm"><i className="fa-solid fa-brain text-white text-sm"></i></div>
            <span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
          </div>
          <div className="flex items-center gap-4">
            <button onClick={() => onNavigate && onNavigate('Dashboard')} className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-6 py-2.5 rounded-full font-bold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all">
              Dashboard
            </button>
          </div>
        </nav>
        <main className="max-w-4xl mx-auto px-6 pt-24 pb-16">
          <div className="mb-12">
            <h1 className="text-4xl font-bold font-display text-text mb-2">
              Welcome back, {user?.full_name?.split(' ')[0] || 'Learner'}
            </h1>
            <p className="text-text2 text-lg">Continue where you left off.</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
            <div className="bg-bg2 border border-border rounded-2xl p-6">
              <p className="text-text3 text-sm font-medium uppercase tracking-wider mb-1">Total XP</p>
              <p className="text-3xl font-bold text-text">{user?.xp_points || 0}</p>
            </div>
            <div className="bg-bg2 border border-border rounded-2xl p-6">
              <p className="text-text3 text-sm font-medium uppercase tracking-wider mb-1">Streak</p>
              <p className="text-3xl font-bold text-text">
                {Array.isArray(user?.streaks) ? user?.streaks[0]?.current_streak : user?.streaks?.current_streak || 0} days
              </p>
            </div>
            <div className="bg-bg2 border border-border rounded-2xl p-6">
              <p className="text-text3 text-sm font-medium uppercase tracking-wider mb-1">Role</p>
              <p className="text-3xl font-bold text-text capitalize">{user?.role || 'Student'}</p>
            </div>
          </div>
          <div className="bg-bg2 border border-border rounded-3xl p-8">
            <div className="flex items-center gap-3 mb-6">
              <BookOpen className="w-6 h-6 text-accent" />
              <h2 className="text-2xl font-bold font-display text-text">Continue Reading</h2>
            </div>
            <p className="text-text2 mb-6">Pick up where you left off in your learning journey.</p>
            <button onClick={() => onNavigate && onNavigate('Library')} className="bg-gradient-to-r from-cyan-500 to-purple-600 text-white px-8 py-3 rounded-2xl font-bold hover:shadow-lg hover:shadow-purple-500/30 transition-all">
              Browse Library
            </button>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg text-text font-inter selection:bg-accent/30 selection:text-white antialiased overflow-x-hidden">
      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-4 md:px-8 h-16 bg-bg/80 backdrop-blur-xl border-b border-border">
        <div className="flex items-center gap-2 group cursor-pointer" onClick={() => onNavigate && onNavigate('Home')}>
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0">
            <i className="fa-solid fa-brain text-white text-sm"></i>
          </div>
          <span className="font-display font-bold text-xl tracking-tight text-text">{platform_name}</span>
        </div>

        {/* Desktop Menu */}
        <div className="hidden lg:flex items-center gap-10">
          {navItems.map((item) => (
            <button 
              key={item.name} 
              onClick={() => onNavigate && onNavigate(item.target)}
              className="flex items-center gap-2 text-sm font-bold transition-all uppercase tracking-widest text-text2 hover:text-text"
            >
              {item.name}
            </button>
          ))}
        </div>

        {/* Desktop Auth Buttons */}
        <div className="hidden lg:flex items-center gap-4">
          <button onClick={() => onNavigate && onNavigate('Login')} className="text-text2 hover:text-text text-sm font-bold transition-all px-4 py-2 uppercase tracking-widest">
            Login
          </button>
          <button onClick={() => onNavigate && onNavigate('Sign Up')} className="bg-text text-bg text-sm font-extrabold px-6 py-2.5 rounded-full shadow-glow2 hover:scale-105 transition-all tracking-wide">
            Sign Up
          </button>
        </div>

        {/* Mobile Menu Toggle */}
        <button 
          className="lg:hidden p-2 text-text hover:bg-bg2 rounded-lg transition-colors"
          onClick={() => setIsMenuOpen(!isMenuOpen)}
        >
          {isMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMenuOpen && (
        <div className="fixed inset-0 z-[99] lg:hidden bg-bg/95 backdrop-blur-xl flex flex-col items-center justify-center space-y-8 animate-in fade-in zoom-in duration-300">
          {navItems.map((item) => (
            <button 
              key={item.name} 
              onClick={() => {
                onNavigate && onNavigate(item.target);
                setIsMenuOpen(false);
              }}
              className="text-2xl font-display font-bold uppercase tracking-widest text-text hover:text-accent transition-colors"
            >
              {item.name}
            </button>
          ))}
          <div className="flex flex-col w-full px-8 gap-4 pt-8 border-t border-border mt-8">
            <button 
              onClick={() => { onNavigate && onNavigate('Login'); setIsMenuOpen(false); }}
              className="w-full py-4 rounded-2xl border border-border text-text font-bold uppercase tracking-widest"
            >
              Login
            </button>
            <button 
              onClick={() => { onNavigate && onNavigate('Sign Up'); setIsMenuOpen(false); }}
              className="w-full py-4 rounded-2xl bg-accent text-white font-bold uppercase tracking-widest shadow-glow"
            >
              Sign Up
            </button>
          </div>
        </div>
      )}

      <main>
        {/* --- HERO SECTION --- */}
        <section className="relative pt-[120px] md:pt-[200px] pb-[80px] md:pb-[140px] px-4 md:px-8 overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-full opacity-5 pointer-events-none z-0 mix-blend-overlay bg-repeat" style={{ backgroundImage: 'url(/brand/pattern-mauve.png)', backgroundSize: '400px' }}></div>
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-[600px] bg-[radial-gradient(ellipse_80%_60%_at_50%_-10%,rgba(124,109,250,0.2)_0%,transparent_70%)] pointer-events-none" />
          
          <div className="max-w-7xl mx-auto grid lg:grid-cols-[1.1fr_1fr] gap-12 lg:gap-24 items-center">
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
                <button onClick={() => onNavigate && onNavigate('Sign Up')} className="w-full sm:w-auto bg-gradient-to-br from-accent to-[#6366f1] text-white font-extrabold px-8 md:px-10 py-4 md:py-5 rounded-2xl shadow-glowHero hover:scale-[1.02] transition-all text-base md:text-lg tracking-tight">
                  Start your journey now
                </button>
                <button className="w-full sm:w-auto bg-card border border-border text-text font-bold px-8 md:px-10 py-4 md:py-5 rounded-2xl flex items-center justify-center gap-3 hover:bg-bg transition-all text-base md:text-lg backdrop-blur-sm">
                  <Play className="w-5 h-5 fill-current" />
                  Watch Demo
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

              <div className="absolute -top-6 -left-2 md:-top-12 md:-left-12 z-20 bg-card/90 backdrop-blur-2xl border border-border p-4 md:p-6 rounded-2xl md:rounded-[32px] shadow-[0_20px_50px_rgba(0,0,0,0.1)] animate-bounce duration-[5000ms]">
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

        {/* --- PLATFORM SUPERPOWERS --- */}
        <section className="py-16 md:py-32 px-4 md:px-8 bg-bg2/40">
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-4 mb-16 md:mb-24">
              <p className="text-accent text-xs font-bold uppercase tracking-[0.3em]">Platform Superpowers</p>
              <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Your AI-Powered Arsenal</h2>
              <p className="text-text3 text-base md:text-xl max-w-3xl mx-auto font-medium leading-relaxed">Everything you need to accelerate your learning curve, wrapped in a beautiful, distraction-free environment.</p>
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
              {[
                { icon: Brain, title: 'Personalized AI Tutor', desc: 'Our neural engine adapts to your learning pace, identifying weak spots and generating custom exercises in real-time.', color: 'accent', bg: 'bg-accent/10' },
                { icon: Sword, title: 'Gamified Quests', desc: 'Turn complex subjects into engaging RPG-style quests with XP rewards, achievements, and epic boss challenges.', color: 'pink', bg: 'bg-pink/10' },
                { icon: BarChart3, title: 'Deep Analytics', desc: 'Visualize your mastery across subjects with beautiful, interactive data dashboards and progress insights.', color: 'cyan', bg: 'bg-cyan/10' },
                { icon: Users, title: 'Multiplayer Study Rooms', desc: 'Collaborate with peers in spatial audio rooms, share holographic notes, and tackle challenges together.', color: 'orange', bg: 'bg-orange/10', badge: 'Live Beta' },
              ].map((feat, i) => (
                <div key={i} className="bg-card border border-border p-6 md:p-10 rounded-[32px] md:rounded-[40px] hover:border-accent/20 transition-all group relative overflow-hidden hover:-translate-y-2 duration-500 shadow-xl">
                  <div className={`w-12 h-12 md:w-16 md:h-16 rounded-xl md:rounded-2xl ${feat.bg} flex items-center justify-center text-${feat.color} mb-6 md:mb-10 group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
                    <feat.icon className="w-6 h-6 md:w-8 md:h-8" />
                  </div>
                  {feat.badge && (
                    <span className="absolute top-6 right-6 md:top-10 md:right-10 px-2 py-0.5 md:px-3 md:py-1 rounded-full bg-green/10 text-green text-[8px] md:text-[10px] font-bold uppercase tracking-[0.15em] border border-green/20">
                      {feat.badge}
                    </span>
                  )}
                  <h3 className="text-xl md:text-2xl font-bold mb-3 md:mb-5 font-display tracking-tight text-text">{feat.title}</h3>
                  <p className="text-text2 text-sm md:text-base leading-relaxed font-medium opacity-80">{feat.desc}</p>
                  {i === 3 && (
                    <div className="mt-6 md:mt-8 flex items-center gap-2 md:gap-3 px-3 md:px-4 py-2 md:py-2.5 rounded-xl md:rounded-2xl bg-bg border border-border shadow-inner">
                       <span className="w-2 md:w-2.5 h-2 md:h-2.5 rounded-full bg-green animate-pulse" />
                       <span className="text-[9px] md:text-[11px] font-bold text-text3 uppercase tracking-[0.15em]">"Quantum Physics 101" Room Active</span>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* --- COMMUNITY HIVEMIND --- */}
        <section className="py-16 md:py-32 px-4 md:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="mb-12 md:mb-20 text-center md:text-left">
              <p className="text-accent2 text-xs font-bold uppercase tracking-[0.3em] mb-4 md:mb-5 border-l-0 md:border-l-4 border-accent2 pl-0 md:pl-6">Community Hivemind</p>
              <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Where Knowledge Multiplies</h2>
              <p className="text-text3 text-base md:text-xl mt-4 md:text-6xl mt-6 max-w-3xl font-medium leading-relaxed">Join the conversation. Ask questions, share insights, and learn from the collective intelligence of thousands of learners.</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr_320px] gap-8 md:gap-10">
              {/* Sidebar 1 - Trending */}
              <div className="space-y-6 md:space-y-8 order-2 lg:order-1">
                <div className="bg-card border border-border rounded-3xl md:rounded-[32px] p-6 md:p-8 space-y-6 md:space-y-8 shadow-2xl">
                  <h4 className="font-display font-bold text-sm uppercase tracking-[0.2em] text-text2">Trending Topics</h4>
                  <div className="space-y-4 md:space-y-5">
                    {[
                      ['#cs-algorithms', '1.2k'],
                      ['#machine-learning', '987'],
                      ['#web-development', '856'],
                      ['#data-science', '743'],
                      ['#ui-ux-design', '621'],
                      ['#python-basics', '589'],
                    ].map(([topic, count], i) => (
                      <div key={i} className="flex items-center justify-between group cursor-pointer">
                        <span className="text-sm font-bold text-accent group-hover:text-accent/80 transition-colors tracking-tight">{topic}</span>
                        <span className="text-xs font-bold text-text3">{count}</span>
                      </div>
                    ))}
                  </div>
                  <button className="w-full py-3 md:py-4 rounded-xl md:rounded-2xl border border-border text-[9px] md:text-[10px] font-bold uppercase tracking-[0.2em] text-text3 hover:text-text hover:border-accent/20 transition-all bg-bg2/50">
                    Explore All Topics
                  </button>
                </div>

                <div className="bg-card border border-border rounded-3xl md:rounded-[32px] p-6 md:p-8 space-y-5 md:space-y-6 shadow-2xl">
                  <h4 className="font-display font-bold text-sm uppercase tracking-[0.2em] text-text2">Today's Activity</h4>
                  <div className="space-y-4 md:space-y-5">
                    {[
                      ['New Posts', '342'],
                      ['Replies', '1.8k'],
                      ['Active Users', '4.2k'],
                    ].map(([label, val], i) => (
                      <div key={i} className="flex items-center justify-between">
                        <span className="text-sm font-bold text-text3 tracking-tight">{label}</span>
                        <span className="text-base font-extrabold text-text">{val}</span>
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
                        { icon: ImageIcon, label: 'Image' },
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

                <div className="bg-card2 border border-border rounded-3xl md:rounded-[40px] p-6 md:p-10 space-y-6 md:space-y-8 shadow-2xl relative group">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-4 md:gap-5">
                      <div className="w-10 h-10 md:w-14 md:h-14 rounded-full bg-gradient-to-br from-[#7c6dfa] to-[#a78bfa] flex items-center justify-center text-white font-extrabold text-base md:text-xl shadow-xl">AR</div>
                      <div>
                        <div className="flex flex-wrap items-center gap-2 md:gap-3">
                          <span className="font-extrabold text-base md:text-lg tracking-tight text-text">Alex Rivera</span>
                          <span className="text-[8px] md:text-[10px] bg-accent/20 text-accent px-2 py-0.5 md:px-2.5 md:py-1 rounded uppercase font-extrabold tracking-[0.15em]">Expert</span>
                        </div>
                        <span className="text-[8px] md:text-[10px] text-text3 font-bold uppercase tracking-[0.2em] mt-1 block">3h ago</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 md:gap-4 self-end sm:self-auto">
                       <span className="text-[8px] md:text-[10px] font-extrabold uppercase tracking-[0.2em] text-accent2 bg-accent/10 px-3 md:px-4 py-1.5 md:py-2 rounded-full border border-accent/20 shadow-inner">#cs-algorithms</span>
                       <MoreHorizontal className="w-5 h-5 text-text3 cursor-pointer hover:text-text transition-colors" />
                    </div>
                  </div>
                  <div className="space-y-4 md:space-y-5">
                    <h3 className="text-xl md:text-2xl font-extrabold leading-tight tracking-tight text-text">What's the most efficient way to implement a Binary Search Tree in Python?</h3>
                    <p className="text-text2 text-base md:text-lg leading-relaxed font-medium opacity-90">
                      I'm building a project that requires fast insertions and lookups. I've implemented a basic BST but wondering if there are optimizations I'm missing. Should I use a balanced tree like AVL or Red-Black instead?
                    </p>
                  </div>
                  <div className="relative group/code">
                    <div className="absolute top-4 right-4 md:top-5 md:right-6 text-[9px] md:text-[11px] font-extrabold text-accent2 uppercase tracking-[0.2em] z-10 flex items-center gap-2 md:gap-3">
                       Python <button className="text-text3/60 px-2 py-0.5 md:px-3 md:py-1 bg-bg/50 rounded-lg hover:bg-bg hover:text-text transition-all">Copy</button>
                    </div>
                    <pre className="bg-bg border border-border rounded-2xl md:rounded-3xl p-6 md:p-8 font-mono text-[13px] md:text-[15px] text-accent2 overflow-x-auto leading-relaxed shadow-[inset_0_2px_10px_rgba(0,0,0,0.1)]">
                      <code>{`class Node:\n  def __init__(self, value):\n    self.value = value\n    self.left = None\n    self.right = None`}</code>
                    </pre>
                  </div>
                  <div className="flex flex-wrap items-center gap-6 md:gap-10 pt-4 border-t border-border">
                    <button className="flex items-center gap-2 text-text3 hover:text-text transition-all text-[10px] md:text-xs font-extrabold uppercase tracking-[0.15em] group-hover:text-accent2"><MessageSquare className="w-4 h-4 md:w-5 md:h-5" /> 24 replies</button>
                    <button className="flex items-center gap-2 text-text3 hover:text-text transition-all text-[10px] md:text-xs font-extrabold uppercase tracking-[0.15em]"><Bookmark className="w-4 h-4 md:w-5 md:h-5" /> Save</button>
                    <button className="flex items-center gap-2 text-text3 hover:text-text transition-all text-[10px] md:text-xs font-extrabold uppercase tracking-[0.15em]"><Share2 className="w-4 h-4 md:w-5 md:h-5" /> Share</button>
                  </div>
                  <div className="pl-6 md:pl-10 border-l-4 border-accent/20 space-y-4 md:space-y-6 mt-6 md:mt-8">
                    <div className="flex items-center gap-3 md:gap-4">
                      <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-orange to-pink flex items-center justify-center text-white font-extrabold text-xs shadow-lg">JL</div>
                      <div>
                        <div className="flex items-center gap-2 md:gap-3">
                          <span className="font-extrabold text-xs md:text-sm tracking-tight text-text">Jordan Lee</span>
                          <span className="text-[8px] md:text-[9px] bg-orange/20 text-orange px-2 py-0.5 rounded uppercase font-extrabold tracking-[0.15em]">Mentor</span>
                        </div>
                        <span className="text-[8px] md:text-[10px] text-text3 font-bold uppercase tracking-widest">2h ago</span>
                      </div>
                    </div>
                    <p className="text-text2 text-sm md:text-base leading-relaxed font-medium opacity-90">
                      For most use cases, a self-balancing tree like AVL is the way to go. Python's built-in bisect module is also worth checking out if you're working with sorted lists.
                    </p>
                  </div>
                </div>
              </div>

              {/* Sidebar 2 - Contributors & Challenge */}
              <div className="space-y-8 md:space-y-12 order-3">
                <div className="bg-card border border-border rounded-3xl md:rounded-[40px] p-6 md:p-10 space-y-8 md:space-y-10 shadow-2xl">
                  <h4 className="font-display font-extrabold text-sm uppercase tracking-[0.3em] text-text2">Top Contributors</h4>
                  <div className="space-y-6 md:space-y-8">
                    {[
                      { name: 'Sarah Chen', points: '12,847', t: 'accent' },
                      { name: 'Marcus Lee', points: '11,234', t: 'cyan' },
                      { name: 'Emily Rodriguez', points: '9,876', t: 'pink' },
                      { name: 'David Kim', points: '8,432', t: 'orange' },
                      { name: 'Chris Taylor', points: '7,921', t: 'green' },
                    ].map((user, i) => (
                      <div key={i} className="flex items-center gap-4 md:gap-5 group cursor-pointer">
                        <span className="text-[10px] md:text-xs font-black text-text3 w-4 md:w-5 text-center group-hover:text-text transition-colors">{i + 1}</span>
                        <div className={`w-9 h-9 md:w-11 md:h-11 rounded-full bg-${user.t}/20 flex items-center justify-center text-${user.t} text-xs md:text-sm font-black border border-${user.t}/20 group-hover:scale-110 transition-transform`}>
                          {user.name.split(' ').map(n => n[0]).join('')}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm md:text-base font-black tracking-tight group-hover:text-accent transition-colors text-text">{user.name}</p>
                          <p className="text-[9px] md:text-[11px] text-text3 font-black uppercase tracking-[0.2em] mt-0.5">{user.points}</p>
                        </div>
                        {i === 0 && <Award className="w-4 h-4 md:w-5 md:h-5 text-yellow shadow-glow" />}
                      </div>
                    ))}
                  </div>
                  <button className="w-full py-3 md:py-4 rounded-xl md:rounded-2xl border border-border text-[9px] md:text-[10px] font-bold uppercase tracking-[0.3em] text-text3 hover:text-text hover:border-accent/20 transition-all bg-bg2/50">
                    View Full Leaderboard
                  </button>
                </div>

                <div className="bg-gradient-to-br from-accent/25 to-[#6366f1]/10 border border-accent/20 rounded-3xl md:rounded-[40px] p-6 md:p-10 space-y-6 md:space-y-8 shadow-2xl relative overflow-hidden group">
                  <div className="absolute -top-10 -right-10 w-32 h-32 bg-accent/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-700" />
                  <div className="flex items-center gap-3 text-accent relative z-10">
                    <Trophy className="w-5 h-5 md:w-6 md:h-6 animate-pulse" />
                    <h4 className="font-display font-extrabold text-sm uppercase tracking-[0.3em]">Weekly Challenge</h4>
                  </div>
                  <p className="text-white text-base md:text-lg leading-relaxed font-bold tracking-tight relative z-10">
                    Implement Dijkstra's algorithm in your favorite language. Best solution wins 500 XP!
                  </p>
                  <div className="space-y-1 md:space-y-2 relative z-10">
                    <p className="text-[9px] md:text-[11px] font-black text-text3 uppercase tracking-[0.4em]">Ends in:</p>
                    <p className="text-xl md:text-2xl font-black text-accent2 font-display tracking-tighter">2d 14h 32m</p>
                  </div>
                  <button className="w-full bg-accent text-white font-black py-3.5 md:py-4.5 rounded-xl md:rounded-2xl shadow-glow transition-all hover:scale-[1.03] active:scale-[0.98] uppercase tracking-[0.3em] text-[10px] md:text-xs relative z-10">
                    Join Challenge
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* --- LEARNING PATHS --- */}
        <section className="py-16 md:py-32 px-4 md:px-8 bg-bg2/40">
          <div className="max-w-7xl mx-auto space-y-12 md:space-y-20">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 md:gap-8 border-b border-border pb-8 md:pb-12">
              <div className="space-y-3 md:space-y-4">
                <p className="text-pink text-xs font-bold uppercase tracking-[0.4em]">Structured Roadmaps</p>
                <h2 className="text-3xl md:text-6xl font-extrabold font-display tracking-tight text-text leading-tight">Follow Expert Learning Paths</h2>
                <p className="text-text3 text-base md:text-xl max-w-3xl font-medium opacity-90 leading-relaxed">Don't know where to start? Our curated roadmaps guide you step-by-step from beginner to mastery.</p>
              </div>
              <button onClick={() => onNavigate && onNavigate('Learning Paths')} className="text-accent font-black flex items-center gap-2 md:gap-3 group hover:gap-4 transition-all uppercase tracking-[0.3em] text-[10px] md:text-xs pb-1">
                Explore All Paths <ChevronRight className="w-5 h-5 md:w-6 md:h-6" />
              </button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8 md:gap-10">
              {[
                { title: 'Python for Data Science', desc: 'Master data analysis, visualization, and machine learning fundamentals.', progress: 100, time: '35 hours', icon: Code, color: 'accent' },
                { title: 'Machine Learning Basics', desc: 'Build intelligent systems with supervised and unsupervised learning.', progress: 100, time: '40 hours', icon: Brain, color: 'cyan' },
                { title: 'Full-Stack Web Dev', desc: 'Build modern web applications with React, Node.js, and beyond.', progress: 100, time: '55 hours', icon: Globe, color: 'orange' },
              ].map((course, i) => (
                <div key={i} className="bg-card border border-border rounded-[32px] md:rounded-[48px] p-8 md:p-12 hover:border-accent/20 transition-all group relative overflow-hidden hover:-translate-y-3 duration-500 shadow-xl">
                  <div className={`w-14 h-14 md:w-20 md:h-20 rounded-xl md:rounded-2xl bg-${course.color}/10 flex items-center justify-center text-${course.color} mb-8 md:mb-12 group-hover:scale-110 transition-transform duration-500 shadow-inner`}>
                    <course.icon className="w-7 h-7 md:w-10 md:h-10" />
                  </div>
                  <div className="absolute top-8 right-8 md:top-12 md:right-12 flex items-center gap-2 md:gap-2.5 px-3 md:px-4 py-1 md:py-1.5 rounded-full bg-green/10 text-green border border-green/20">
                     <span className="text-[9px] md:text-[11px] font-black uppercase tracking-[0.3em]">Curated</span>
                  </div>
                  <div className="space-y-3 md:space-y-4 mb-8 md:mb-12">
                    <h3 className="text-2xl md:text-3xl font-extrabold font-display tracking-tight leading-tight group-hover:text-accent transition-colors duration-500 text-text">{course.title}</h3>
                    <p className="text-text3 text-base md:text-lg leading-relaxed font-medium opacity-80">{course.desc}</p>
                  </div>
                  <div className="flex items-center justify-between mt-8 md:mt-12 pt-6 md:pt-8 border-t border-border">
                    <span className="text-[10px] md:text-xs font-black text-text3 flex items-center gap-2 md:gap-3 uppercase tracking-[0.3em]">
                      <Clock className="w-4 h-4 md:w-5 md:h-5" /> {course.time}
                    </span>
                    <button onClick={() => onNavigate && onNavigate('Learning Paths')} className={`bg-${course.color}/10 text-${course.color} font-black px-4 md:px-8 py-2.5 md:py-3.5 rounded-xl md:rounded-2xl hover:bg-${course.color} hover:text-white transition-all text-[9px] md:text-[11px] uppercase tracking-[0.3em]`}>
                      Preview
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* --- FOOTER --- */}
      <footer className="py-16 md:py-32 px-4 md:px-8 border-t border-border bg-bg2/60 relative overflow-hidden mt-12 md:mt-20">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-accent/50 to-transparent" />
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr] gap-12 md:gap-20 mb-16 md:mb-32 relative z-10">
          <div className="space-y-8 md:space-y-10">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-lg md:rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0">
                <i className="fa-solid fa-brain text-white text-sm md:text-base"></i>
              </div>
              <span className="font-display font-bold text-xl md:text-2xl tracking-tight text-text">{platform_name}</span>
            </div>
            <p className="text-text3 text-base md:text-lg leading-relaxed max-w-sm font-medium opacity-80">The definitive AI learning platform for the next generation. Learn smarter, faster, and together.</p>
            <div className="flex gap-4 md:gap-5">
              {[X, Camera, Disc, Globe].map((Icon, i) => (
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
        <div className="max-w-7xl mx-auto pt-8 md:pt-12 border-t border-border flex flex-col md:flex-row items-center justify-between gap-6 md:gap-10 text-[9px] md:text-[11px] font-black uppercase tracking-[0.5em] text-text3">
          <p className="text-center md:text-left">© 2026 Synapse Learning. All rights reserved.</p>
          <div className="flex gap-8 md:gap-12">
            <a href="#" className="hover:text-text transition-all">Privacy Policy</a>
            <a href="#" className="hover:text-text transition-all">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default HomePage;


