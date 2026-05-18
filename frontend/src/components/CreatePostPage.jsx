import React from 'react';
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
  return (
    <div className="flex min-h-screen bg-slate-50 font-inter antialiased selection:bg-purple-100 selection:text-purple-900">
      
      {/* Left Sidebar */}
      <aside className="fixed left-0 top-0 h-full w-72 bg-white border-r border-gray-200 flex flex-col shadow-sm z-40">
        {/* Logo */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3 cursor-pointer group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <span className="font-syne font-bold text-2xl tracking-tight text-gray-900">Synapse</span>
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
              className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all group ${item.active ? 'bg-purple-50 text-purple-700 font-semibold' : 'text-gray-700 hover:bg-gray-50'}`}
            >
              <item.icon className={`w-5 h-5 ${item.active ? 'text-purple-700' : `text-gray-500 group-hover:text-${item.color}`} transition-colors`} />
              <span className="text-sm font-medium">{item.name}</span>
            </a>
          ))}

          <div className="pt-4 mt-4 border-t border-gray-200">
            <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-700 hover:bg-gray-50 transition-all group">
              <Settings className="w-5 h-5 text-gray-500 group-hover:text-gray-900 transition-colors" />
              <span className="text-sm font-medium">Settings</span>
            </a>
          </div>
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 cursor-pointer transition-all">
            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="User" className="w-10 h-10 rounded-full shadow-sm" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900">Sarah Chen</p>
              <p className="text-xs text-gray-500">Pro Member</p>
            </div>
            <ChevronDown className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 ml-72">
        <div className="max-w-4xl mx-auto px-8 py-12">
          
          {/* Back Link */}
          <div className="mb-8">
            <a href="#" className="inline-flex items-center gap-2 text-gray-600 hover:text-purple-700 transition-colors group">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              <span className="text-sm font-medium">Back to Community</span>
            </a>
          </div>

          {/* Header */}
          <div className="mb-10">
            <h1 className="font-syne text-4xl lg:text-5xl font-bold text-gray-900 mb-3">Create a New Post</h1>
            <p className="text-gray-600 text-lg">Share your knowledge, ask questions, or start a discussion with the community.</p>
          </div>

          {/* Create Post Form Card */}
          <div className="bg-white/85 backdrop-blur-xl rounded-3xl border border-gray-200 shadow-sm p-8 lg:p-10">
            
            {/* Title Input */}
            <div className="mb-8">
              <label htmlFor="post-title" className="block text-sm font-semibold text-gray-900 mb-3">Post Title</label>
              <input 
                type="text" 
                id="post-title"
                placeholder="Post Title (e.g., Is backend engineering hard?)"
                className="w-full px-5 py-4 text-lg font-medium text-gray-900 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all placeholder:text-gray-400"
              />
            </div>

            {/* Formatting Toolbar */}
            <div className="mb-6 pb-6 border-b border-gray-200">
              <div className="flex items-center gap-2 flex-wrap">
                {[
                  { icon: Bold, label: 'Bold' },
                  { icon: Italic, label: 'Italic' },
                  { icon: Link, label: 'Link' },
                  { icon: Code2, label: 'Code' },
                  { icon: ImageIcon, label: 'Image' },
                ].map((btn) => (
                  <button key={btn.label} className="w-10 h-10 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-600 hover:text-gray-900 transition-all group">
                    <btn.icon className="w-4 h-4 group-hover:scale-110 transition-transform" />
                  </button>
                ))}
              </div>
            </div>

            {/* Content Textarea */}
            <div className="mb-8">
              <label htmlFor="post-content" className="block text-sm font-semibold text-gray-900 mb-3">Content</label>
              <textarea 
                id="post-content"
                rows="14"
                placeholder="What are your thoughts? Share your questions, ideas, or code..."
                className="w-full px-5 py-4 text-base text-gray-900 bg-white border border-gray-200 rounded-2xl focus:outline-none focus:border-purple-600 focus:ring-2 focus:ring-purple-100 transition-all placeholder:text-gray-400 leading-relaxed resize-none"
              ></textarea>
            </div>

            {/* Tags Section */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-gray-900 mb-3">Tags (Optional)</label>
              <div className="flex flex-wrap gap-2 mb-3">
                <span className="px-4 py-2 bg-cyan-100 text-cyan-700 rounded-xl text-sm font-medium border border-cyan-200 flex items-center gap-2">
                  #machine-learning
                  <button className="hover:text-cyan-900 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
                <span className="px-4 py-2 bg-purple-100 text-purple-700 rounded-xl text-sm font-medium border border-purple-200 flex items-center gap-2">
                  #python
                  <button className="hover:text-purple-900 transition-colors">
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              </div>
              <input 
                type="text" 
                placeholder="Add tags (press Enter)"
                className="w-full px-4 py-3 text-sm text-gray-900 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-100 transition-all placeholder:text-gray-400"
              />
            </div>

            {/* Action Buttons */}
            <div className="flex items-center justify-end gap-4 pt-6 border-t border-gray-200">
              <a href="#" className="px-6 py-3 text-gray-600 hover:text-gray-900 font-medium text-sm transition-colors">
                Cancel
              </a>
              <button className="px-8 py-3.5 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-white text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all transform hover:-translate-y-0.5">
                Post
              </button>
            </div>

          </div>

          {/* Tips Section */}
          <div className="mt-8 bg-gradient-to-br from-purple-50 to-cyan-50 rounded-3xl border border-purple-100 p-6">
            <div className="flex gap-4">
              <div className="shrink-0">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-600 to-purple-800 flex items-center justify-center shadow-lg">
                  <Lightbulb className="w-6 h-6 text-white" />
                </div>
              </div>
              <div>
                <h3 className="font-syne text-lg font-bold text-gray-900 mb-3">Tips for a Great Post</h3>
                <ul className="space-y-2 text-sm text-gray-700">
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
