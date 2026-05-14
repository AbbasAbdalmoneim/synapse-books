import React, { useState } from 'react';
import { 
  Brain, 
  ChevronLeft, 
  ChevronRight, 
  Lightbulb, 
  CircleCheck, 
  Bot, 
  StickyNote, 
  Code2, 
  Expand, 
  RotateCcw, 
  Play, 
  Terminal, 
  Info,
  Zap
} from 'lucide-react';

const CodeEditorPage = () => {
  const [activeTab, setActiveTab] = useState('Code Editor');
  const [language, setLanguage] = useState('JavaScript');

  return (
    <div className="min-h-screen bg-slate-50 p-8 font-inter antialiased selection:bg-purple-100 selection:text-purple-900">
      <div className="max-w-[1440px] mx-auto">
        
        {/* Page Header */}
        <header className="mb-8">
          <div className="flex items-center gap-4 mb-2">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <div>
              <h1 className="font-syne font-bold text-3xl text-gray-900">Core Chapter Reading</h1>
              <p className="text-gray-600 text-sm">Chapter 5: Advanced JavaScript Patterns</p>
            </div>
          </div>
        </header>
        
        {/* Main Layout */}
        <div className="grid lg:grid-cols-12 gap-6">
            
          {/* Left Content Area (Reading Content) */}
          <div className="lg:col-span-7">
            <div className="bg-white/85 backdrop-blur-xl rounded-3xl p-8 border border-gray-200 shadow-sm">
              <h2 className="font-syne text-2xl font-bold text-gray-900 mb-6">Understanding Closures in JavaScript</h2>
              
              <div className="prose prose-lg max-w-none">
                <p className="text-gray-700 leading-relaxed mb-6">
                  A closure is a powerful feature in JavaScript that allows a function to access variables from an outer function's scope even after the outer function has returned. This concept is fundamental to understanding advanced JavaScript patterns.
                </p>
                
                <h3 className="font-syne text-xl font-bold text-gray-900 mb-4 mt-8">Key Concepts</h3>
                
                <ul className="space-y-3 mb-6">
                  <li className="flex items-start gap-3">
                    <CircleCheck className="w-5 h-5 text-cyan-500 mt-1 shrink-0" />
                    <span className="text-gray-700">Lexical scoping determines how variable names are resolved in nested functions</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CircleCheck className="w-5 h-5 text-cyan-500 mt-1 shrink-0" />
                    <span className="text-gray-700">Inner functions have access to outer function variables</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <CircleCheck className="w-5 h-5 text-cyan-500 mt-1 shrink-0" />
                    <span className="text-gray-700">Closures enable data privacy and encapsulation</span>
                  </li>
                </ul>
                
                <div className="bg-gradient-to-br from-purple-50 to-cyan-50 rounded-2xl p-6 border border-purple-200 mb-6">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-xl bg-purple-100 flex items-center justify-center shrink-0">
                      <Lightbulb className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-bold text-gray-900 mb-2">Pro Tip</h4>
                      <p className="text-gray-700 text-sm leading-relaxed">
                        Closures are commonly used in module patterns, event handlers, and callback functions. Understanding them is crucial for writing clean, maintainable JavaScript code.
                      </p>
                    </div>
                  </div>
                </div>
                
                <p className="text-gray-700 leading-relaxed mb-6">
                  Let's explore practical examples in the code editor to see closures in action. Try modifying the code and observe how the closure maintains access to the outer scope variables.
                </p>
              </div>
              
              {/* Navigation Buttons */}
              <div className="flex items-center justify-between mt-8 pt-6 border-t border-gray-200">
                <button className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-gray-50 rounded-xl border border-gray-200 text-gray-700 font-semibold transition-all">
                  <ChevronLeft className="w-5 h-5" />
                  Previous
                </button>
                <button className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-semibold hover:shadow-lg transition-all">
                  Next
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>
          
          {/* Right Panel (Tabbed Interface) */}
          <div className="lg:col-span-5">
            <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-gray-200 shadow-sm overflow-hidden flex flex-col h-full">
              
              {/* Tab Header */}
              <div className="flex items-center border-b border-gray-200 bg-white/50">
                {[
                  { name: 'AI Tutor', icon: Bot },
                  { name: 'Notes', icon: StickyNote },
                  { name: 'Code Editor', icon: Code2 }
                ].map((tab) => (
                  <button 
                    key={tab.name}
                    onClick={() => setActiveTab(tab.name)}
                    className={`flex-1 px-4 py-4 text-sm font-semibold flex items-center justify-center gap-2 transition-all ${activeTab === tab.name ? 'text-purple-700 bg-purple-50 border-b-2 border-purple-700 font-bold' : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'}`}
                  >
                    <tab.icon className="w-4 h-4" />
                    {tab.name}
                  </button>
                ))}
              </div>
              
              {/* Code Editor Content */}
              <div className="p-6 bg-slate-100 flex-1 flex flex-col">
                
                {/* Editor Toolbar */}
                <div className="flex items-center justify-between bg-slate-200 rounded-xl px-4 py-3 mb-4 border border-gray-300">
                  <div className="flex items-center gap-3">
                    <select 
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-white border border-gray-300 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500"
                    >
                      <option>JavaScript</option>
                      <option>Python</option>
                      <option>Java</option>
                      <option>C++</option>
                    </select>
                  </div>
                  <div className="flex items-center gap-2">
                    <button className="w-8 h-8 rounded-lg bg-white hover:bg-gray-100 border border-gray-300 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-all" title="Expand">
                      <Expand className="w-4 h-4" />
                    </button>
                    <button className="w-8 h-8 rounded-lg bg-white hover:bg-gray-100 border border-gray-300 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-all" title="Reset Code">
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                
                {/* Coding Area (Dark Theme) */}
                <div className="bg-[#1e1e1e] rounded-xl overflow-hidden border border-gray-700 shadow-lg font-mono">
                  <div className="flex">
                    {/* Line Numbers */}
                    <div className="bg-[#252526] px-3 py-4 text-right select-none text-[#858585] text-xs leading-relaxed border-r border-gray-700">
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map(n => <div key={n}>{n}</div>)}
                    </div>
                    
                    {/* Code Content */}
                    <div className="flex-1 px-4 py-4 overflow-x-auto text-sm leading-relaxed whitespace-pre">
                      <div><span className="text-[#569cd6]">function</span> <span className="text-[#dcdcaa]">createCounter</span><span className="text-gray-400">()</span> <span className="text-gray-400">{`{`}</span></div>
                      <div className="pl-4"><span className="text-[#569cd6]">let</span> <span className="text-[#9cdcfe]">count</span> <span className="text-gray-400">=</span> <span className="text-[#b5cea8]">0</span><span className="text-gray-400">;</span></div>
                      <div className="h-4"></div>
                      <div className="pl-4"><span className="text-[#569cd6]">return</span> <span className="text-[#569cd6]">function</span><span className="text-gray-400">() {`{`}</span></div>
                      <div className="pl-8"><span className="text-[#9cdcfe]">count</span><span className="text-gray-400">++;</span></div>
                      <div className="pl-8"><span className="text-[#569cd6]">return</span> <span className="text-[#9cdcfe]">count</span><span className="text-gray-400">;</span></div>
                      <div className="pl-4"><span className="text-gray-400">{`};`}</span></div>
                      <div><span className="text-gray-400">{`}`}</span></div>
                      <div className="h-4"></div>
                      <div><span className="text-[#569cd6]">const</span> <span className="text-[#9cdcfe]">counter</span> <span className="text-gray-400">=</span> <span className="text-[#dcdcaa]">createCounter</span><span className="text-gray-400">();</span></div>
                      <div><span className="text-[#9cdcfe]">console</span><span className="text-gray-400">.</span><span className="text-[#dcdcaa]">log</span><span className="text-gray-400">(</span><span className="text-[#dcdcaa]">counter</span><span className="text-gray-400">());</span> <span className="text-[#6a9955]">// Output: 1</span></div>
                      <div><span className="text-[#9cdcfe]">console</span><span className="text-gray-400">.</span><span className="text-[#dcdcaa]">log</span><span className="text-gray-400">(</span><span className="text-[#dcdcaa]">counter</span><span className="text-gray-400">());</span> <span className="text-[#6a9955]">// Output: 2</span></div>
                    </div>
                  </div>
                </div>
                
                {/* Action Row */}
                <div className="flex justify-end mt-4">
                  <button className="px-8 py-3 bg-gradient-to-r from-cyan-500 to-purple-600 text-white rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2 group">
                    <Play className="w-4 h-4 fill-current group-hover:scale-110 transition-transform" />
                    Run Code
                  </button>
                </div>
                
                {/* Output / Console Area */}
                <div className="mt-6">
                  <div className="bg-[#1e1e1e] rounded-xl overflow-hidden border border-gray-700 shadow-lg">
                    <div className="bg-[#252526] px-4 py-2 border-b border-gray-700 flex items-center gap-2">
                      <Terminal className="w-3.5 h-3.5 text-gray-400" />
                      <span className="text-gray-300 text-xs font-semibold font-mono uppercase tracking-wider">Output</span>
                    </div>
                    <div className="px-4 py-4 font-mono text-sm">
                      <div className="text-green-400 mb-1">Console:</div>
                      <div className="text-gray-300">1</div>
                      <div className="text-gray-300">2</div>
                      <div className="text-green-400 mt-3">✓ Code executed successfully</div>
                    </div>
                  </div>
                </div>
                
                {/* Helper Tips */}
                <div className="mt-6 bg-gradient-to-br from-cyan-50 to-blue-50 rounded-xl p-4 border border-cyan-200">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-cyan-100 flex items-center justify-center shrink-0">
                      <Info className="w-4 h-4 text-cyan-600" />
                    </div>
                    <div>
                      <h5 className="font-bold text-gray-900 text-sm mb-1">Try This</h5>
                      <p className="text-gray-700 text-xs leading-relaxed">
                        Modify the <code className="px-1.5 py-0.5 bg-white rounded text-cyan-600 font-mono text-xs font-bold">count</code> variable initialization or add more functionality to explore how closures preserve state.
                      </p>
                    </div>
                  </div>
                </div>
                
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CodeEditorPage;
