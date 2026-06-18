import React from 'react';
import { useSettings } from '../context/SettingsContext';
import { 
  Zap, 
  Home, 
  BookOpen, 
  BarChart3, 
  Users, 
  Trophy, 
  Bookmark, 
  Settings, 
  ChevronDown, 
  ArrowLeft, 
  Bold, 
  Italic, 
  Link, 
  Code2, 
  Image as ImageIcon, 
  X, 
  Lightbulb, 
  CheckCircle2 
} from 'lucide-react';

const CreatePostPage = () => {
  const { platform_name } = useSettings();
  return (
    <div className="flex min-h-screen bg-bg font-inter antialiased selection:bg-purple-100 selection:text-purple-900">
      
      {/* Left Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-72 bg-bg2 border-r border-border flex flex-col shadow-sm z-40">
        {/* Logo */}
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-3 cursor-pointer group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0"><i className="fa-solid fa-brain text-white text-base"></i></div><span className="font-display font-bold text-2xl tracking-tight text-text">{platform_name}</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-2">
          {[
            { name: 'Home', icon: Home, color: 'cyan-500' },
            { name: 'My Courses', icon: BookOpen, color: 'purple-600' },
            { name: 'Progress', icon: BarChart3, color: 'orange-500' },
            { name: 'Community', icon: Users, active: true },
            { name: 'Achievements', icon: Trophy, color: 'orange-500' },
            { name: 'Saved', icon: Bookmark, color: 'cyan-500' },
          ].map((item) => (
            <a 
              key={item.name}
              href="#" 
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${item.active ? 'bg-purple-50 text-purple-700 font-semibold' : 'text-text2 hover:bg-bg'}`}
            >
              <item.icon className={`w-5 h-5 ${item.active ? 'text-purple-700' : `text-text3 group-hover:text-${item.color}`} transition-colors`} />
              <span className="text-sm font-medium">{item.name}</span>
            </a>
          ))}

          <div className="pt-4 mt-4 border-t border-border">
            <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-text2 hover:bg-bg transition-all group">
              <Settings className="w-5 h-5 text-text3 group-hover:text-text transition-colors" />
              <span className="text-sm font-medium">Settings</span>
            </a>
          </div>
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-bg cursor-pointer transition-all">
            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="User" className="w-10 h-10 rounded-full shadow-sm" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-text">Sarah Chen</p>
              <p className="text-xs text-text3">Pro Member</p>
            </div>
            <ChevronDown className="w-4 h-4 text-text3" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-72">
        <div className="max-w-4xl mx-auto px-8 py-12">
          
          {/* Back Link */}
          <div className="mb-8">
            <a href="#" className="inline-flex items-center gap-2 text-text2 hover:text-purple-700 transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-medium">Back to Community</span>
            </a>
          </div>

          {/* Header */}
          <div className="mb-10">
            <h1 className="font-display text-4xl lg:text-5xl font-bold text-text mb-3">Create a New Post</h1>
            <p className="text-text2 text-lg">Share your knowledge, ask questions, or start a discussion with the community.</p>
          </div>

          {/* Create Post Form Card */}
          <div className="bg-bg2/85 backdrop-blur-xl rounded-3xl border border-border shadow-sm p-8 lg:p-10">
            
            {/* Title Input */}
            <div className="mb-8">
              <label htmlFor="post-title" className="block text-sm font-semibold text-text mb-3">Post Title</label>
              <input 
                type="text" 
                id="post-title"
                placeholder="Post Title (e.g., Is backend engineering hard?)"
                className="w-full px-5 py-4 text-lg font-medium text-text bg-bg2 border border-border rounded-2xl focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all placeholder:text-text3"
              />
            </div>

            {/* Formatting Toolbar */}
            <div className="mb-6 pb-6 border-b border-border">
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { icon: Bold, label: 'Bold' },
                  { icon: Italic, label: 'Italic' },
                  { icon: Link, label: 'Link' },
                  { icon: Code2, label: 'Code' },
                  { icon: ImageIcon, label: 'Image' },
                ].map((btn) => (
                  <button key={btn.label} className="w-10 h-10 rounded-xl bg-bg hover:bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-text transition-all group">
                    <btn.icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  </button>
                ))}
              </div>
            </div>

            {/* Content Textarea */}
            <div className="mb-8">
              <label htmlFor="post-content" className="block text-sm font-semibold text-text mb-3">Content</label>
              <textarea 
                id="post-content"
                rows="14"
                placeholder="What are your thoughts? Share your questions, ideas, or code..."
                className="w-full px-5 py-4 text-base text-text bg-bg2 border border-border rounded-2xl focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all placeholder:text-text3 leading-relaxed resize-none"
              ></textarea>
            </div>

            {/* Tags Section */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-text mb-3">Tags (Optional)</label>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="px-4 py-2 bg-cyan-500/10 text-cyan-600 rounded-xl text-sm font-medium border border-cyan-500/20 flex items-center gap-2">
                  #machine-learning
                  <button className="hover:text-cyan-700 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
                <span className="px-4 py-2 bg-accent-soft text-purple-700 rounded-xl text-sm font-medium border border-accent/20 flex items-center gap-2">
                  #python
                  <button className="hover:text-purple-900 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              </div>
              <input 
                type="text" 
                placeholder="Add tags (press Enter)"
                className="w-full px-4 py-3 text-sm text-text bg-bg border border-border rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500/20 transition-all placeholder:text-text3"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-4 pt-6 border-t border-border">
              <a href="#" className="px-6 py-3 text-text2 hover:text-text font-medium text-sm transition-colors">
                Cancel
              </a>
              <button className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-white text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all transform hover:-translate-y-0.5">
                Post
              </button>
            </div>

          </div>

          {/* Tips Section */}
          <div className="mt-8 bg-accent-soft rounded-3xl border border-accent/10 p-6">
            <div className="flex gap-4">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center shadow-lg">
                  <Lightbulb className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h3 className="font-display text-lg font-bold text-text mb-3">Tips for a Great Post</h3>
                <ul className="space-y-2 text-sm text-text2">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 mt-1 shrink-0" />
                    <span>Use a clear, descriptive title that summarizes your question or topic</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 mt-1 shrink-0" />
                    <span>Add relevant tags to help others find your post</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 mt-1 shrink-0" />
                    <span>Include code snippets, screenshots, or examples when relevant</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 mt-1 shrink-0" />
                    <span>Be respectful and constructive in your communication</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>

        </div>
      </main>

    </div>
  );
};

export default CreatePostPage;


