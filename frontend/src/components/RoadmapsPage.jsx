import React from 'react';
import { 
  Zap, 
  Search, 
  MessageSquare, 
  Code, 
  TrendingUp, 
  Trophy, 
  ChevronRight, 
  Play, 
  Clock, 
  Bell,
  Menu,
  X,
  Mail,
  Disc,
  Globe,
  Brain,
  BarChart3,
  Camera,
  CheckCircle2,
  Lock,
  Unlock,
  Star,
  Target,
  Flame,
  Medal,
  BookOpen,
  ArrowRight,
  Database,
  Cpu,
  Layers,
  Award,
  TerminalSquare,
  Smartphone,
  Server,
  Home,
  Layout,
  Library,
  Users
} from 'lucide-react';

const RoadmapsPage = () => {
  return (
    <div className="min-h-screen bg-bg text-text font-sans selection:bg-accent/30 selection:text-white antialiased">
      {/* --- NAVBAR --- */}
      <nav className="fixed top-0 left-0 right-0 z-[100] flex items-center justify-between px-8 h-16 bg-[#0a0a0f]/90 backdrop-blur-xl border-b border-white/5">
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-pink flex items-center justify-center shadow-glow">
            <Zap className="w-5 h-5 text-white fill-white" />
          </div>
          <span className="font-syne font-extrabold text-xl tracking-tighter text-white">Synapse</span>
        </div>
        <div className="hidden lg:flex items-center gap-10 h-full">
          {[
            { name: 'Home', icon: Home },
            { name: 'Dashboard', icon: Layout },
            { name: 'Roadmaps', icon: TrendingUp },
            { name: 'Library', icon: Library },
            { name: 'Community', icon: Users },
          ].map((item) => (
            <a 
              key={item.name} 
              href="#" 
              className={`text-sm font-bold transition-all uppercase tracking-widest h-full flex items-center gap-2 border-b-2 ${item.name === 'Roadmaps' ? 'text-accent border-accent' : 'text-text3 hover:text-white border-transparent'}`}
            >
              <item.icon className="w-4 h-4" />
              {item.name}
            </a>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <button className="text-text2 hover:text-white text-sm font-bold transition-all px-4 py-2 uppercase tracking-widest">
            Login
          </button>
          <button className="bg-white text-bg text-sm font-extrabold px-6 py-2.5 rounded-full shadow-glow2 hover:scale-105 transition-all tracking-wide">
            Get Started
          </button>
        </div>
      </nav>

      <main className="pt-24 pb-32 overflow-hidden relative">
        {/* Background glow for hero area */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] bg-[radial-gradient(ellipse_at_top,rgba(124,109,250,0.15)_0%,transparent_70%)] pointer-events-none" />

        {/* --- HERO SECTION --- */}
        <section className="text-center space-y-6 pt-12 pb-16 relative z-10 px-8">
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border border-white/10 bg-white/5 text-[11px] text-text2 font-bold uppercase tracking-[0.2em] backdrop-blur-md">
            <span className="w-2 h-2 rounded-full bg-orange animate-pulse" />
            Your Personalized Learning Journey
          </div>
          <h1 className="font-syne font-extrabold text-[clamp(2.5rem,5vw,4rem)] tracking-tight text-white flex items-center justify-center gap-3">
            Master Your Path <span className="w-4 h-12 bg-gradient-to-b from-cyan to-accent animate-pulse rounded-full inline-block" />
          </h1>
          <p className="text-text3 text-lg font-medium tracking-wide">
            Unlock your potential, one step at a time.
          </p>
        </section>

        {/* --- MAIN CONTENT GRID --- */}
        <section className="max-w-[1400px] mx-auto px-6 relative z-10">
          <div className="grid lg:grid-cols-[300px_1fr_340px] gap-8 items-start">
            
            {/* ================= LEFT COLUMN ================= */}
            <div className="space-y-6">
              
              {/* Profile Card */}
              <div className="bg-[#12121a] border border-white/5 rounded-3xl p-6 shadow-2xl relative overflow-hidden group">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-accent to-cyan" />
                <div className="flex items-center gap-4 mb-6">
                  <div className="relative">
                    <div className="w-14 h-14 rounded-full bg-gradient-to-br from-cyan to-accent p-0.5">
                      <img src="https://i.pravatar.cc/150?u=samir" alt="Samir" className="w-full h-full rounded-full object-cover border-2 border-[#12121a]" />
                    </div>
                    <div className="absolute -bottom-1 -right-1 w-4.5 h-4.5 bg-green rounded-full border-2 border-[#12121a] flex items-center justify-center">
                       <CheckCircle2 className="w-3 h-3 text-[#12121a]" />
                    </div>
                  </div>
                  <div>
                    <h3 className="font-syne font-extrabold text-lg text-white tracking-tight">SAMIR</h3>
                    <p className="text-text3 text-[11px] font-bold tracking-widest">@samir_dev</p>
                  </div>
                </div>

                <div className="bg-gradient-to-r from-accent to-cyan rounded-2xl p-4 mb-6 shadow-glow relative overflow-hidden">
                  <div className="absolute inset-0 bg-white/10 w-1/2 skew-x-12 translate-x-full group-hover:-translate-x-full transition-transform duration-1000" />
                  <div className="flex justify-between items-end mb-2 relative z-10">
                    <span className="text-white text-xs font-black uppercase tracking-[0.2em]">Level</span>
                    <span className="text-white text-3xl font-black font-syne leading-none">12</span>
                  </div>
                  <div className="w-full bg-black/20 h-1.5 rounded-full mt-3 overflow-hidden relative z-10">
                    <div className="h-full bg-white rounded-full w-[64%]" />
                  </div>
                  <p className="text-white/80 text-[9px] font-bold tracking-[0.1em] mt-2 relative z-10">3,200 / 5,000 XP to Level 13</p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-cyan/20 flex items-center justify-center text-cyan"><Star className="w-4 h-4 fill-current" /></div>
                      <span className="text-xs font-black text-text2 uppercase tracking-widest">Total XP</span>
                    </div>
                    <span className="text-cyan font-black text-lg">4,500</span>
                  </div>
                  <div className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-orange/20 flex items-center justify-center text-orange"><Flame className="w-4 h-4 fill-current" /></div>
                      <span className="text-xs font-black text-text2 uppercase tracking-widest">Current<br/>Streak</span>
                    </div>
                    <div className="text-right">
                       <span className="text-orange font-black text-lg leading-none block">21</span>
                       <span className="text-orange font-black text-[10px] uppercase tracking-widest leading-none block">Days</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mascot Card */}
              <div className="bg-[#12121a] border border-white/5 rounded-3xl p-6 shadow-2xl relative overflow-hidden flex flex-col items-center justify-center text-center">
                 {/* Decorative background for mascot */}
                 <div className="absolute inset-0 bg-gradient-to-t from-accent/10 to-transparent" />
                 
                 {/* Placeholder for Mascot Image - using a div to represent the space */}
                 <div className="w-32 h-40 bg-[url('https://i.ibb.co/3s6Z4R6/mascot.png')] bg-contain bg-bottom bg-no-repeat relative z-10 drop-shadow-[0_10px_20px_rgba(124,109,250,0.3)] mb-4">
                    {/* Fallback avatar if image doesn't load */}
                    <div className="absolute inset-0 flex items-center justify-center opacity-0">
                       <img src="https://i.pravatar.cc/150?img=11" className="w-24 h-24 rounded-full border-4 border-accent" alt="mascot fallback"/>
                    </div>
                 </div>

                 <div className="relative z-10 w-full">
                   <div className="flex items-center justify-center gap-2 mb-2">
                     <MessageSquare className="w-4 h-4 text-cyan fill-cyan" />
                     <span className="font-extrabold text-sm text-white tracking-widest uppercase">SAMIR says:</span>
                   </div>
                   <p className="text-text3 text-xs italic font-medium">"Let's unlock that next node!<br/>You're crushing it!!"</p>
                 </div>
              </div>

              {/* This Week Stats */}
              <div className="bg-[#12121a] border border-white/5 rounded-3xl p-6 shadow-2xl space-y-5">
                 <h4 className="font-syne font-extrabold text-sm uppercase tracking-widest text-white mb-2">This Week</h4>
                 <div className="space-y-4">
                   <div className="flex items-center justify-between border-b border-white/5 pb-3">
                     <span className="text-xs font-bold text-text3">Courses Completed</span>
                     <span className="text-green font-black text-sm">3</span>
                   </div>
                   <div className="flex items-center justify-between border-b border-white/5 pb-3">
                     <span className="text-xs font-bold text-text3">Study Time</span>
                     <span className="text-cyan font-black text-sm">12.5h</span>
                   </div>
                   <div className="flex items-center justify-between">
                     <span className="text-xs font-bold text-text3">Challenges Won</span>
                     <span className="text-orange font-black text-sm">8</span>
                   </div>
                 </div>
              </div>

            </div>

            {/* ================= CENTER COLUMN (THE PATH) ================= */}
            <div className="relative flex flex-col items-center pt-4 pb-20">
              
              {/* Connecting Line (Background) */}
              <div className="absolute top-0 bottom-0 left-1/2 -translate-x-1/2 w-1 bg-white/5 rounded-full z-0" />
              {/* Progress Line */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1 bg-gradient-to-b from-green via-cyan to-accent rounded-full z-0" style={{ height: '35%' }} />

              {/* --- Node 1: Completed --- */}
              <div className="relative z-10 w-full max-w-[500px] mb-12">
                <div className="bg-[#12121a] border border-green/30 rounded-3xl p-6 shadow-[0_0_30px_rgba(34,197,94,0.1)] relative">
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-green rounded-full flex items-center justify-center shadow-glow border-4 border-[#0a0a0f]">
                    <CheckCircle2 className="w-5 h-5 text-[#0a0a0f] fill-[#0a0a0f]" />
                  </div>
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-green/10 flex items-center justify-center text-green shrink-0 border border-green/20">
                      <TerminalSquare className="w-7 h-7" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-lg font-extrabold font-syne text-white tracking-tight mb-1">Python Fundamentals</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-green flex items-center gap-1.5">
                          <CheckCircle2 className="w-3 h-3" /> Completed
                        </p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-[9px] font-black uppercase tracking-[0.2em] text-text3">
                          <span>Progress</span><span className="text-green">100%</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-green rounded-full shadow-[0_0_10px_rgba(34,197,94,0.5)] w-full" />
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-text3 pt-2">
                         <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> 12 Lessons</span>
                         <span className="flex items-center gap-1.5"><Trophy className="w-3.5 h-3.5 text-green" /> +500 XP</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* --- Node 2: In Progress --- */}
              <div className="relative z-10 w-full max-w-[500px] mb-12">
                <div className="bg-[#12121a] border border-cyan/40 rounded-3xl p-6 shadow-[0_0_40px_rgba(6,182,212,0.15)] relative transform scale-[1.02]">
                  <div className="absolute -top-3 -right-3 w-10 h-10 bg-cyan rounded-full flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.5)] border-4 border-[#0a0a0f] animate-pulse">
                    <Play className="w-5 h-5 text-[#0a0a0f] fill-[#0a0a0f] ml-1" />
                  </div>
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-cyan/10 flex items-center justify-center text-cyan shrink-0 border border-cyan/20">
                      <Database className="w-7 h-7" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-lg font-extrabold font-syne text-white tracking-tight mb-1">Data Structures</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-cyan flex items-center gap-1.5">
                          <Zap className="w-3 h-3 fill-cyan" /> In Progress
                        </p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-[9px] font-black uppercase tracking-[0.2em] text-text3">
                          <span>Progress</span><span className="text-cyan">65%</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-cyan rounded-full shadow-[0_0_10px_rgba(6,182,212,0.5)] w-[65%]" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                         <span className="flex items-center gap-1.5 text-[10px] font-black uppercase tracking-[0.2em] text-text3"><BookOpen className="w-3.5 h-3.5" /> 8/15 Lessons</span>
                         <button className="bg-cyan/10 text-cyan border border-cyan/30 text-[10px] font-black uppercase tracking-[0.2em] px-4 py-1.5 rounded-lg hover:bg-cyan hover:text-[#0a0a0f] transition-all flex items-center gap-1.5">
                           Continue <ArrowRight className="w-3 h-3" />
                         </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* --- Node 3: Unlocked --- */}
              <div className="relative z-10 w-full max-w-[500px] mb-12">
                <div className="bg-[#12121a] border border-accent/20 rounded-3xl p-6 shadow-xl relative opacity-90 hover:opacity-100 transition-opacity">
                  <div className="absolute -top-3 -right-3 w-8 h-8 bg-accent rounded-full flex items-center justify-center shadow-glow border-4 border-[#0a0a0f]">
                    <Unlock className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-accent/10 flex items-center justify-center text-accent shrink-0 border border-accent/20">
                      <Cpu className="w-7 h-7" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-lg font-extrabold font-syne text-white tracking-tight mb-1">Algorithms</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-accent flex items-center gap-1.5">
                          <Unlock className="w-3 h-3" /> Unlocked
                        </p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex justify-between text-[9px] font-black uppercase tracking-[0.2em] text-text3">
                          <span>Ready to start</span><span className="text-accent">0%</span>
                        </div>
                        <div className="h-2 bg-white/5 rounded-full overflow-hidden">
                          <div className="h-full bg-accent rounded-full w-[0%]" />
                        </div>
                      </div>
                      <div className="flex items-center justify-between pt-2">
                         <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-text3">
                           <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> 20 Lessons</span>
                           <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5 text-accent" /> +800 XP</span>
                         </div>
                         <button className="bg-accent/20 text-accent border border-accent/30 text-[10px] font-black uppercase tracking-[0.2em] px-5 py-2 rounded-xl hover:bg-accent hover:text-white transition-all shadow-glow">
                           Start
                         </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lock Separator */}
              <div className="relative z-10 w-8 h-8 bg-[#12121a] border border-white/10 rounded-full flex items-center justify-center text-white/20 mb-12">
                 <Lock className="w-3.5 h-3.5" />
              </div>

              {/* --- Node 4: Locked --- */}
              <div className="relative z-10 w-full max-w-[500px] mb-12">
                <div className="bg-[#12121a]/50 border border-white/5 rounded-3xl p-6 relative opacity-50 grayscale-[50%]">
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-text3 shrink-0">
                      <Brain className="w-7 h-7" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-lg font-extrabold font-syne text-text3 tracking-tight mb-1">Machine Learning</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 flex items-center gap-1.5">
                          <Lock className="w-3 h-3" /> Locked
                        </p>
                      </div>
                      <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20 pt-2 border-t border-white/5 mt-4 flex items-center justify-between">
                         <span>Complete previous nodes</span>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/20 pt-1">
                         <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> 25 Lessons</span>
                         <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5" /> +1200 XP</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lock Separator */}
              <div className="relative z-10 w-8 h-8 bg-[#12121a] border border-white/10 rounded-full flex items-center justify-center text-white/20 mb-12">
                 <Lock className="w-3.5 h-3.5" />
              </div>

              {/* --- Node 5: Locked --- */}
              <div className="relative z-10 w-full max-w-[500px] mb-12">
                <div className="bg-[#12121a]/50 border border-white/5 rounded-3xl p-6 relative opacity-30 grayscale-[80%]">
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-text3 shrink-0">
                      <Layers className="w-7 h-7" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-lg font-extrabold font-syne text-text3 tracking-tight mb-1">Deep Learning</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 flex items-center gap-1.5">
                          <Lock className="w-3 h-3" /> Locked
                        </p>
                      </div>
                      <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20 pt-2 border-t border-white/5 mt-4 flex items-center justify-between">
                         <span>Complete previous nodes</span>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/20 pt-1">
                         <span className="flex items-center gap-1.5"><BookOpen className="w-3.5 h-3.5" /> 30 Lessons</span>
                         <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5" /> +1500 XP</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

               {/* Lock Separator */}
               <div className="relative z-10 w-8 h-8 bg-[#12121a] border border-white/10 rounded-full flex items-center justify-center text-white/20 mb-12">
                 <Lock className="w-3.5 h-3.5" />
              </div>

               {/* --- Node 6: Locked Final --- */}
               <div className="relative z-10 w-full max-w-[500px]">
                <div className="bg-[#12121a]/30 border border-white/5 rounded-3xl p-6 relative opacity-20 grayscale-[100%]">
                  <div className="flex items-start gap-5">
                    <div className="w-14 h-14 rounded-2xl bg-white/5 flex items-center justify-center text-text3 shrink-0">
                      <Trophy className="w-7 h-7" />
                    </div>
                    <div className="flex-1 space-y-4">
                      <div>
                        <h3 className="text-lg font-extrabold font-syne text-text3 tracking-tight mb-1">AI Master Certification</h3>
                        <p className="text-[10px] font-black uppercase tracking-[0.2em] text-white/20 flex items-center gap-1.5">
                          <Lock className="w-3 h-3" /> Locked
                        </p>
                      </div>
                      <div className="text-[9px] font-black uppercase tracking-[0.2em] text-white/20 pt-2 border-t border-white/5 mt-4 flex items-center justify-between">
                         <span>Complete all previous nodes</span>
                      </div>
                      <div className="flex items-center gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-white/20 pt-1">
                         <span className="flex items-center gap-1.5"><Award className="w-3.5 h-3.5" /> Final Exam</span>
                         <span className="flex items-center gap-1.5"><Star className="w-3.5 h-3.5" /> +3000 XP</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

            </div>

            {/* ================= RIGHT COLUMN ================= */}
            <div className="space-y-6">
               
              {/* Recommended Next */}
              <div className="bg-gradient-to-b from-[#1a1a2e] to-[#12121a] border border-cyan/20 rounded-3xl p-6 shadow-[0_0_30px_rgba(6,182,212,0.1)] relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan/10 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center gap-2 mb-6 text-cyan relative z-10">
                   <Target className="w-5 h-5" />
                   <h4 className="font-syne font-extrabold text-sm uppercase tracking-widest text-white">Recommended Next</h4>
                </div>
                
                <div className="bg-black/30 border border-white/5 rounded-2xl p-4 mb-4 relative z-10 flex items-center gap-4">
                   <div className="w-10 h-10 rounded-xl bg-cyan/20 flex items-center justify-center text-cyan shrink-0">
                      <Database className="w-5 h-5" />
                   </div>
                   <div>
                      <p className="text-xs font-bold text-white mb-1">Continue Data Structures</p>
                      <p className="text-[9px] font-black uppercase tracking-[0.1em] text-cyan">65% complete</p>
                   </div>
                </div>

                <button className="w-full bg-gradient-to-r from-cyan to-blue-500 text-white font-extrabold py-3.5 rounded-xl text-xs uppercase tracking-[0.2em] shadow-glow hover:scale-[1.02] transition-transform relative z-10">
                   Resume Learning
                </button>
                <p className="text-center text-text3 text-[9px] font-bold italic mt-4 opacity-70">You're on track to complete this by tomorrow!</p>
              </div>

              {/* Recent Achievements */}
              <div className="bg-[#12121a] border border-white/5 rounded-3xl p-6 shadow-2xl space-y-6">
                <div className="flex items-center gap-2 text-orange">
                   <Medal className="w-5 h-5" />
                   <h4 className="font-syne font-extrabold text-sm uppercase tracking-widest text-white">Recent Achievements</h4>
                </div>
                
                <div className="space-y-4">
                  {[
                    { icon: Flame, title: '3 Week Streak!', desc: 'Keep the momentum going', color: 'orange' },
                    { icon: Code, title: 'Python Master', desc: '100% completion', color: 'accent' },
                    { icon: Trophy, title: 'First Course Done!', desc: '2 days ago', color: 'green' },
                  ].map((ach, i) => (
                    <div key={i} className="flex items-center gap-4 bg-white/5 p-3 rounded-2xl border border-white/5">
                       <div className={`w-10 h-10 rounded-xl bg-${ach.color}/10 flex items-center justify-center text-${ach.color} shrink-0`}>
                          <ach.icon className="w-5 h-5" />
                       </div>
                       <div>
                          <p className={`text-xs font-bold text-white mb-0.5`}>{ach.title}</p>
                          <p className="text-[9px] font-medium text-text3 tracking-wide">{ach.desc}</p>
                       </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Weekly Challenge */}
              <div className="bg-[#1a1226] border border-accent/30 rounded-3xl p-6 shadow-[0_0_30px_rgba(124,109,250,0.1)] relative overflow-hidden">
                <div className="absolute -bottom-10 -right-10 w-40 h-40 bg-accent/20 rounded-full blur-3xl pointer-events-none" />
                <div className="flex items-center gap-2 mb-4 text-accent relative z-10">
                   <Code className="w-5 h-5" />
                   <h4 className="font-syne font-extrabold text-sm uppercase tracking-widest text-white">Weekly Challenge</h4>
                </div>
                <p className="text-text2 text-xs font-medium leading-relaxed mb-5 relative z-10">
                   Solve 5 algorithm problems this week to earn a bonus 200 XP!
                </p>
                <div className="space-y-2 mb-6 relative z-10">
                   <div className="flex justify-between text-[10px] font-black uppercase tracking-[0.2em] text-text3">
                      <span>Progress</span><span className="text-accent">3/5</span>
                   </div>
                   <div className="h-2 bg-black/40 rounded-full overflow-hidden">
                      <div className="h-full bg-accent rounded-full shadow-glow w-[60%]" />
                   </div>
                </div>
                <button className="w-full bg-accent/20 border border-accent/40 text-accent font-extrabold py-3.5 rounded-xl text-xs uppercase tracking-[0.2em] hover:bg-accent hover:text-white transition-all relative z-10">
                   View Challenges
                </button>
              </div>

              {/* Other Paths */}
              <div className="bg-[#12121a] border border-white/5 rounded-3xl p-6 shadow-2xl space-y-6">
                 <h4 className="font-syne font-extrabold text-sm uppercase tracking-widest text-white">Other Paths</h4>
                 <div className="space-y-3">
                   {[
                     { icon: Camera, title: 'UI/UX Design', count: '15 courses', color: 'pink' },
                     { icon: Smartphone, title: 'Mobile Development', count: '18 courses', color: 'green' },
                     { icon: Server, title: 'Backend Engineering', count: '22 courses', color: 'blue-400' },
                   ].map((path, i) => (
                     <div key={i} className="flex items-center gap-4 p-3 rounded-2xl hover:bg-white/5 transition-colors cursor-pointer group border border-transparent hover:border-white/5">
                        <div className={`w-8 h-8 rounded-lg bg-${path.color}/10 flex items-center justify-center text-${path.color} shrink-0 group-hover:scale-110 transition-transform`}>
                           <path.icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1">
                           <p className="text-xs font-bold text-white mb-0.5 group-hover:text-accent transition-colors">{path.title}</p>
                           <p className="text-[9px] font-bold text-text3 tracking-widest">{path.count}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-text3 group-hover:text-white transition-colors" />
                     </div>
                   ))}
                 </div>
              </div>

            </div>
          </div>
        </section>
      </main>

      {/* --- FOOTER --- */}
      <footer className="py-20 px-8 border-t border-white/10 bg-[#0a0a0f] relative overflow-hidden mt-10">
        <div className="max-w-[1400px] mx-auto grid md:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1.5fr] gap-16 mb-20 relative z-10">
          <div className="space-y-8">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-accent to-pink flex items-center justify-center shadow-glow text-white"><Zap className="w-5 h-5 text-white fill-white" /></div>
              <span className="font-syne font-black text-xl tracking-tighter text-white">Synapse</span>
            </div>
            <p className="text-text3 text-sm leading-relaxed max-w-xs font-medium opacity-80">The definitive AI learning platform for the next generation. Learn smarter, faster, and together.</p>
            <div className="flex gap-4">
              {[X, Camera, Disc, Globe].map((Icon, i) => (
                <a key={i} href="#" className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center text-text3 hover:text-white hover:border-white/20 hover:scale-110 transition-all bg-white/5 shadow-lg"><Icon className="w-4 h-4" /></a>
              ))}
            </div>
          </div>
          <div><h4 className="font-syne font-black text-[10px] uppercase tracking-[0.4em] text-white mb-8">Product</h4><ul className="space-y-5 text-xs font-bold text-text3 uppercase tracking-[0.2em]">{['Features', 'Pricing', 'Roadmaps', 'Mobile App'].map((link) => (<li key={link}><a href="#" className="hover:text-accent transition-all">{link}</a></li>))}</ul></div>
          <div><h4 className="font-syne font-black text-[10px] uppercase tracking-[0.4em] text-white mb-8">Resources</h4><ul className="space-y-5 text-xs font-bold text-text3 uppercase tracking-[0.2em]">{['Community', 'Help Center', 'Blog', 'API Docs'].map((link) => (<li key={link}><a href="#" className="hover:text-accent transition-all">{link}</a></li>))}</ul></div>
          <div className="space-y-8">
            <h4 className="font-syne font-black text-[10px] uppercase tracking-[0.4em] text-white mb-8">Stay Updated</h4>
            <p className="text-text3 text-sm font-medium opacity-90">Get learning tips and platform updates.</p>
            <div className="flex gap-2">
              <input type="email" placeholder="Enter your email" className="flex-1 bg-[#12121a] border border-white/10 rounded-xl px-4 py-3 text-xs focus:border-accent/50 transition-all outline-none font-bold tracking-wide text-white shadow-inner" />
              <button className="bg-accent text-white font-black px-6 py-3 rounded-xl hover:opacity-90 transition-all text-[10px] uppercase tracking-[0.3em] shadow-glow active:scale-95">Subscribe</button>
            </div>
          </div>
        </div>
        <div className="max-w-[1400px] mx-auto pt-8 border-t border-white/10 flex flex-col md:flex-row items-center justify-between gap-6 text-[10px] font-black uppercase tracking-[0.3em] text-text3"><p>© 2026 Synapse Learning. All rights reserved.</p><div className="flex gap-8"><a href="#" className="hover:text-white transition-all">Privacy Policy</a><a href="#" className="hover:text-white transition-all">Terms of Service</a></div></div>
      </footer>
    </div>
  );
};

export default RoadmapsPage;
