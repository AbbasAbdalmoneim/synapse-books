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
    <div className="flex min-h-screen bg-bg font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300">
      {/* Left Sidebar */}
      <aside className="fixed left-0 top-0 h-screen w-64 bg-bg2/85 backdrop-blur-xl border-r border-border z-40 flex flex-col transition-colors duration-300">
        <div className="p-6 border-b border-border">
          <div className="flex items-center gap-2 mb-12 cursor-pointer group">
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-neon-cyan to-neon-purple flex items-center justify-center shadow-sm flex-shrink-0"><i className="fa-solid fa-brain text-white text-sm"></i></div><span className="font-display font-bold text-xl tracking-tight text-text">Synapse</span>
          </div>
        </div>
        
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            <li>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-text2 hover:bg-bg hover:text-text transition-all group">
                <Home className="w-5 h-5 group-hover:text-purple-600 transition-colors" />
                <span className="font-medium">Dashboard</span>
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl bg-accent-soft text-accent transition-all">
                <Users className="w-5 h-5" />
                <span className="font-semibold">Community</span>
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-text2 hover:bg-bg hover:text-text transition-all group">
                <BarChart3 className="w-5 h-5 group-hover:text-purple-600 transition-colors" />
                <span className="font-medium">Progress</span>
              </a>
            </li>
            <li>
              <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-text2 hover:bg-bg hover:text-text transition-all group">
                <Calendar className="w-5 h-5 group-hover:text-purple-600 transition-colors" />
                <span className="font-medium">Schedule</span>
              </a>
            </li>
          </ul>

          <div className="mt-8 pt-6 border-t border-border">
            <p className="px-4 text-xs font-bold text-text3 uppercase tracking-wider mb-3">Study Rooms</p>
            <ul className="space-y-2">
              <li>
                <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-text2 hover:bg-bg3 hover:text-text transition-all group">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">Python Study</span>
                  <span className="ml-auto text-xs text-text3">12</span>
                </a>
              </li>
              <li>
                <a href="#" className="flex items-center gap-3 px-4 py-3 rounded-xl text-text2 hover:bg-bg3 hover:text-text transition-all group">
                  <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  <span className="text-sm font-medium">ML Enthusiasts</span>
                  <span className="ml-auto text-xs text-text3">8</span>
                </a>
              </li>
            </ul>
          </div>
        </nav>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-bg3 transition-all cursor-pointer">
            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="Profile" className="w-10 h-10 rounded-full shadow-sm" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-text">You</p>
              <p className="text-xs text-text3">Pro Member</p>
            </div>
            <MoreVertical className="w-4 h-4 text-text3" />
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 flex flex-col min-h-screen">
        {/* Header */}
        <header className="sticky top-0 z-30 bg-bg2/85 backdrop-blur-xl border-b border-border">
          <div className="px-8 py-6 flex items-center justify-between">
            <div>
              <h1 className="font-display text-3xl font-bold text-text mb-1">Community</h1>
              <p className="text-text2 text-sm">Connect, share, and learn together</p>
            </div>
            <button className="px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-white text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Post
            </button>
          </div>
        </header>

        {/* Sorting & Filters */}
        <section className="px-8 py-4 bg-bg2 border-b border-border">
          <div className="flex items-center gap-3">
            {['Top', 'New', 'Trending'].map((tab) => (
              <button 
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all ${activeTab === tab ? 'bg-accent-soft text-accent' : 'text-text2 hover:bg-bg3'}`}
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
              <article key={post.id} className="bg-bg2 rounded-2xl border border-border hover:border-border hover:shadow-md transition-all overflow-hidden">
                <div className="p-6">
                  <div className="flex gap-4">
                    {/* Voting Column */}
                    <div className="flex flex-col items-center gap-2 shrink-0">
                      <button className="w-10 h-10 rounded-lg bg-bg hover:bg-accent-soft flex items-center justify-center text-text2 hover:text-accent transition-all group">
                        <ArrowUp className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      </button>
                      <span className="text-text font-bold text-xl">{post.votes}</span>
                      <button className="w-10 h-10 rounded-lg bg-bg hover:bg-red-500/10 flex items-center justify-center text-text2 hover:text-red-500 transition-all group">
                        <ArrowDown className="w-5 h-5 group-hover:scale-110 transition-transform" />
                      </button>
                    </div>

                    {/* Post Body */}
                    <div className="flex-1">
                      <div className="flex items-start gap-4 mb-4">
                        <img src={post.avatar} alt={post.author} className="w-12 h-12 rounded-full shadow-sm shrink-0" />
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2 flex-wrap">
                            <span className="font-bold text-text">{post.author}</span>
                            {post.badge && (
                              <span className={`px-2.5 py-1 ${post.badgeColor === 'orange' ? 'bg-orange-500/10 text-orange-500 border-orange-500/20' : 'bg-accent-soft text-accent border-accent/20'} rounded-lg text-xs font-bold border`}>
                                {post.badge}
                              </span>
                            )}
                            <span className="text-text3 text-sm">posted {post.time}</span>
                          </div>
                          <h3 className="text-text font-bold text-xl mb-3 leading-tight hover:text-accent cursor-pointer transition-colors">
                            {post.title}
                          </h3>
                          <p className="text-text2 leading-relaxed mb-4">{post.content}</p>
                          
                          {post.tags && post.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {post.tags.map(tag => (
                                <span key={tag} className="px-3 py-1 bg-bg3 text-text2 rounded-full text-xs font-medium border border-border">
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}

                          <div className="flex items-center gap-6 text-text2 text-sm pt-3 border-t border-border">
                            <button className="flex items-center gap-2 hover:text-text transition-colors">
                              <MessageSquare className="w-4 h-4" />
                              <span className="font-semibold">{post.comments} Comments</span>
                            </button>
                            <button className="flex items-center gap-2 hover:text-accent transition-colors">
                              <Share2 className="w-4 h-4" />
                              <span>Share</span>
                            </button>
                            {post.trending ? (
                              <button className="flex items-center gap-2 text-orange-500">
                                <Flame className="w-4 h-4" />
                                <span>Trending</span>
                              </button>
                            ) : (
                              <button className="flex items-center gap-2 hover:text-orange-500 transition-colors ml-auto">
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
            <div className="bg-bg2/85 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-sm">
              <div className="flex items-center gap-2 mb-6 text-orange-500">
                <Flame className="w-5 h-5" />
                <h2 className="font-display text-lg font-bold text-text">Trending Topics</h2>
              </div>
              <div className="space-y-3">
                {[
                  { tag: '#MachineLearning', count: '1.2k', color: 'purple' },
                  { tag: '#React', count: '987', color: 'cyan' },
                  { tag: '#Career', count: '856', color: 'orange' },
                  { tag: '#Python', count: '743', color: 'green' },
                  { tag: '#WebDev', count: '621', color: 'pink' }
                ].map((item) => (
                  <a key={item.tag} href="#" className="flex items-center justify-between p-3 bg-bg2 hover:bg-bg rounded-xl border border-border hover:border-accent/20 transition-all group">
                    <div className="flex items-center gap-3">
                      <div className={`w-2 h-2 rounded-full bg-${item.color === 'cyan' ? 'cyan-500' : item.color === 'purple' ? 'purple-600' : item.color === 'orange' ? 'orange-500' : item.color === 'green' ? 'green-500' : 'pink-500'}`}></div>
                      <span className="text-text2 font-semibold text-sm group-hover:text-accent transition-colors">{item.tag}</span>
                    </div>
                    <span className="text-accent text-xs font-bold">{item.count}</span>
                  </a>
                ))}
              </div>
              <button className="w-full mt-6 py-3 bg-bg hover:bg-bg3 rounded-xl text-sm font-semibold text-text2 transition-all border border-border">
                View All Tags
              </button>
            </div>

            {/* Popular Tags Card */}
            <div className="bg-bg2/85 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-sm">
              <h2 className="font-display text-lg font-bold text-text mb-6">Popular Tags</h2>
              <div className="flex flex-wrap gap-2">
                {['#AI', '#DataScience', '#JavaScript', '#Backend', '#UI/UX', '#DevOps', '#Cloud', '#Security'].map(tag => (
                  <span key={tag} className="px-3 py-2 bg-accent-soft text-accent rounded-lg text-xs font-medium border border-accent/10 hover:bg-accent-light transition-all cursor-pointer">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Active Users Card */}
            <div className="bg-bg2/85 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
                <h2 className="font-display text-lg font-bold text-text">Active Now</h2>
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
                      <p className="text-text text-sm font-semibold">{user.name}</p>
                      <p className="text-text3 text-xs">{user.status}</p>
                    </div>
                    <div className="w-2 h-2 rounded-full bg-green-500"></div>
                  </div>
                ))}
              </div>
              <button className="w-full mt-6 py-3 bg-bg hover:bg-bg3 rounded-xl text-sm font-semibold text-text2 transition-all border border-border">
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


