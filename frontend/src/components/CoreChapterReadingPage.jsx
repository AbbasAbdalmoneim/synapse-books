import React, { useState } from 'react';
import { 
  Zap, 
  ArrowLeft, 
  Bookmark, 
  MoreVertical, 
  Sparkles, 
  Highlighter, 
  StickyNote, 
  Lightbulb, 
  Volume2, 
  Play, 
  Pause, 
  X, 
  Bot, 
  Code2, 
  ThumbsUp, 
  Copy, 
  Mic, 
  Image as ImageIcon, 
  Send 
} from 'lucide-react';

const CoreChapterReadingPage = () => {
  const [showTutor, setShowTutor] = useState(true);
  const [activeTab, setActiveTab] = useState('AI Tutor');

  return (
    <div className="flex h-screen overflow-hidden bg-bg font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300">
      
      {/* Left Section: Reading Canvas (65%) */}
      <div className="w-full lg:w-[65%] flex flex-col bg-bg2 overflow-y-auto border-r border-border transition-colors duration-300">
        
        {/* Top Navigation Bar */}
        <div className="sticky top-0 z-40 bg-bg2/80 backdrop-blur-md border-b border-border px-6 lg:px-12 py-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <button className="flex items-center gap-2 text-text2 hover:text-cyan-500 transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium text-sm">Back to Path</span>
            </button>
            <div className="flex items-center gap-4">
              <button className="w-10 h-10 rounded-xl bg-bg flex items-center justify-center text-text2 hover:text-accent transition-all border border-border hover:border-accent/30">
                <Bookmark className="w-5 h-5" />
              </button>
              <button className="w-10 h-10 rounded-xl bg-bg flex items-center justify-center text-text2 hover:text-orange-500 transition-all border border-border hover:border-orange-500/30">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="font-syne text-2xl font-bold text-text">CSS Mastery</h1>
              <p className="text-text2 text-sm mt-1">Modern Web Styling Techniques</p>
            </div>
            <div className="flex items-center gap-4 min-w-[280px]">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-text2 uppercase tracking-wider">Progress</span>
                  <span className="text-sm font-bold text-accent">60%</span>
                </div>
                <div className="w-full bg-bg3 rounded-full h-2 overflow-hidden">
                  <div className="bg-gradient-to-r from-cyan-500 to-accent h-2 rounded-full shadow-sm" style={{ width: '60%' }}></div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reading Content Area */}
        <div className="flex-1 px-6 lg:px-16 py-12 max-w-4xl mx-auto">
          {/* Chapter Header */}
          <div className="mb-12">
            <div className="flex items-center gap-3 mb-4">
              <span className="px-4 py-1.5 bg-accent-soft text-accent rounded-full text-xs font-bold border border-accent/20">Chapter 2</span>
              <span className="text-text3 text-sm">15 min read</span>
            </div>
            <h2 className="font-syne text-4xl lg:text-5xl font-bold text-text mb-4">Flexbox Fundamentals</h2>
            <p className="text-text2 text-lg leading-relaxed">Master the art of flexible layouts and responsive design patterns using CSS Flexbox.</p>
          </div>

          {/* Reading Text */}
          <div className="prose prose-lg max-w-none text-text leading-[1.9]">
            <p className="mb-6 text-lg">
              Flexbox, or the Flexible Box Layout, is a powerful CSS layout module designed to provide a more efficient way to arrange, align, and distribute space among items in a container. Unlike traditional layout methods that relied heavily on floats and positioning, Flexbox offers a cleaner and more intuitive approach to creating responsive designs.
            </p>
            <p className="mb-6 text-lg">
              The fundamental concept behind Flexbox is the relationship between a flex container and its flex items. When you apply <code className="px-2 py-1 bg-bg3 text-cyan-500 rounded text-base font-mono">display: flex</code> to an element, it becomes a flex container, and its direct children automatically become flex items.
            </p>

            {/* Highlighted Text with Tooltip */}
            <div className="relative mb-6 group/highlight">
              <p className="text-lg">
                <span className="bg-accent/10 border-b-2 border-accent/30 rounded-sm px-1">
                  The main axis is determined by the flex-direction property, which can be set to row, row-reverse, column, or column-reverse.
                </span> 
                Understanding this axis system is crucial because many Flexbox properties work relative to these axes. The cross axis is always perpendicular to the main axis.
              </p>
              
              {/* Floating Tooltip */}
              <div className="absolute -top-16 left-0 bg-bg2 backdrop-blur-xl rounded-2xl px-5 py-3 border border-border shadow-xl flex items-center gap-3 z-30 opacity-0 group-hover/highlight:opacity-100 transition-opacity">
                <button className="flex items-center gap-2 px-3 py-1.5 bg-accent-soft hover:bg-accent-light rounded-xl text-accent text-xs font-bold transition-all border border-accent/10">
                  <Sparkles className="w-3.5 h-3.5" />
                  Ask AI
                </button>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-cyan-500/10 hover:bg-cyan-500/20 rounded-xl text-cyan-500 text-xs font-bold transition-all border border-cyan-500/10">
                  <Highlighter className="w-3.5 h-3.5" />
                  Highlight
                </button>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-orange-500/10 hover:bg-orange-500/20 rounded-xl text-orange-500 text-xs font-bold transition-all border border-orange-500/10">
                  <StickyNote className="w-3.5 h-3.5" />
                  Note
                </button>
              </div>
            </div>

            <h3 className="font-syne text-2xl font-bold text-text mt-12 mb-6">Key Properties of Flex Containers</h3>
            <p className="mb-6 text-lg">
              There are several essential properties that control how flex containers behave. The <code className="px-2 py-1 bg-bg3 text-accent rounded text-base font-mono">justify-content</code> property aligns items along the main axis, while <code className="px-2 py-1 bg-bg3 text-cyan-500 rounded text-base font-mono">align-items</code> handles alignment along the cross axis.
            </p>

            <div className="bg-bg rounded-2xl p-8 border border-border my-8 transition-colors duration-300">
              <h4 className="font-syne text-lg font-bold text-text mb-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-orange-500" />
                Pro Tip
              </h4>
              <p className="text-text2 leading-relaxed italic">
                When working with Flexbox, always start by identifying your main axis. This mental model will help you choose the right properties and understand how items will flow within your container.
              </p>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-16 pt-8 border-t border-border">
            <button className="px-6 py-3 bg-bg2 hover:bg-bg rounded-xl text-text2 font-semibold transition-all border border-border flex items-center gap-2 group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Previous Chapter
            </button>
            <button className="px-8 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 text-white rounded-xl font-bold hover:shadow-lg transition-all flex items-center gap-2 group">
              Next Chapter
              <ArrowLeft className="w-4 h-4 rotate-180 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>

      {/* Right Section: Interactive Panel (35%) */}
      <div className={`hidden lg:flex lg:w-[35%] flex-col bg-bg2 border-l border-border shadow-2xl overflow-hidden transition-all duration-500 ${showTutor ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Audio Player */}
        <div className="p-6 border-b border-border bg-accent-soft/30 transition-colors duration-300">
          <div className="bg-bg2/80 backdrop-blur rounded-2xl p-5 border border-accent/10 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-accent-soft flex items-center justify-center text-accent">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-text">Text-to-Speech</p>
                  <p className="text-xs text-text3">Listen while you learn</p>
                </div>
              </div>
              <button onClick={() => setShowTutor(false)} className="w-8 h-8 rounded-lg hover:bg-bg3 flex items-center justify-center text-text3 transition-all">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-4">
              <button className="w-12 h-12 rounded-full bg-gradient-to-r from-accent to-cyan-500 flex items-center justify-center text-white hover:shadow-lg transition-all transform hover:scale-105 active:scale-95">
                <Play className="w-5 h-5 fill-current" />
              </button>
              <button className="w-10 h-10 rounded-xl bg-bg flex items-center justify-center text-text2 hover:bg-bg2 transition-all border border-border">
                <Pause className="w-5 h-5" />
              </button>
              <div className="flex-1 h-1.5 bg-bg3 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-accent to-cyan-500 h-full" style={{ width: '35%' }}></div>
              </div>
              <span className="text-xs font-bold text-text3">1.0x</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-6 border-b border-border transition-colors duration-300">
          <div className="flex gap-2 p-1 bg-bg rounded-2xl border border-border">
            {[
              { id: 'AI Tutor', icon: Sparkles },
              { id: 'Notes', icon: StickyNote },
              { id: 'Code', icon: Code2 }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-bg2 text-accent shadow-sm border border-accent/10' : 'text-text3 hover:text-text'}`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.id}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Content */}
        <div className="flex-1 flex flex-col overflow-hidden transition-colors duration-300">
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-3xl mx-auto mb-4 bg-accent-soft flex items-center justify-center shadow-lg border border-accent/10">
                <Bot className="w-8 h-8 text-accent" />
              </div>
              <h3 className="font-syne text-lg font-bold text-text mb-1">AI Tutor Ready</h3>
              <p className="text-text3 text-sm max-w-[240px] mx-auto leading-relaxed">Ask me anything about this chapter or highlight text for explanations.</p>
            </div>

            {/* AI Response Example */}
            <div className="flex gap-3 max-w-[90%]">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-accent to-cyan-500 flex items-center justify-center shrink-0 shadow-sm">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="space-y-3">
                <div className="bg-bg border border-border rounded-2xl rounded-tl-none p-5 shadow-sm">
                  <p className="text-text text-sm leading-relaxed">
                    Great choice! The <strong>main axis</strong> in Flexbox is the primary direction of your content flow. 
                    <br/><br/>
                    When <code className="text-accent font-bold">flex-direction: row</code>, items flow horizontally. For <code className="text-cyan-500 font-bold">column</code>, they flow vertically.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-bold text-text3 uppercase tracking-tighter">AI Tutor · 2s ago</span>
                  <div className="flex gap-2">
                    <button className="p-1.5 hover:bg-bg rounded-lg text-text3 hover:text-accent transition-all"><ThumbsUp className="w-3.5 h-3.5" /></button>
                    <button className="p-1.5 hover:bg-bg rounded-lg text-text3 hover:text-cyan-500 transition-all"><Copy className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Input */}
          <div className="p-6 border-t border-border bg-bg2 transition-colors duration-300">
            <div className="flex gap-3 mb-4">
              <div className="flex-1 relative">
                <textarea 
                  placeholder="Ask a question..." 
                  rows="1" 
                  className="w-full bg-bg border border-border rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-accent/30 focus:ring-4 focus:ring-accent/5 transition-all resize-none max-h-32 text-text"
                />
                <div className="absolute right-4 bottom-4 flex gap-2">
                  <button className="text-text3 hover:text-cyan-500 transition-colors"><Mic className="w-4 h-4" /></button>
                  <button className="text-text3 hover:text-accent transition-colors"><ImageIcon className="w-4 h-4" /></button>
                </div>
              </div>
              <button className="w-14 h-14 rounded-2xl bg-gradient-to-br from-accent to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-accent/20 hover:shadow-accent/40 transition-all transform hover:-translate-y-0.5">
                <Send className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center justify-center gap-1.5 opacity-50">
              <Sparkles className="w-3 h-3 text-accent" />
              <span className="text-[10px] font-bold text-text3 uppercase tracking-[0.2em]">Powered by Synapse AI</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Floating Action Button */}
      <button 
        onClick={() => setShowTutor(true)}
        className="lg:hidden fixed bottom-6 right-6 w-14 h-14 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 shadow-2xl flex items-center justify-center text-white z-50 animate-bounce"
      >
        <Sparkles className="w-6 h-6" />
      </button>
    </div>
  );
};

export default CoreChapterReadingPage;


