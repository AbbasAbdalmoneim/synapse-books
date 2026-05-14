import React, { useState } from 'react';
import { 
  Users, 
  Home, 
  BarChart3, 
  Calendar, 
  Plus, 
  ArrowUp, 
  ArrowDown, 
  MessageSquare, 
  Share2, 
  Bookmark, 
  Flame, 
  MoreVertical,
  Search,
  Zap
} from 'lucide-react';

const CommunityPage = () => {
  const [activeTab, setActiveTab] = useState('Top');

  const posts = [
    {
      id: 1,
      votes: 24,
      author: 'Alex Rivera',
      avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
      badge: 'Expert',
      time: '2 hours ago',
      title: 'Is Backend Engineering really that hard?',
      content: "I've been learning frontend for 6 months and thinking about diving into backend. Everyone says it's challenging but I'm curious - what makes it difficult? Is it the database design, server architecture, or something else? Any advice for someone making the transition?",
      comments: 12,
      tags: []
    },
    {
      id: 2,
      votes: 156,
      author: 'Maya Patel',
      avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-5.jpg',
      badge: 'Mentor',
      badgeColor: 'orange',
      time: '5 hours ago',
      title: 'Just deployed my first full-stack app! 🚀',
      content: 'After months of grinding through tutorials and building side projects, I finally launched my task management app to production. Built with React, Node.js, and PostgreSQL. The feeling is incredible! Happy to answer any questions about the journey.',
      comments: 28,
      tags: ['#React', '#Node.js', '#SuccessStory'],
      trending: true
    },
    {
      id: 3,
      votes: 89,
      author: 'Jordan Lee',
      avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg',
      time: '1 day ago',
      title: 'Best resources for learning Machine Learning in 2026?',
      content: 'I want to transition into ML/AI from web development. There are so many courses and resources out there - which ones are actually worth the time and money? Looking for practical, hands-on learning rather than just theory. Any recommendations?',
      comments: 45,
      tags: []
    }
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-inter antialiased">
      {/* Left Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-white/85 backdrop-blur-xl border-r border-gray-200 z-40 flex flex-col">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-2 cursor-pointer">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center shadow-lg">
              <Zap className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-poppins font-bold text-xl tracking-tight text-gray-900">Synapse</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            <li>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all group">
                <Home className="w-5 h-5" />
                <span className="font-medium">Dashboard</span>
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-purple-50 text-purple-700 transition-all">
                <Users className="w-5 h-5" />
                <span className="font-semibold">Community</span>
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all group">
                <BarChart3 className="w-5 h-5" />
                <span className="font-medium">Progress</span>
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all group">
                <Calendar className="w-5 h-5" />
                <span className="font-medium">Schedule</span>
              </a>
            </li>
          </ul>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <p className="px-4 text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">Study Rooms</p>
            <ul className="space-y-2">
              <li>
                <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all group">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">Python Study</span>
                  <span className="ml-auto text-xs text-gray-500">12</span>
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-gray-600 hover:bg-gray-100 hover:text-gray-900 transition-all group">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">ML Enthusiasts</span>
                  <span className="ml-auto text-xs text-gray-500">8</span>
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-100 transition-all cursor-pointer">
            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="Profile" className="w-10 h-10 rounded-full shadow-sm" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-gray-900">You</p>
              <p className="text-xs text-gray-500">Pro Member</p>
            </div>
            <MoreVertical className="w-4 h-4 text-gray-400" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-white/85 backdrop-blur-xl border-b border-gray-200">
          <div className="px-8 py-6 flex items-center justify-between">
            <div>
              <h1 className="font-syne text-3xl font-bold text-gray-900 mb-1">Community</h1>
              <p className="text-gray-600 text-sm">Connect, share, and learn together</p>
            </div>
            <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-white text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Post
            </button>
          </div>
        </header>

        {/* Sorting & Filters */}
        <section className="px-8 py-4 bg-white border-b border-gray-200">
          <div className="flex items-center gap-3">
            {['Top', 'New', 'Trending'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all ${activeTab === tab ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:bg-gray-100'}`}
              >
                {tab}
              </button>
            ))}
          </div>
        </section>

        {/* Community Feed */}
        <div className="grid grid-cols-12 gap-6 p-8">
          {/* Main Feed Column */}
          <div className="col-span-12 lg:col-span-8 space-y-6">
            {posts.map((post) => (
              <article key={post.id} className="bg-white rounded-2xl border border-gray-200 hover:border-gray-300 hover:shadow-md transition-all overflow-hidden">
                <div className="p-6">
                  <div className="flex gap-4">
                    {/* Voting Column */}
                    <div className="flex flex-col items-center gap-2 shrink-0">
                      <button className="w-10 h-10 rounded-lg bg-gray-50 hover:bg-purple-100 flex items-center justify-center text-gray-600 hover:text-purple-700 transition-all group">
                        <ArrowUp className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      </button>
                      <span className="text-gray-900 font-bold text-xl">{post.votes}</span>
                      <button className="w-10 h-10 rounded-lg bg-gray-50 hover:bg-red-100 flex items-center justify-center text-gray-600 hover:text-red-500 transition-all group">
                        <ArrowDown className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      </button>
                    </div>

                    {/* Post Body */}
                    <div className="flex-1">
                      <div className="flex items-start gap-4 mb-4">
                        <img src={post.avatar} alt={post.author} className="w-12 h-12 rounded-full shadow-sm shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <span className="font-bold text-gray-900">{post.author}</span>
                            {post.badge && (
                              <span className={`px-2.5 py-1 ${post.badgeColor === 'orange' ? 'bg-orange-100 text-orange-700 border-orange-200' : 'bg-purple-100 text-purple-700 border-purple-200'} rounded-lg text-xs font-bold border`}>
                                {post.badge}
                              </span>
                            )}
                            <span className="text-gray-500 text-sm">posted {post.time}</span>
                          </div>
                          <h3 className="text-gray-900 font-bold text-xl mb-3 leading-tight hover:text-purple-700 cursor-pointer transition-colors">
                            {post.title}
                          </h3>
                          <p className="text-gray-600 leading-relaxed mb-4">{post.content}</p>
                          
                          {post.tags && post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {post.tags.map(tag => (
                                <span key={tag} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-full text-xs font-medium border border-slate-200">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center gap-6 text-gray-600 text-sm pt-3 border-t border-gray-100">
                            <button className="flex items-center gap-2 hover:text-gray-900 transition-colors">
                              <MessageSquare className="w-4 h-4" />
                              <span className="font-semibold">{post.comments} Comments</span>
                            </button>
                            <button className="flex items-center gap-2 hover:text-purple-700 transition-colors">
                              <Share2 className="w-4 h-4" />
                              <span>Share</span>
                            </button>
                            {post.trending ? (
                              <button className="flex items-center gap-2 text-orange-600">
                                <Flame className="w-4 h-4" />
                                <span>Trending</span>
                              </button>
                            ) : (
                              <button className="flex items-center gap-2 hover:text-orange-600 transition-colors ml-auto">
                                <Bookmark className="w-4 h-4" />
                                <span>Save</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>

          {/* Right Sidebar */}
          <aside className="hidden lg:block lg:col-span-4 space-y-6">
            {/* Trending Topics Card */}
            <div className="bg-white/85 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-6 text-orange-600">
                <Flame className="w-5 h-5" />
                <h2 className="font-syne text-lg font-bold text-gray-900">Trending Topics</h2>
              </div>
              <div className="space-y-3">
                {[
                  { tag: '#MachineLearning', count: '1.2k', color: 'purple' },
                  { tag: '#React', count: '987', color: 'cyan' },
                  { tag: '#Career', count: '856', color: 'orange' },
                  { tag: '#Python', count: '743', color: 'green' },
                  { tag: '#WebDev', count: '621', color: 'pink' }
                ].map((item) => (
                  <a key={item.tag} href="#" className="flex items-center justify-between p-3 bg-white hover:bg-slate-50 rounded-xl border border-gray-100 hover:border-purple-200 transition-all group">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full bg-${item.color === 'cyan' ? 'cyan-500' : item.color === 'purple' ? 'purple-600' : item.color === 'orange' ? 'orange-500' : item.color === 'green' ? 'green-500' : 'pink-500'}`}></div>
                      <span className="text-gray-700 font-semibold text-sm group-hover:text-purple-700 transition-colors">{item.tag}</span>
                    </div>
                    <span className="text-purple-600 text-xs font-bold">{item.count}</span>
                  </a>
                ))}
              </div>
              <button className="w-full mt-6 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm font-semibold text-gray-700 transition-all border border-gray-200">
                View All Tags
              </button>
            </div>

            {/* Popular Tags Card */}
            <div className="bg-white/85 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
              <h2 className="font-syne text-lg font-bold text-gray-900 mb-6">Popular Tags</h2>
              <div className="flex flex-wrap gap-2">
                {['#AI', '#DataScience', '#JavaScript', '#Backend', '#UI/UX', '#DevOps', '#Cloud', '#Security'].map(tag => (
                  <span key={tag} className="px-3 py-2 bg-purple-50 text-purple-700 rounded-lg text-xs font-medium border border-purple-100 hover:bg-purple-100 transition-all cursor-pointer">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Active Users Card */}
            <div className="bg-white/85 backdrop-blur-xl rounded-2xl p-6 border border-gray-200 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <h2 className="font-syne text-lg font-bold text-gray-900">Active Now</h2>
              </div>
              <div className="space-y-4">
                {[
                  { name: 'Sarah Chen', status: 'Studying Python', avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-7.jpg' },
                  { name: 'Marcus Lee', status: 'In ML room', avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-9.jpg' },
                  { name: 'Emily Rodriguez', status: 'Answering questions', avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-6.jpg' }
                ].map((user) => (
                  <div key={user.name} className="flex items-center gap-3">
                    <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full shadow-sm" />
                    <div className="flex-1">
                      <p className="text-gray-900 text-sm font-semibold">{user.name}</p>
                      <p className="text-gray-500 text-xs">{user.status}</p>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-6 py-3 bg-gray-50 hover:bg-gray-100 rounded-xl text-sm font-semibold text-gray-700 transition-all border border-gray-200">
                View All (342 online)
              </button>
            </div>
          </aside>
        </div>
      </main>
    </div>
  );
};

export default CommunityPage;
