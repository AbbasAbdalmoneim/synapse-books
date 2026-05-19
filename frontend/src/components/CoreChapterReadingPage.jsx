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
    <div className="flex h-screen overflow-hidden bg-slate-50 font-inter antialiased selection:bg-purple-100 selection:text-purple-900">
      
      {/* Left Section: Reading Canvas (65%) */}
      <div className="w-full lg:w-[65%] flex flex-col bg-white overflow-y-auto border-r border-gray-200">
        
        {/* Top Navigation Bar */}
        <div className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-gray-200 px-6 lg:px-12 py-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <button className="flex items-center gap-2 text-gray-600 hover:text-cyan-600 transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="font-medium text-sm">Back to Path</span>
            </button>
            <div className="flex items-center gap-4">
              <button className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-gray-600 hover:text-purple-600 transition-all border border-gray-200 hover:border-purple-300">
                <Bookmark className="w-5 h-5" />
              </button>
              <button className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-gray-600 hover:text-orange-600 transition-all border border-gray-200 hover:border-orange-300">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h1 className="font-syne text-2xl font-bold text-gray-900">CSS Mastery</h1>
              <p className="text-gray-600 text-sm mt-1">Modern Web Styling Techniques</p>
            </div>
            <div className="flex items-center gap-4 min-w-[280px]">
              <div className="flex-1">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-gray-600 uppercase tracking-wider">Progress</span>
                  <span className="text-sm font-bold text-purple-700">60%</span>
                </div>
                <div className="w-full bg-slate-100 rounded-full h-2">
                  <div className="bg-gradient-to-r from-purple-600 to-cyan-500 h-2 rounded-full shadow-sm" style={{ width: '60%' }}></div>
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
              <span className="px-4 py-1.5 bg-purple-100 text-purple-700 rounded-full text-xs font-bold border border-purple-200">Chapter 2</span>
              <span className="text-gray-500 text-sm">15 min read</span>
            </div>
            <h2 className="font-syne text-4xl lg:text-5xl font-bold text-gray-900 mb-4">Flexbox Fundamentals</h2>
            <p className="text-gray-600 text-lg leading-relaxed">Master the art of flexible layouts and responsive design patterns using CSS Flexbox.</p>
          </div>

          {/* Reading Text */}
          <div className="prose prose-lg max-w-none text-slate-800 leading-[1.9]">
            <p className="mb-6 text-lg">
              Flexbox, or the Flexible Box Layout, is a powerful CSS layout module designed to provide a more efficient way to arrange, align, and distribute space among items in a container. Unlike traditional layout methods that relied heavily on floats and positioning, Flexbox offers a cleaner and more intuitive approach to creating responsive designs.
            </p>
            <p className="mb-6 text-lg">
              The fundamental concept behind Flexbox is the relationship between a flex container and its flex items. When you apply <code className="px-2 py-1 bg-slate-100 text-cyan-700 rounded text-base font-mono">display: flex</code> to an element, it becomes a flex container, and its direct children automatically become flex items.
            </p>

            {/* Highlighted Text with Tooltip */}
            <div className="relative mb-6 group/highlight">
              <p className="text-lg">
                <span className="bg-gradient-to-r from-purple-500/10 to-cyan-500/10 border-b-2 border-purple-500/30 rounded-sm px-1">
                  The main axis is determined by the flex-direction property, which can be set to row, row-reverse, column, or column-reverse.
                </span> 
                Understanding this axis system is crucial because many Flexbox properties work relative to these axes. The cross axis is always perpendicular to the main axis.
              </p>
              
              {/* Floating Tooltip */}
              <div className="absolute -top-16 left-0 bg-white/95 backdrop-blur-xl rounded-2xl px-5 py-3 border border-purple-200 shadow-xl flex items-center gap-3 z-30 opacity-0 group-hover/highlight:opacity-100 transition-opacity">
                <button className="flex items-center gap-2 px-3 py-1.5 bg-purple-50 hover:bg-purple-100 rounded-xl text-purple-700 text-xs font-bold transition-all border border-purple-100">
                  <Sparkles className="w-3.5 h-3.5" />
                  Ask AI
                </button>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-cyan-50 hover:bg-cyan-100 rounded-xl text-cyan-700 text-xs font-bold transition-all border border-cyan-100">
                  <Highlighter className="w-3.5 h-3.5" />
                  Highlight
                </button>
                <button className="flex items-center gap-2 px-3 py-1.5 bg-orange-50 hover:bg-orange-100 rounded-xl text-orange-700 text-xs font-bold transition-all border border-orange-100">
                  <StickyNote className="w-3.5 h-3.5" />
                  Note
                </button>
              </div>
            </div>

            <h3 className="font-syne text-2xl font-bold text-gray-900 mt-12 mb-6">Key Properties of Flex Containers</h3>
            <p className="mb-6 text-lg">
              There are several essential properties that control how flex containers behave. The <code className="px-2 py-1 bg-slate-100 text-purple-700 rounded text-base font-mono">justify-content</code> property aligns items along the main axis, while <code className="px-2 py-1 bg-slate-100 text-cyan-700 rounded text-base font-mono">align-items</code> handles alignment along the cross axis.
            </p>

            <div className="bg-gradient-to-br from-slate-50 to-blue-50 rounded-2xl p-8 border border-slate-200 my-8">
              <h4 className="font-syne text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-orange-500" />
                Pro Tip
              </h4>
              <p className="text-gray-700 leading-relaxed italic">
                When working with Flexbox, always start by identifying your main axis. This mental model will help you choose the right properties and understand how items will flow within your container.
              </p>
            </div>
          </div>

          {/* Navigation Buttons */}
          <div className="flex items-center justify-between mt-16 pt-8 border-t border-gray-200">
            <button className="px-6 py-3 bg-white hover:bg-slate-50 rounded-xl text-gray-700 font-semibold transition-all border border-gray-200 flex items-center gap-2 group">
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
      <div className={`hidden lg:flex lg:w-[35%] flex-col bg-white border-l border-gray-200 shadow-2xl overflow-hidden transition-all duration-500 ${showTutor ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Audio Player */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-br from-purple-50/50 to-transparent">
          <div className="bg-white/80 backdrop-blur rounded-2xl p-5 border border-purple-100 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center text-purple-600">
                  <Volume2 className="w-5 h-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-gray-900">Text-to-Speech</p>
                  <p className="text-xs text-gray-500">Listen while you learn</p>
                </div>
              </div>
              <button onClick={() => setShowTutor(false)} className="w-8 h-8 rounded-lg hover:bg-slate-100 flex items-center justify-center text-gray-400 transition-all">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center gap-4">
              <button className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-600 to-cyan-500 flex items-center justify-center text-white hover:shadow-lg transition-all transform hover:scale-105 active:scale-95">
                <Play className="w-5 h-5 fill-current" />
              </button>
              <button className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-gray-600 hover:bg-white transition-all border border-gray-200">
                <Pause className="w-5 h-5" />
              </button>
              <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div className="bg-gradient-to-r from-purple-600 to-cyan-500 h-full" style={{ width: '35%' }}></div>
              </div>
              <span className="text-xs font-bold text-gray-500">1.0x</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 pt-6 border-b border-gray-200">
          <div className="flex gap-2 p-1 bg-slate-50 rounded-2xl border border-gray-100">
            {[
              { id: 'AI Tutor', icon: Sparkles },
              { id: 'Notes', icon: StickyNote },
              { id: 'Code', icon: Code2 }
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold transition-all ${activeTab === tab.id ? 'bg-white text-purple-700 shadow-sm border border-purple-100' : 'text-gray-500 hover:text-gray-900'}`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.id}
              </button>
            ))}
          </div>
        </div>

        {/* Chat Content */}
        <div className="flex-1 flex flex-col overflow-hidden">
          <div className="flex-1 overflow-y-auto p-6 space-y-6 scrollbar-thin">
            <div className="text-center py-8">
              <div className="w-16 h-16 rounded-3xl mx-auto mb-4 bg-gradient-to-br from-purple-100 to-cyan-50 flex items-center justify-center shadow-lg">
                <Bot className="w-8 h-8 text-purple-600" />
              </div>
              <h3 className="font-syne text-lg font-bold text-gray-900 mb-1">AI Tutor Ready</h3>
              <p className="text-gray-500 text-sm max-w-[240px] mx-auto leading-relaxed">Ask me anything about this chapter or highlight text for explanations.</p>
            </div>

            {/* AI Response Example */}
            <div className="flex gap-3 max-w-[90%]">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-600 to-cyan-500 flex items-center justify-center shrink-0 shadow-sm">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
              <div className="space-y-3">
                <div className="bg-slate-50 border border-slate-100 rounded-2xl rounded-tl-none p-5 shadow-sm">
                  <p className="text-gray-800 text-sm leading-relaxed">
                    Great choice! The <strong>main axis</strong> in Flexbox is the primary direction of your content flow. 
                    <br/><br/>
                    When <code className="text-purple-700 font-bold">flex-direction: row</code>, items flow horizontally. For <code className="text-cyan-700 font-bold">column</code>, they flow vertically.
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">AI Tutor · 2s ago</span>
                  <div className="flex gap-2">
                    <button className="p-1.5 hover:bg-slate-50 rounded-lg text-gray-400 hover:text-purple-600 transition-all"><ThumbsUp className="w-3.5 h-3.5" /></button>
                    <button className="p-1.5 hover:bg-slate-50 rounded-lg text-gray-400 hover:text-cyan-600 transition-all"><Copy className="w-3.5 h-3.5" /></button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Chat Input */}
          <div className="p-6 border-t border-gray-200 bg-white">
            <div className="flex gap-3 mb-4">
              <div className="flex-1 relative">
                <textarea 
                  placeholder="Ask a question..." 
                  rows="1" 
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 text-sm focus:outline-none focus:border-purple-300 focus:ring-4 focus:ring-purple-500/5 transition-all resize-none max-h-32"
                />
                <div className="absolute right-4 bottom-4 flex gap-2">
                  <button className="text-gray-400 hover:text-cyan-600 transition-colors"><Mic className="w-4 h-4" /></button>
                  <button className="text-gray-400 hover:text-purple-600 transition-colors"><ImageIcon className="w-4 h-4" /></button>
                </div>
              </div>
              <button className="w-14 h-14 rounded-2xl bg-gradient-to-br from-purple-600 to-cyan-500 text-white flex items-center justify-center shadow-lg shadow-purple-500/20 hover:shadow-purple-500/40 transition-all transform hover:-translate-y-0.5">
                <Send className="w-5 h-5" />
              </button>
            </div>
            <div className="flex items-center justify-center gap-1.5 opacity-50">
              <Sparkles className="w-3 h-3 text-purple-600" />
              <span className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em]">Powered by Synapse AI</span>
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
