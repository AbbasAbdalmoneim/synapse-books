import React from 'react';
import { 
  Zap, 
  ArrowLeft, 
  Hashtag, 
  Copy, 
  ArrowUp, 
  ArrowDown, 
  Share2, 
  Bookmark, 
  MessageSquare, 
  Heart, 
  Code2, 
  ImageIcon, 
  Send, 
  Home, 
  GraduationCap, 
  Users, 
  ChartLine, 
  Flame, 
  Trophy,
  Bell,
  Menu
} from 'lucide-react';

const PostDetailsPage = () => {
  const comments = [
    {
      id: 1,
      author: 'Jordan Lee',
      avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg',
      badge: 'Mentor',
      time: '1 hour ago',
      votes: 28,
      content: "Great question! For a project that size, I'd definitely recommend the layered approach you outlined. It makes testing and maintenance much easier as you scale. One thing I'd add is a db/ folder for database-related code (migrations, connection pooling, etc.). Also consider adding a dependencies/ folder for dependency injection patterns.",
      replies: [
        {
          id: 2,
          author: 'Alex Rivera',
          avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg',
          time: '45 min ago',
          votes: 14,
          content: "Thanks Jordan! The dependencies/ folder is a great idea. I hadn't thought about centralizing those. Do you typically use one dependencies file or split it by domain?"
        }
      ]
    }
  ];

  return (
    <div className="flex min-h-screen bg-slate-50 font-inter antialiased selection:bg-purple-100 selection:text-purple-900">
      
      {/* Global Navbar */}
      <nav className="fixed w-full z-50 bg-white/80 backdrop-blur-xl border-b border-gray-200 h-20">
        <div className="max-w-[1440px] mx-auto px-6 lg:px-12 h-full flex items-center justify-between">
          <div className="flex items-center gap-3 cursor-pointer group">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
              <Zap className="w-6 h-6 text-white fill-white" />
            </div>
            <span className="font-syne font-bold text-2xl tracking-tight text-gray-900">Synapse</span>
          </div>
          <div className="hidden md:flex items-center gap-8 bg-slate-50/50 px-8 py-2.5 rounded-2xl border border-gray-100 shadow-sm">
            <a href="#" className="text-sm font-bold text-gray-500 hover:text-cyan-600 transition-all uppercase tracking-widest">Home</a>
            <a href="#" className="text-sm font-bold text-gray-500 hover:text-purple-600 transition-all uppercase tracking-widest">Courses</a>
            <a href="#" className="text-sm font-bold text-purple-700 uppercase tracking-widest">Community</a>
            <a href="#" className="text-sm font-bold text-gray-500 hover:text-orange-500 transition-all uppercase tracking-widest">Analytics</a>
          </div>
          <div className="flex items-center gap-4">
            <button className="hidden lg:flex w-10 h-10 items-center justify-center bg-slate-50 hover:bg-slate-100 rounded-xl transition-all border border-gray-200">
              <Bell className="w-5 h-5 text-gray-600" />
            </button>
            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="Profile" className="w-10 h-10 rounded-full shadow-sm cursor-pointer hover:ring-2 ring-purple-500 transition-all" />
          </div>
        </div>
      </nav>

      <div className="flex flex-1 pt-20">
        {/* Left Sidebar */}
        <aside className="fixed left-0 top-20 w-64 h-[calc(100vh-5rem)] bg-white border-r border-gray-200 overflow-y-auto hidden lg:block scrollbar-none">
          <div className="p-6">
            <nav className="space-y-2">
              {[
                { name: 'Home', icon: Home },
                { name: 'My Courses', icon: GraduationCap },
                { name: 'Community', icon: Users, active: true },
                { name: 'Analytics', icon: ChartLine },
                { name: 'Saved', icon: Bookmark },
              ].map((item) => (
                <a 
                  key={item.name}
                  href="#" 
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${item.active ? 'bg-purple-50 text-purple-700 border border-purple-100 shadow-sm font-bold' : 'text-gray-600 hover:bg-slate-50'}`}
                >
                  <item.icon className="w-5 h-5" />
                  <span className="text-sm font-medium">{item.name}</span>
                </a>
              ))}
            </nav>

            <div className="mt-8 pt-8 border-t border-gray-100">
              <h4 className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-4 px-4">Quick Links</h4>
              <nav className="space-y-1">
                {[
                  { name: 'Trending', icon: Flame, color: 'text-orange-500' },
                  { name: 'Topics', icon: Hashtag, color: 'text-cyan-500' },
                  { name: 'Leaderboard', icon: Trophy, color: 'text-purple-500' },
                ].map((link) => (
                  <a key={link.name} href="#" className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-gray-600 hover:bg-slate-50 transition-all text-sm group font-medium">
                    <link.icon className={`w-4 h-4 ${link.color} group-hover:scale-110 transition-transform`} />
                    <span>{link.name}</span>
                  </a>
                ))}
              </nav>
            </div>

            <div className="mt-8 bg-gradient-to-br from-purple-50 to-cyan-50 rounded-2xl p-5 border border-purple-100 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <Code2 className="w-4 h-4 text-purple-700" />
                <h4 className="font-bold text-xs text-gray-900">Weekly Challenge</h4>
              </div>
              <p className="text-[10px] text-gray-500 mb-3 leading-relaxed font-medium">Complete 5 coding problems this week to earn XP</p>
              <div className="w-full bg-white/50 rounded-full h-1.5 mb-2 overflow-hidden border border-purple-100">
                <div className="bg-gradient-to-r from-purple-600 to-cyan-500 h-full" style={{ width: '60%' }}></div>
              </div>
              <p className="text-[10px] font-bold text-purple-700 uppercase tracking-tighter text-right">3 of 5 completed</p>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-64 px-6 lg:px-12 py-10 max-w-5xl">
          <div className="mb-8">
            <a href="#" className="inline-flex items-center gap-2 text-gray-500 hover:text-purple-700 transition-all group font-bold text-xs uppercase tracking-widest">
              <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
              Back to Community
            </a>
          </div>

          <article className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 lg:p-12 border border-gray-200 shadow-xl shadow-purple-500/5 mb-10">
            <header className="mb-8">
              <h1 className="font-syne text-3xl lg:text-4xl font-bold text-gray-900 mb-8 leading-tight">
                How do you structure a FastAPI project?
              </h1>
              <div className="flex items-center gap-4 flex-wrap">
                <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg" alt="Alex Rivera" className="w-14 h-14 rounded-2xl shadow-lg object-cover" />
                <div className="flex-1">
                  <div className="flex items-center gap-3 flex-wrap">
                    <span className="font-bold text-gray-900 text-lg">Alex Rivera</span>
                    <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-xl text-[10px] font-bold border border-purple-200 uppercase tracking-wider">Expert</span>
                  </div>
                  <p className="text-gray-400 text-xs font-bold mt-1 uppercase tracking-tighter">Posted 2 hours ago</p>
                </div>
                <div className="flex items-center gap-2 px-4 py-2 bg-cyan-50 text-cyan-700 rounded-xl text-[10px] font-bold border border-cyan-100 uppercase tracking-widest">
                  <Hashtag className="w-3.5 h-3.5" />
                  web-development
                </div>
              </div>
            </header>

            <div className="prose prose-slate max-w-none text-slate-700 mb-10 text-lg leading-relaxed">
              <p className="mb-6">
                I'm starting a new FastAPI project and wondering about the best way to structure it for scalability. I've seen different approaches - some people use a flat structure, others prefer a layered architecture with routers, services, and models separated.
              </p>
              
              <div className="bg-slate-900 rounded-2xl overflow-hidden shadow-2xl mb-8 border border-slate-800 font-mono">
                <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-900/50">
                  <span className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.2em]">Project Structure</span>
                  <button className="flex items-center gap-2 px-3 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg text-xs font-bold transition-all border border-slate-700 shadow-sm">
                    <Copy className="w-3.5 h-3.5" />
                    Copy
                  </button>
                </div>
                <div className="p-6 text-sm text-slate-300 overflow-x-auto leading-relaxed">
                  <pre className="whitespace-pre">
                    {`# Project root structure
my_fastapi_project/
├── app/
│   ├── main.py
│   ├── api/
│   │   └── routes/
│   │       ├── users.py
│   │       └── posts.py
│   ├── core/
│   ├── models/
│   ├── schemas/
│   └── services/
├── tests/
└── .env`}
                  </pre>
                </div>
              </div>

              <p>
                Is this overkill for a smaller project? Or should I start with this structure to make scaling easier later? Would love to hear your thoughts!
              </p>
            </div>

            <footer className="flex flex-wrap items-center gap-4 pt-8 border-t border-gray-100">
              <div className="flex items-center gap-2 p-1 bg-slate-50 rounded-2xl border border-slate-100">
                <button className="flex items-center gap-2 px-5 py-2.5 bg-white hover:bg-cyan-50 rounded-xl text-gray-700 hover:text-cyan-600 transition-all shadow-sm border border-slate-100 group">
                  <ArrowUp className="w-5 h-5 group-hover:-translate-y-0.5 transition-transform" />
                  <span className="font-bold text-sm">45</span>
                </button>
                <button className="flex items-center justify-center w-12 h-10 hover:bg-red-50 rounded-xl text-gray-400 hover:text-red-500 transition-all group">
                  <ArrowDown className="w-5 h-5 group-hover:translate-y-0.5 transition-transform" />
                </button>
              </div>
              <button className="flex items-center gap-2 px-6 py-2.5 hover:bg-slate-50 rounded-2xl text-gray-500 hover:text-gray-900 transition-all font-bold text-xs uppercase tracking-widest">
                <Share2 className="w-4 h-4" />
                Share
              </button>
              <button className="flex items-center gap-2 px-6 py-2.5 bg-orange-50 text-orange-700 rounded-2xl font-bold text-xs uppercase tracking-widest ml-auto border border-orange-100 shadow-sm">
                <Bookmark className="w-4 h-4 fill-current" />
                Saved
              </button>
            </footer>
          </article>

          {/* Comments Section */}
          <section className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] p-8 lg:p-12 border border-gray-200 shadow-xl shadow-purple-500/5">
            <div className="flex items-center justify-between mb-10 pb-6 border-b border-gray-100">
              <h2 className="font-syne text-2xl font-bold text-gray-900 flex items-center gap-3">
                Comments 
                <span className="text-purple-700 font-extrabold">(12)</span>
              </h2>
              <div className="flex p-1 bg-slate-50 rounded-xl border border-slate-100">
                <button className="px-4 py-2 bg-white rounded-lg text-xs font-bold text-purple-700 shadow-sm border border-purple-100 uppercase tracking-widest">Top</button>
                <button className="px-4 py-2 text-xs font-bold text-gray-400 hover:text-gray-600 uppercase tracking-widest">Newest</button>
              </div>
            </div>

            <div className="flex gap-4 mb-12">
              <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg" alt="User" className="w-12 h-12 rounded-2xl shadow-lg shrink-0" />
              <div className="flex-1 space-y-4">
                <textarea 
                  placeholder="Share your thoughts..." 
                  className="w-full bg-slate-50 border border-slate-100 rounded-3xl px-6 py-5 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:bg-white focus:border-purple-300 focus:ring-4 focus:ring-purple-500/5 transition-all h-32 text-base shadow-inner leading-relaxed"
                />
                <div className="flex items-center justify-between flex-wrap gap-4">
                  <div className="flex gap-2">
                    <button className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-gray-500 hover:text-purple-600 transition-all border border-slate-100"><Code2 className="w-5 h-5" /></button>
                    <button className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl text-gray-500 hover:text-cyan-600 transition-all border border-slate-100"><ImageIcon className="w-5 h-5" /></button>
                  </div>
                  <button className="px-10 py-3.5 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-2xl font-bold text-white text-sm hover:shadow-lg shadow-purple-500/20 transition-all transform hover:-translate-y-0.5">
                    Post Comment
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-10">
              {comments.map((comment) => (
                <div key={comment.id} className="group">
                  <div className="flex gap-6">
                    <div className="flex flex-col items-center gap-2 shrink-0">
                      <button className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-cyan-50 flex items-center justify-center text-gray-400 hover:text-cyan-600 transition-all border border-slate-100"><ArrowUp className="w-5 h-5" /></button>
                      <span className="text-gray-900 font-extrabold text-base">{comment.votes}</span>
                      <button className="w-9 h-9 rounded-xl bg-slate-50 hover:bg-red-50 flex items-center justify-center text-gray-400 hover:text-red-500 transition-all border border-slate-100"><ArrowDown className="w-5 h-5" /></button>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-4 mb-4">
                        <img src={comment.avatar} alt={comment.author} className="w-12 h-12 rounded-2xl shadow-md object-cover" />
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-gray-900">{comment.author}</span>
                            <span className="px-2 py-0.5 bg-orange-100 text-orange-700 rounded-lg text-[9px] font-black border border-orange-200 uppercase tracking-tighter">Mentor</span>
                          </div>
                          <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{comment.time}</span>
                        </div>
                      </div>
                      <p className="text-slate-700 leading-relaxed mb-4 text-base">{comment.content}</p>
                      <div className="flex items-center gap-6 text-[10px] font-bold text-gray-400 uppercase tracking-widest">
                        <button className="hover:text-cyan-600 transition-colors flex items-center gap-2"><MessageSquare className="w-3.5 h-3.5" /> Reply</button>
                        <button className="hover:text-orange-500 transition-colors flex items-center gap-2"><Heart className="w-3.5 h-3.5" /> 12</button>
                      </div>

                      {/* Nested Replies */}
                      <div className="ml-8 mt-8 pl-8 border-l-2 border-slate-100 space-y-8">
                        {comment.replies.map((reply) => (
                          <div key={reply.id} className="flex gap-4">
                            <img src={reply.avatar} alt={reply.author} className="w-10 h-10 rounded-xl shadow-md shrink-0 object-cover" />
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-bold text-gray-900 text-sm">{reply.author}</span>
                                <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{reply.time}</span>
                              </div>
                              <p className="text-slate-600 text-sm leading-relaxed mb-3">{reply.content}</p>
                              <div className="flex items-center gap-4 text-[9px] font-bold text-gray-400 uppercase tracking-widest">
                                <button className="hover:text-cyan-600 transition-colors">Reply</button>
                                <button className="hover:text-orange-500 transition-colors flex items-center gap-1.5"><Heart className="w-3 h-3" /> 8</button>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default PostDetailsPage;
