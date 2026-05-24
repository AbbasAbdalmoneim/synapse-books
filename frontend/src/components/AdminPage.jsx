import { useState, useEffect } from 'react';
import { 
  Users, 
  BookOpen, 
  LayoutDashboard, 
  BarChart3, 
  Settings, 
  Plus, 
  Search, 
  Bell, 
  MoreVertical,
  CheckCircle,
  XCircle,
  ShieldCheck,
  TrendingUp,
  BookMarked
} from 'lucide-react';

const SidebarItem = ({ id, label, icon: Icon, activeTab, setActiveTab }) => (
  <button
    onClick={() => setActiveTab(id)}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
      activeTab === id 
        ? 'bg-accent-soft text-purple-700 dark:text-purple-400 font-bold shadow-sm border border-accent/10' 
        : 'text-text2 hover:bg-bg hover:text-text font-medium'
    }`}
  >
    <Icon className="w-5 h-5" />
    <span>{label}</span>
  </button>
);

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAddingBook, setIsAddingBook] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    genres: '',
    tags: '',
    level: 'beginner',
    language: 'English',
    isbn: '',
    published_in: new Date().getFullYear(),
    bucket_name: '',
    folder_path: '',
    skipR2: false,
    skipSupabase: false,
    skipQdrant: false,
    cover_url: '',
  });
  const [pdfFile, setPdfFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState(null);

  const handleIngestBook = async (e) => {
    e.preventDefault();
    if (!pdfFile) {
      setSubmitMessage({ type: 'error', text: 'Please select a PDF file.' });
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage(null);

    const formDataToSend = new FormData();
    Object.keys(formData).forEach(key => {
      if (key === 'genres' || key === 'tags') {
        const arr = formData[key].toString().split(',').map(s => s.trim()).filter(Boolean);
        formDataToSend.append(key, JSON.stringify(arr));
      } else {
        formDataToSend.append(key, formData[key]);
      }
    });
    formDataToSend.append('pdf', pdfFile);

    try {
      const response = await fetch('http://localhost:4000/api/admin/ingest-book', {
        method: 'POST',
        body: formDataToSend,
      });

      let result = null;
      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        result = await response.json();
      }

      if (response.ok) {
        setSubmitMessage({
          type: 'success',
          text: (result && result.message) || 'Book ingested successfully!'
        });
        setFormData({
          title: '', author: '', description: '', genres: '', tags: '', level: 'beginner', language: 'English', isbn: '', published_in: new Date().getFullYear(), bucket_name: '', folder_path: '', skipR2: false, skipSupabase: false, skipQdrant: false, cover_url: ''
        });
        setPdfFile(null);
      } else {
        const errorText = (result && (result.error || result.message)) || `Failed to ingest book (Status: ${response.status})`;
        setSubmitMessage({ type: 'error', text: errorText });
      }
    } catch (error) {
      setSubmitMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const [isAddingPath, setIsAddingPath] = useState(false);
  const [booksList, setBooksList] = useState([]);
  const [sections, setSections] = useState([]);
  const [pathFormData, setPathFormData] = useState({
    title: '',
    description: '',
    difficulty_level: 'beginner',
    target_interests: '',
    tags: '',
    cover_url: ''
  });
  const [pathSubmitMessage, setPathSubmitMessage] = useState(null);

  const addSectionSlot = () => {
    setSections([...sections, { title: '', books: [] }]);
  };
  const removeSectionSlot = (index) => {
    setSections(sections.filter((_, i) => i !== index));
  };
  const handleSectionTitleChange = (index, title) => {
    const updated = [...sections];
    updated[index].title = title;
    setSections(updated);
  };
  const addBookToSection = (sectionIndex) => {
    const updated = [...sections];
    updated[sectionIndex].books = [...updated[sectionIndex].books, { book_id: '' }];
    setSections(updated);
  };
  const removeBookFromSection = (sectionIndex, bookIndex) => {
    const updated = [...sections];
    updated[sectionIndex].books = updated[sectionIndex].books.filter((_, i) => i !== bookIndex);
    setSections(updated);
  };
  const handleSectionBookChange = (sectionIndex, bookIndex, book_id) => {
    const updated = [...sections];
    updated[sectionIndex].books[bookIndex].book_id = book_id;
    setSections(updated);
  };

  useEffect(() => {
    if (activeTab === 'paths') {
      fetch('http://localhost:4000/api/admin/books')
        .then(res => res.json())
        .then(data => setBooksList(data.books || []))
        .catch(err => console.error(err));
    }
  }, [activeTab]);

  const handleCreatePath = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);
    setPathSubmitMessage(null);

    const cleanedSections = sections.map(s => ({
      title: s.title,
      books: s.books.filter(b => b.book_id)
    })).filter(s => s.title || s.books.length > 0);

    const targetInterestsArray = pathFormData.target_interests
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);
    const tagsArray = pathFormData.tags
      .split(',')
      .map(s => s.trim())
      .filter(Boolean);

    try {
      const response = await fetch('http://localhost:4000/api/admin/learning-path', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pathFormData.title,
          description: pathFormData.description,
          difficulty_level: pathFormData.difficulty_level,
          target_interests: targetInterestsArray,
          tags: tagsArray,
          cover_url: pathFormData.cover_url,
          sections: cleanedSections
        })
      });

      const result = await response.json();
      if (response.ok) {
        setPathSubmitMessage({ type: 'success', text: result.message || 'Learning path created successfully!' });
        setPathFormData({
          title: '',
          description: '',
          difficulty_level: 'beginner',
          target_interests: '',
          tags: '',
          cover_url: ''
        });
        setSections([]);
      } else {
        setPathSubmitMessage({ type: 'error', text: result.error || 'Failed to create learning path.' });
      }
    } catch (error) {
      setPathSubmitMessage({ type: 'error', text: error.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const stats = [
    { label: 'Total Users', value: '1,284', change: '+12%', icon: Users, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Books Published', value: '456', change: '+5%', icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-500/10' },
    { label: 'Platform XP', value: '2.4M', change: '+18%', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-500/10' },
    { label: 'Active Sessions', value: '89', change: '+24%', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-500/10' },
  ];

  const recentUsers = [
    { id: 1, name: 'Sarah Chen', email: 'sarah@example.com', role: 'Pro Member', status: 'Active', avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-1.jpg' },
    { id: 2, name: 'Alex Rivers', email: 'alex@example.com', role: 'User', status: 'Inactive', avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-2.jpg' },
    { id: 3, name: 'Elena Gomez', email: 'elena@example.com', role: 'Author', status: 'Active', avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-3.jpg' },
    { id: 4, name: 'Marcus Knight', email: 'marcus@example.com', role: 'Pro Member', status: 'Active', avatar: 'https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-4.jpg' },
  ];

  return (
    <div className="flex h-screen overflow-hidden bg-bg font-inter antialiased transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-64 bg-bg2 border-r border-border flex flex-col flex-shrink-0">
        <div className="h-20 flex items-center px-6 border-b border-border">
          <div className="flex items-center gap-2 cursor-pointer group">
            <ShieldCheck className="w-8 h-8 text-purple-600" />
            <span className="text-xl font-syne font-bold text-text">Admin Panel</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <SidebarItem id="dashboard" label="Dashboard" icon={LayoutDashboard} activeTab={activeTab} setActiveTab={setActiveTab} />
          <SidebarItem id="users" label="Users" icon={Users} activeTab={activeTab} setActiveTab={setActiveTab} />
          <SidebarItem id="books" label="Books" icon={BookMarked} activeTab={activeTab} setActiveTab={setActiveTab} />
          <SidebarItem id="paths" label="Learning Paths" icon={BookOpen} activeTab={activeTab} setActiveTab={setActiveTab} />
          <SidebarItem id="analytics" label="Analytics" icon={BarChart3} activeTab={activeTab} setActiveTab={setActiveTab} />
          <div className="pt-4 border-t border-border mt-4">
            <SidebarItem id="settings" label="Settings" icon={Settings} activeTab={activeTab} setActiveTab={setActiveTab} />
          </div>
        </nav>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-bg transition-all cursor-pointer">
            <img src="https://storage.googleapis.com/uxpilot-auth.appspot.com/avatars/avatar-8.jpg" alt="Admin" className="w-10 h-10 rounded-full border-2 border-purple-500/20" />
            <div className="flex-1 min-w-0">
              <p className="text-text font-bold text-sm truncate">Admin User</p>
              <p className="text-text3 text-[10px] uppercase tracking-wider font-bold">Super Admin</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-bg2/80 backdrop-blur-md border-b border-border flex items-center justify-between px-8 sticky top-0 z-40">
          <h1 className="text-2xl font-syne font-bold text-text capitalize">
            {activeTab} Overview
          </h1>
          
          <div className="flex items-center gap-4">
            <div className="relative hidden md:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text3" />
              <input 
                type="text" 
                placeholder="Search everything..." 
                className="w-64 bg-bg border border-border rounded-xl pl-10 pr-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
              />
            </div>
            <button className="w-10 h-10 flex items-center justify-center text-text2 hover:bg-bg3 rounded-xl relative transition-all">
              <Bell className="w-5 h-5" />
              <span className="absolute top-2.5 right-2.5 w-2 h-2 bg-red-500 rounded-full border-2 border-bg2"></span>
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          {/* Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map((stat, idx) => (
              <div key={idx} className="bg-bg2 p-6 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all group">
                <div className="flex items-center justify-between mb-4">
                  <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                    <stat.icon className={`w-6 h-6 ${stat.color}`} />
                  </div>
                  <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded-lg">
                    {stat.change}
                  </span>
                </div>
                <p className="text-text3 text-sm font-medium mb-1">{stat.label}</p>
                <h3 className="text-2xl font-bold text-text">{stat.value}</h3>
              </div>
            ))}
          </div>

          {/* Content Sections based on Active Tab */}
          {activeTab === 'dashboard' && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Recent Users Table */}
              <div className="lg:col-span-2 bg-bg2 rounded-2xl border border-border overflow-hidden">
                <div className="p-6 border-b border-border flex items-center justify-between">
                  <h3 className="text-lg font-syne font-bold text-text">Recent Users</h3>
                  <button className="text-sm font-bold text-purple-600 hover:text-purple-700">View All</button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead className="bg-bg text-text3 text-[10px] uppercase tracking-widest font-bold">
                      <tr>
                        <th className="px-6 py-4">User</th>
                        <th className="px-6 py-4">Role</th>
                        <th className="px-6 py-4">Status</th>
                        <th className="px-6 py-4">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {recentUsers.map((user) => (
                        <tr key={user.id} className="hover:bg-bg/50 transition-colors">
                          <td className="px-6 py-4">
                            <div className="flex items-center gap-3">
                              <img src={user.avatar} className="w-8 h-8 rounded-full" alt="" />
                              <div>
                                <p className="text-sm font-bold text-text">{user.name}</p>
                                <p className="text-[10px] text-text3">{user.email}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 text-sm text-text2">{user.role}</td>
                          <td className="px-6 py-4">
                            <span className={`px-2 py-1 rounded-lg text-[10px] font-bold uppercase ${
                              user.status === 'Active' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'
                            }`}>
                              {user.status}
                            </span>
                          </td>
                          <td className="px-6 py-4">
                            <button className="p-2 hover:bg-bg3 rounded-lg transition-all">
                              <MoreVertical className="w-4 h-4 text-text3" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-6">
                <div className="bg-bg2 p-6 rounded-2xl border border-border">
                  <h3 className="text-lg font-syne font-bold text-text mb-6">Quick Actions</h3>
                  <div className="grid grid-cols-1 gap-3">
                    <button onClick={() => { setActiveTab('books'); setIsAddingBook(true); }} className="flex items-center gap-3 p-4 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">
                      <Plus className="w-5 h-5" />
                      Add New Book
                    </button>
                    <button onClick={() => { setActiveTab('paths'); setIsAddingPath(true); }} className="flex items-center gap-3 p-4 bg-bg border border-border text-text font-bold rounded-xl hover:bg-bg3 transition-all">
                      <BookOpen className="w-5 h-5 text-purple-600" />
                      Add Learning Path
                    </button>
                    <button className="flex items-center gap-3 p-4 bg-bg border border-border text-text font-bold rounded-xl hover:bg-bg3 transition-all">
                      <Settings className="w-5 h-5 text-cyan-600" />
                      System Config
                    </button>
                  </div>
                </div>

                {/* System Health */}
                <div className="bg-bg2 p-6 rounded-2xl border border-border">
                  <h3 className="text-lg font-syne font-bold text-text mb-4">System Health</h3>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text2">Database</span>
                      <span className="flex items-center gap-1.5 text-xs font-bold text-green-500">
                        <CheckCircle className="w-3.5 h-3.5" /> Optimal
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text2">AI Engine</span>
                      <span className="flex items-center gap-1.5 text-xs font-bold text-green-500">
                        <CheckCircle className="w-3.5 h-3.5" /> Online
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-text2">Storage (R2)</span>
                      <span className="flex items-center gap-1.5 text-xs font-bold text-orange-500">
                        <TrendingUp className="w-3.5 h-3.5" /> High Load
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'books' && (
            <div className="bg-bg2 rounded-2xl border border-border p-8">
              {!isAddingBook ? (
                <div className="text-center">
                  <div className="w-20 h-20 bg-accent-soft rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <BookMarked className="w-10 h-10 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-syne font-bold text-text mb-2">Book Management</h3>
                  <p className="text-text3 max-w-md mx-auto mb-8">
                    Upload new books, manage existing ones, and configure AI embeddings for semantic search.
                  </p>
                  <button onClick={() => setIsAddingBook(true)} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all">
                    Launch Book Editor
                  </button>
                </div>
              ) : (
                <div className="max-w-4xl mx-auto relative">
                  {isSubmitting && (
                    <div className="absolute inset-0 bg-bg2/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-2xl min-h-[400px]">
                      <div className="w-16 h-16 border-4 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mb-4"></div>
                      <h4 className="text-xl font-syne font-bold text-text mb-2">Ingesting Book...</h4>
                      <p className="text-text3 text-sm text-center max-w-sm">
                        Uploading PDF, analyzing table of contents, extracting chapters, and indexing vectors. This may take up to a minute.
                      </p>
                    </div>
                  )}

                  {submitMessage && (
                    <div className="absolute inset-0 bg-bg2/95 backdrop-blur-md z-50 flex flex-col items-center justify-center rounded-2xl p-8 min-h-[400px]">
                      <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6">
                        {submitMessage.type === 'success' ? (
                          <CheckCircle className="w-20 h-20 text-green-500 animate-bounce" />
                        ) : (
                          <XCircle className="w-20 h-20 text-red-500 animate-pulse" />
                        )}
                      </div>
                      <h4 className="text-2xl font-syne font-bold text-text mb-2">
                        {submitMessage.type === 'success' ? 'Ingestion Successful!' : 'Ingestion Failed'}
                      </h4>
                      <p className="text-text3 text-center max-w-md mb-8 font-medium">
                        {submitMessage.text}
                      </p>
                      <button onClick={() => setSubmitMessage(null)} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">
                        {submitMessage.type === 'success' ? 'Add Another Book' : 'Try Again'}
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-syne font-bold text-text">Ingest New Book</h3>
                    <button onClick={() => setIsAddingBook(false)} className="text-text3 hover:text-text font-bold">
                      Back to Management
                    </button>
                  </div>

                  <form onSubmit={handleIngestBook} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Title *</label>
                        <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="Enter book title" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Author *</label>
                        <input required type="text" value={formData.author} onChange={e => setFormData({...formData, author: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="Enter author name" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-text2">Description</label>
                      <textarea rows="3" value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all resize-none" placeholder="Enter description"></textarea>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Genres (comma separated)</label>
                        <input type="text" value={formData.genres} onChange={e => setFormData({...formData, genres: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="e.g. Sci-Fi, Fantasy" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Tags (comma separated)</label>
                        <input type="text" value={formData.tags} onChange={e => setFormData({...formData, tags: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="e.g. AI, Programming" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Difficulty Level</label>
                        <select value={formData.level} onChange={e => setFormData({...formData, level: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all">
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Language</label>
                        <input type="text" value={formData.language} onChange={e => setFormData({...formData, language: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">ISBN</label>
                        <input type="text" value={formData.isbn} onChange={e => setFormData({...formData, isbn: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Published Year</label>
                        <input type="number" value={formData.published_in} onChange={e => setFormData({...formData, published_in: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Cover URL</label>
                        <input type="text" value={formData.cover_url} onChange={e => setFormData({...formData, cover_url: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="http://example.com/cover.jpg" />
                      </div>
                    </div>

                    <div className="p-4 bg-bg rounded-xl border border-border">
                      <h4 className="text-sm font-bold text-text mb-4">Advanced Storage Options</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-text3">R2 Bucket Name (optional)</label>
                          <input type="text" value={formData.bucket_name} onChange={e => setFormData({...formData, bucket_name: e.target.value})} className="w-full bg-bg2 border border-border rounded-lg px-3 py-2 text-sm text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                        </div>
                        <div className="space-y-2">
                          <label className="text-xs font-bold text-text3">Folder Path (optional)</label>
                          <input type="text" value={formData.folder_path} onChange={e => setFormData({...formData, folder_path: e.target.value})} className="w-full bg-bg2 border border-border rounded-lg px-3 py-2 text-sm text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                        </div>
                      </div>
                      <div className="flex flex-wrap gap-4">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={formData.skipR2} onChange={e => setFormData({...formData, skipR2: e.target.checked})} className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500" />
                          <span className="text-xs font-bold text-text2">Skip R2 Upload</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={formData.skipSupabase} onChange={e => setFormData({...formData, skipSupabase: e.target.checked})} className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500" />
                          <span className="text-xs font-bold text-text2">Skip Supabase</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input type="checkbox" checked={formData.skipQdrant} onChange={e => setFormData({...formData, skipQdrant: e.target.checked})} className="w-4 h-4 rounded text-purple-600 focus:ring-purple-500" />
                          <span className="text-xs font-bold text-text2">Skip Qdrant</span>
                        </label>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-text2">PDF File *</label>
                      <div className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-bg hover:bg-bg/80 transition-all cursor-pointer relative">
                        <input type="file" accept="application/pdf" onChange={e => setPdfFile(e.target.files[0])} className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" />
                        <div className="flex flex-col items-center justify-center pointer-events-none">
                          <Plus className="w-8 h-8 text-purple-500 mb-2" />
                          <p className="text-sm font-bold text-text">
                            {pdfFile ? pdfFile.name : 'Click or drag to upload PDF'}
                          </p>
                          <p className="text-xs text-text3 mt-1">PDF format only</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end pt-4 border-t border-border">
                      <button type="submit" disabled={isSubmitting} className={`px-8 py-3 bg-purple-600 text-white rounded-xl font-bold transition-all ${isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-purple-700 shadow-lg shadow-purple-500/20'}`}>
                        {isSubmitting ? 'Ingesting...' : 'Ingest Book'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}

          {activeTab === 'paths' && (
            <div className="bg-bg2 rounded-2xl border border-border p-8">
              {!isAddingPath ? (
                <div className="text-center">
                  <div className="w-20 h-20 bg-accent-soft rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <BookOpen className="w-10 h-10 text-purple-600" />
                  </div>
                  <h3 className="text-2xl font-syne font-bold text-text mb-2">Learning Path Management</h3>
                  <p className="text-text3 max-w-md mx-auto mb-8">
                    Create custom sectioned learning paths and organize books into specific learning milestones.
                  </p>
                  <button onClick={() => setIsAddingPath(true)} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all">
                    Create Learning Path
                  </button>
                </div>
              ) : (
                <div className="max-w-4xl mx-auto relative">
                  {isSubmitting && (
                    <div className="absolute inset-0 bg-bg2/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-2xl min-h-[400px]">
                      <div className="w-16 h-16 border-4 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mb-4"></div>
                      <h4 className="text-xl font-syne font-bold text-text mb-2">Creating Learning Path...</h4>
                      <p className="text-text3 text-sm text-center max-w-sm">
                        Saving path details, difficulty level, and structuring section milestones.
                      </p>
                    </div>
                  )}

                  {pathSubmitMessage && (
                    <div className="absolute inset-0 bg-bg2/95 backdrop-blur-md z-50 flex flex-col items-center justify-center rounded-2xl p-8 min-h-[400px]">
                      <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6">
                        {pathSubmitMessage.type === 'success' ? (
                          <CheckCircle className="w-20 h-20 text-green-500 animate-bounce" />
                        ) : (
                          <XCircle className="w-20 h-20 text-red-500 animate-pulse" />
                        )}
                      </div>
                      <h4 className="text-2xl font-syne font-bold text-text mb-2">
                        {pathSubmitMessage.type === 'success' ? 'Creation Successful!' : 'Creation Failed'}
                      </h4>
                      <p className="text-text3 text-center max-w-md mb-8 font-medium">
                        {pathSubmitMessage.text}
                      </p>
                      <button onClick={() => setPathSubmitMessage(null)} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">
                        {pathSubmitMessage.type === 'success' ? 'Create Another Path' : 'Try Again'}
                      </button>
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-8">
                    <h3 className="text-2xl font-syne font-bold text-text">Create Learning Path</h3>
                    <button onClick={() => setIsAddingPath(false)} className="text-text3 hover:text-text font-bold">
                      Back to Management
                    </button>
                  </div>

                  <form onSubmit={handleCreatePath} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Path Title *</label>
                        <input required type="text" value={pathFormData.title} onChange={e => setPathFormData({...pathFormData, title: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="e.g. Introduction to Calculus" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Difficulty Level</label>
                        <select value={pathFormData.difficulty_level} onChange={e => setPathFormData({...pathFormData, difficulty_level: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all">
                          <option value="beginner">Beginner</option>
                          <option value="intermediate">Intermediate</option>
                          <option value="advanced">Advanced</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Target Interests (comma separated)</label>
                        <input type="text" value={pathFormData.target_interests} onChange={e => setPathFormData({...pathFormData, target_interests: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="e.g. Mathematics, Engineering" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Tags (comma separated)</label>
                        <input type="text" value={pathFormData.tags} onChange={e => setPathFormData({...pathFormData, tags: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="e.g. Calculus, Math" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Cover URL</label>
                        <input type="text" value={pathFormData.cover_url} onChange={e => setPathFormData({...pathFormData, cover_url: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" placeholder="http://example.com/cover.jpg" />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-bold text-text2">Description</label>
                      <textarea rows="3" value={pathFormData.description} onChange={e => setPathFormData({...pathFormData, description: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all resize-none" placeholder="Enter path summary"></textarea>
                    </div>

                    <div className="space-y-6">
                      <div className="flex items-center justify-between border-b border-border pb-4">
                        <h4 className="text-lg font-bold text-text">Path Sections</h4>
                        <button type="button" onClick={addSectionSlot} className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 text-white rounded-xl text-xs font-bold hover:bg-purple-700 transition-all shadow-md shadow-purple-500/10">
                          <Plus className="w-3.5 h-3.5" /> Add Section
                        </button>
                      </div>

                      {sections.length === 0 ? (
                        <p className="text-sm text-text3 text-center py-8 bg-bg rounded-xl border border-dashed border-border">No sections created yet. Click "Add Section" to begin.</p>
                      ) : (
                        <div className="space-y-6">
                          {sections.map((section, sIdx) => (
                            <div key={sIdx} className="p-6 bg-bg rounded-2xl border border-border relative space-y-4">
                              <button type="button" onClick={() => removeSectionSlot(sIdx)} className="absolute top-4 right-4 text-text3 hover:text-red-500 text-xs font-bold">Remove Section</button>
                              
                              <div className="space-y-2 max-w-md">
                                <label className="text-xs font-bold text-text3">Section {sIdx + 1} Title *</label>
                                <input required type="text" value={section.title} onChange={e => handleSectionTitleChange(sIdx, e.target.value)} className="w-full bg-bg2 border border-border rounded-lg px-3 py-2 text-sm text-text focus:ring-2 focus:ring-purple-500/20 outline-none" placeholder="e.g. Basic Concepts" />
                              </div>

                              <div className="space-y-3">
                                <div className="flex items-center justify-between border-t border-border/50 pt-3">
                                  <h5 className="text-xs font-bold text-text2">Books in this Section</h5>
                                  <button type="button" onClick={() => addBookToSection(sIdx)} className="flex items-center gap-1 px-2.5 py-1 bg-purple-600/10 text-purple-600 rounded-lg text-[10px] font-bold hover:bg-purple-600/20 transition-all">
                                    <Plus className="w-3 h-3" /> Add Book
                                  </button>
                                </div>

                                {section.books.length === 0 ? (
                                  <p className="text-xs text-text3 py-2">No books added to this section.</p>
                                ) : (
                                  <div className="space-y-3">
                                    {section.books.map((b, bIdx) => (
                                      <div key={bIdx} className="flex items-center gap-3 bg-bg2/50 p-3 rounded-xl border border-border/50">
                                        <div className="flex-1">
                                          <select required value={b.book_id} onChange={e => handleSectionBookChange(sIdx, bIdx, e.target.value)} className="w-full bg-bg border border-border rounded-lg px-3 py-2 text-sm text-text focus:ring-2 focus:ring-purple-500/20 outline-none">
                                            <option value="">Select Book</option>
                                            {booksList.map(item => (
                                              <option key={item.id} value={item.id}>{item.title} by {item.author}</option>
                                            ))}
                                          </select>
                                        </div>
                                        <button type="button" onClick={() => removeBookFromSection(sIdx, bIdx)} className="text-xs text-text3 hover:text-red-500 font-bold px-2">Remove</button>
                                      </div>
                                    ))}
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="flex justify-end pt-4 border-t border-border">
                      <button type="submit" disabled={isSubmitting} className={`px-8 py-3 bg-purple-600 text-white rounded-xl font-bold transition-all ${isSubmitting ? 'opacity-50 cursor-not-allowed' : 'hover:bg-purple-700 shadow-lg shadow-purple-500/20'}`}>
                        {isSubmitting ? 'Creating...' : 'Create Path'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
