import { useState, useEffect, useRef } from 'react';
import { apiFetch, toAbsoluteUrl } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { 
  Users, 
  LayoutDashboard, 
  BarChart3, 
  Settings, 
  Plus, 
  Search,
  Sun,
  Moon,
  MoreVertical,
  CheckCircle,
  XCircle,
  ShieldCheck,
  TrendingUp,
  BookMarked,
  BookOpen,
  Activity,
  Database,
  Cpu,
  HardDrive,
  Clock,
  AlertTriangle,
  Globe,
  Lock,
  Palette,
  Bot,
  Save,
  RefreshCw,
  Key,
  ArrowLeft,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Camera,
  MessageCircle,
  Eye
} from 'lucide-react';
import LearningPathPage from './LearningPathPage';
import BookInfoPage from './BookInfoPage';
import AdminCommunity from './AdminCommunity';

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

function formatUptime(seconds) {
  const d = Math.floor(seconds / 86400);
  const h = Math.floor((seconds % 86400) / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const parts = [];
  if (d > 0) parts.push(`${d}d`);
  if (h > 0) parts.push(`${h}h`);
  parts.push(`${m}m`);
  return parts.join(' ');
}

const AdminPage = ({ onNavigate, onPathSelect, isDarkMode, onThemeToggle }) => {
  const { user, logout } = useAuth();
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

  const [settings, setSettings] = useState({
    general: { platform_name: 'Synapse', support_email: '', registration_open: true, maintenance_mode: false },
    ai: { model: 'llama-3.3-70b-versatile', temperature: 0.7, max_tokens: 4096, provider: 'groq' },
    gamification: { xp_per_page: 5, daily_xp_cap: 500, streak_bonus_3day: 1.2, streak_bonus_7day: 1.5, quiz_xp_tiers: [25, 15, 10, 5] },
    security: { signup_open: true, blocked_email_domains: [] },
    appearance: { primary_color: '#667eea', logo_url: null }
  });
  const [activeSettingsSection, setActiveSettingsSection] = useState('general');
  const [settingsSaving, setSettingsSaving] = useState(false);

  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);

  const handleDeleteUserConfirm = async () => {
    if (userToDelete) {
      try {
        const res = await apiFetch(`/api/admin/users/${userToDelete.id}`, { method: 'DELETE' });
        if (res.ok) {
          setAllUsersData(prev => prev.filter(u => u.id !== userToDelete.id));
          alert('User deleted successfully');
          setUserToDelete(null);
        } else {
          alert('Failed to delete user');
        }
      } catch (err) {
        console.error(err);
        alert('Error deleting user');
      }
    }
  };

  const handleDeleteUser = (userId, userName) => {
    setUserToDelete({ id: userId, name: userName });
  };

  const handleBlockUser = async (userId, currentlyBlocked) => {
    try {
      const res = await apiFetch(`/api/admin/users/${userId}/block`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ blocked: !currentlyBlocked })
      });
      if (res.ok) {
        setAllUsersData(prev => prev.map(u => u.id === userId ? { ...u, blocked: !currentlyBlocked } : u));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleEditUser = (user) => {
    setUserToEdit(user);
  };

  const handleSaveUserEdit = async () => {
    if (!userToEdit) return;
    try {
      const res = await apiFetch(`/api/admin/users/${userToEdit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: userToEdit.full_name,
          level: userToEdit.level,
          xp_points: userToEdit.xp_points
        })
      });
      if (res.ok) {
        // Update local state without re-fetching everything
        setAllUsersData(prev => prev.map(u => u.id === userToEdit.id ? { ...u, ...userToEdit } : u));
        alert('User updated successfully');
        setUserToEdit(null);
      } else {
        alert('Failed to update user');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating user');
    }
  };

  const [bookToDelete, setBookToDelete] = useState(null);
  const [bookToEdit, setBookToEdit] = useState(null);

  const handleDeleteBookConfirm = async () => {
    if (bookToDelete) {
      try {
        const res = await apiFetch(`/api/admin/books/${bookToDelete.id}`, { method: 'DELETE' });
        if (res.ok) {
          setAllBooksData(prev => prev.filter(b => b.id !== bookToDelete.id));
          alert('Book deleted successfully');
          setBookToDelete(null);
        } else {
          alert('Failed to delete book');
        }
      } catch (err) {
        console.error(err);
        alert('Error deleting book');
      }
    }
  };

  const [pathToDelete, setPathToDelete] = useState(null);

  const handleDeletePathConfirm = async () => {
    if (pathToDelete) {
      try {
        const res = await apiFetch(`/api/admin/learning-paths/${pathToDelete.id}`, { method: 'DELETE' });
        if (res.ok) {
          setAllLearningPathsData(prev => prev.filter(p => p.id !== pathToDelete.id));
          alert('Learning Path deleted successfully');
          setPathToDelete(null);
        } else {
          alert('Failed to delete learning path');
        }
      } catch (err) {
        console.error(err);
        alert('Error deleting learning path');
      }
    }
  };

  const handleSaveBookEdit = async () => {
    if (!bookToEdit) return;
    try {
      const genresArray = typeof bookToEdit.genres === 'string' ? bookToEdit.genres.split(',').map(s => s.trim()).filter(Boolean) : bookToEdit.genres;
      const tagsArray = typeof bookToEdit.tags === 'string' ? bookToEdit.tags.split(',').map(s => s.trim()).filter(Boolean) : bookToEdit.tags;

      const res = await apiFetch(`/api/admin/books/${bookToEdit.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: bookToEdit.title,
          author: bookToEdit.author,
          description: bookToEdit.description,
          genres: genresArray,
          tags: tagsArray,
          isbn: bookToEdit.isbn,
          cover_url: bookToEdit.cover_url
        })
      });
      if (res.ok) {
        setAllBooksData(prev => prev.map(b => b.id === bookToEdit.id ? { ...b, ...bookToEdit } : b));
        alert('Book updated successfully');
        setBookToEdit(null);
      } else {
        alert('Failed to update book');
      }
    } catch (err) {
      console.error(err);
      alert('Error updating book');
    }
  };

  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const adminAvatarInputRef = useRef(null);
  const [newUserAvatarFile, setNewUserAvatarFile] = useState(null);
  const [isUploadingUserAvatar, setIsUploadingUserAvatar] = useState(false);
  const [newUserFormData, setNewUserFormData] = useState({
    email: '',
    username: '',
    full_name: '',
    avatar_url: '',
    bio: '',
    phone: ''
  });

  const [searchQuery, setSearchQuery] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [bookSearchQuery, setBookSearchQuery] = useState('');

  const [dashboardStats, setDashboardStats] = useState({
    users: 0,
    usersChange: '+0%',
    books: 0,
    learningPaths: 0,
    dailyVisits: 0,
    dailyVisitsChange: '+0%'
  });
  const [allUsersData, setAllUsersData] = useState([]);
  const [allBooksData, setAllBooksData] = useState([]);
  const [allLearningPathsData, setAllLearningPathsData] = useState([]);
  const [healthStats, setHealthStats] = useState({ database: 'Healthy', databaseLatency: '—', groq: 'Healthy', groqLatency: '—', openrouter: 'Healthy', openrouterLatency: '—', storage: 'Healthy', storageLatency: '—', qdrant: 'Healthy', qdrantLatency: '—' });
  const [traffic, setTraffic] = useState({ requestsPerMin: 0 });
  const [logs, setLogs] = useState([]);
  const [visibleLogs, setVisibleLogs] = useState(10);
  const [analytics, setAnalytics] = useState({ userGrowth: null, readingActivity: null, quizDistribution: null, funnel: null, levelDistribution: null });
  const [analyticsSummary, setAnalyticsSummary] = useState(null);
  const [insights, setInsights] = useState(null);
  const [carouselIndex, setCarouselIndex] = useState(0);
  const [visibleBooks, setVisibleBooks] = useState(20);

  useEffect(() => {
    apiFetch('/api/admin/stats')
      .then(res => res.json())
      .then(data => {
        setDashboardStats({
          users: data.users || 0,
          usersChange: data.usersChange || '+0%',
          books: data.books || 0,
          learningPaths: data.learningPaths || 0,
          dailyVisits: data.dailyVisits || 0,
          dailyVisitsChange: data.dailyVisitsChange || '+0%'
        });
      })
      .catch(err => console.error('Error fetching admin stats:', err));

    apiFetch('/api/admin/users')
      .then(res => res.json())
      .then(data => {
        setAllUsersData(data.users || []);
      })
      .catch(err => console.error('Error fetching admin users:', err));

    apiFetch('/api/admin/health')
      .then(res => res.json())
      .then(data => setHealthStats(data))
      .catch(err => console.error('Error fetching admin health:', err));

    apiFetch('/api/admin/traffic')
      .then(res => res.json())
      .then(data => setTraffic(data))
      .catch(() => {});

    apiFetch('/api/admin/logs')
      .then(res => res.json())
      .then(data => { setLogs(data); setVisibleLogs(10); })
      .catch(() => {});

    apiFetch('/api/admin/books')
      .then(res => res.json())
      .then(data => setAllBooksData(data.books || []))
      .catch(err => console.error('Error fetching admin books:', err));

    apiFetch('/api/admin/learning-paths')
      .then(res => res.json())
      .then(data => setAllLearningPathsData(data.learningPaths || []))
      .catch(err => console.error('Error fetching learning paths:', err));

    apiFetch('/api/admin/analytics/user-growth').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, userGrowth: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/reading-activity').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, readingActivity: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/quiz-distribution').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, quizDistribution: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/funnel').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, funnel: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/level-distribution').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, levelDistribution: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/summary').then(r => r.json()).then(d => setAnalyticsSummary(d)).catch(() => {});
    apiFetch('/api/admin/analytics/insights').then(r => r.json()).then(d => setInsights(d)).catch(() => {});
    apiFetch('/api/admin/settings').then(r => r.json()).then(d => {
      if (d && !d.error) setSettings(d);
    }).catch(() => {});
  }, []);

  const [submitMessage, setSubmitMessage] = useState(null);

  const [previewPathId, setPreviewPathId] = useState(null);
  const [previewBookId, setPreviewBookId] = useState(null);

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setIsAddingBook(false);
    setIsAddingPath(false);
    setPreviewPathId(null);
    setPreviewBookId(null);
  };

  const handleSaveSettings = async () => {
    setSettingsSaving(true);
    try {
      const res = await apiFetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings)
      });
      if (res.ok) alert('Settings saved successfully.');
      else alert('Failed to save settings.');
    } catch (err) {
      console.error(err);
      alert('Error saving settings.');
    } finally {
      setSettingsSaving(false);
    }
  };

  const updateSetting = (section, field, value) => {
    setSettings(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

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
      const response = await apiFetch('/api/admin/ingest-book', {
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
    setSections([...sections, { title: '', description: '', books: [] }]);
  };
  const removeSectionSlot = (index) => {
    setSections(sections.filter((_, i) => i !== index));
  };
  const handleSectionTitleChange = (index, title) => {
    const updated = [...sections];
    updated[index].title = title;
    setSections(updated);
  };
  const handleSectionDescriptionChange = (index, description) => {
    const updated = [...sections];
    updated[index].description = description;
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
      apiFetch('/api/admin/books')
        .then(res => res.json())
        .then(data => setBooksList(data.books || []))
        .catch(err => console.error(err));
    }
  }, [activeTab]);

  const [editingPathId, setEditingPathId] = useState(null);

  const handleCreatePath = async (e) => {
    e.preventDefault();

    setIsSubmitting(true);
    setPathSubmitMessage(null);

    const cleanedSections = sections.map(s => ({
      title: s.title,
      description: s.description,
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

    const endpoint = editingPathId 
      ? `/api/admin/learning-path/${editingPathId}`
      : '/api/admin/learning-path';
    const method = editingPathId ? 'PUT' : 'POST';

    try {
      const response = await apiFetch(endpoint, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: pathFormData.title,
          description: pathFormData.description,
          difficulty_level: pathFormData.difficulty_level,
          target_interests: targetInterestsArray,
          tags: tagsArray,
          cover_url: pathFormData.cover_url || null,
          sections: cleanedSections
        })
      });

      const result = await response.json();

      if (response.ok) {
        if (!editingPathId) {
          setPathFormData({
            title: '', description: '', difficulty_level: 'beginner',
            target_interests: '', tags: '', cover_url: ''
          });
          setSections([]);
        }
        // Refresh paths list and close form
        apiFetch('/api/admin/learning-paths')
          .then(res => res.json())
          .then(data => {
            setAllLearningPathsData(data.learningPaths || []);
            setIsAddingPath(false);
            setEditingPathId(null);
          })
          .catch(console.error);
      } else {
        setPathSubmitMessage({ type: 'error', text: result.error || 'Failed to save path' });
      }
    } catch (err) {
      setPathSubmitMessage({ type: 'error', text: err.message });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditPathClick = async (pathId) => {
    try {
      const res = await apiFetch(`/api/admin/learning-path/${pathId}`);
      const data = await res.json();
      if (res.ok) {
        const { path, sections, books } = data;
        setPathFormData({
          title: path.title || '',
          description: path.description || '',
          difficulty_level: path.difficulty_level || 'beginner',
          target_interests: path.target_interests ? path.target_interests.join(', ') : '',
          tags: path.tags ? path.tags.join(', ') : '',
          cover_url: path.cover_url || ''
        });
        
        // Reconstruct sections array for the UI
        const sectionsUI = (sections || []).map(sec => ({
          title: sec.title || '',
          description: sec.description || '',
          books: books.filter(b => b.section === sec.position).map(b => ({ book_id: b.books.id }))
        }));
        
        // Handle legacy paths without explicit sections
        if (sectionsUI.length === 0 && books && books.length > 0) {
           sectionsUI.push({
             title: 'General',
             description: '',
             books: books.map(b => ({ book_id: b.books.id }))
           });
        }
        
        setSections(sectionsUI);
        setEditingPathId(pathId);
        setIsAddingPath(true);
      } else {
        alert('Failed to fetch path data');
      }
    } catch (err) {
      console.error(err);
      alert('Error fetching path details');
    }
  };

  const stats = [
    { label: 'Total Users', value: dashboardStats.users.toLocaleString(), change: dashboardStats.usersChange, icon: Users, color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Books in Database', value: dashboardStats.books.toLocaleString(), icon: BookOpen, color: 'text-purple-600', bg: 'bg-purple-500/10' },
    { label: 'Learning Paths', value: dashboardStats.learningPaths.toLocaleString(), icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-500/10' },
    { label: 'Daily Visits', value: dashboardStats.dailyVisits.toLocaleString(), change: dashboardStats.dailyVisitsChange, icon: Activity, color: 'text-green-600', bg: 'bg-green-500/10' },
  ];

  const allUsers = allUsersData.map((u, i) => ({
    id: u.id,
    username: u.email.split('@')[0],
    full_name: u.full_name || 'N/A',
    email: u.email,
    level: u.level || 1,
    xp_points: u.xp_points || 0,
    provider: u.provider || 'email',
    blocked: u.blocked || false,
    created_at: u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A',
    role: 'Student',
    status: 'Active',
    avatar_url: u.avatar_url
  }));

  const recentUsers = allUsers.slice(0, 4);

  const filteredUsers = allUsers.filter(u => {
    const term = searchQuery.toLowerCase();
    const matchSearch = (u.username && u.username.toLowerCase().includes(term)) || 
                        (u.email && u.email.toLowerCase().includes(term));
    const matchLevel = filterLevel ? (u.level || 1).toString() === filterLevel : true;
    const matchYear = filterYear ? (u.created_at !== 'N/A' && new Date(u.created_at).getFullYear().toString() === filterYear) : true;
    return matchSearch && matchLevel && matchYear;
  });

  const allBooks = allBooksData.map(b => ({
    id: b.id,
    title: b.title,
    author: b.author,
    category: Array.isArray(b.genres) && b.genres.length > 0 ? b.genres[0] : 'General',
    date: b.created_at ? new Date(b.created_at).toLocaleDateString() : 'N/A',
    cover: b.cover_url,
    cover_url: b.cover_url
  }));

  const learningPaths = allLearningPathsData.map(p => ({
    id: p.id,
    title: p.title,
    progress: p.progress || 0,
    lessons: p.sections || 0,
    cover: p.cover_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png'
  }));

  const healthData = {
    services: [
      { name: 'Primary Database', status: healthStats.database, latency: healthStats.databaseLatency, usage: '—', icon: Database, color: 'text-green-500', bg: 'bg-green-500/10' },
      { name: 'Groq (Primary AI)', status: healthStats.groq, latency: healthStats.groqLatency, usage: '—', icon: Cpu, color: 'text-blue-500', bg: 'bg-blue-500/10' },
      { name: 'OpenRouter (Fallback AI)', status: healthStats.openrouter, latency: healthStats.openrouterLatency, usage: '—', icon: Cpu, color: 'text-indigo-500', bg: 'bg-indigo-500/10' },
      { name: 'Cloud Storage (R2)', status: healthStats.storage, latency: healthStats.storageLatency, usage: '—', icon: HardDrive, color: 'text-orange-500', bg: 'bg-orange-500/10' },
      { name: 'Vector DB (Qdrant)', status: healthStats.qdrant, latency: healthStats.qdrantLatency, usage: '—', icon: Activity, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    ],
    logs: logs.length > 0 ? logs : []
  };

  return (
    <>
    <div className="flex h-screen overflow-hidden bg-bg font-inter antialiased transition-colors duration-300">
      {/* Sidebar */}
      <aside className="w-64 bg-bg2 border-r border-border flex flex-col flex-shrink-0">
        <div className="h-20 flex items-center px-6 border-b border-border">
          <div onClick={() => handleTabChange('dashboard')} className="flex items-center gap-2 cursor-pointer group">
            <ShieldCheck className="w-8 h-8 text-purple-600" />
            <span className="text-xl font-display font-bold text-text">Admin Panel</span>
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          <SidebarItem id="dashboard" label="Dashboard" icon={LayoutDashboard} activeTab={activeTab} setActiveTab={handleTabChange} />
          <SidebarItem id="users" label="Users" icon={Users} activeTab={activeTab} setActiveTab={handleTabChange} />
          <SidebarItem id="books" label="Books" icon={BookMarked} activeTab={activeTab} setActiveTab={handleTabChange} />
          <SidebarItem id="paths" label="Learning Paths" icon={BookOpen} activeTab={activeTab} setActiveTab={handleTabChange} />
          <SidebarItem id="analytics" label="Analytics" icon={BarChart3} activeTab={activeTab} setActiveTab={handleTabChange} />
          <SidebarItem id="community" label="Community" icon={MessageCircle} activeTab={activeTab} setActiveTab={handleTabChange} />
          <SidebarItem id="health" label="System Health" icon={Activity} activeTab={activeTab} setActiveTab={handleTabChange} />
          <div className="pt-4 border-t border-border mt-4 flex flex-col gap-2">
            <SidebarItem id="settings" label="Settings" icon={Settings} activeTab={activeTab} setActiveTab={handleTabChange} />
            <button
              onClick={() => onNavigate('Dashboard')}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-text2 hover:bg-bg hover:text-text font-medium cursor-pointer"
            >
              <Eye className="w-5 h-5 shrink-0 text-accent" />
              <span>View as User</span>
            </button>
          </div>
        </nav>

        <div className="p-4 border-t border-border">
          <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-bg transition-all cursor-pointer">
            {user?.avatar_url ? (
              <img src={toAbsoluteUrl(user.avatar_url)} alt={user?.full_name || user?.email} className="w-10 h-10 rounded-full border-2 border-purple-500/20 object-cover" />
            ) : (
              <div className="w-10 h-10 rounded-full border-2 border-purple-500/20 bg-purple-500/10 flex items-center justify-center">
                <span className="text-purple-600 font-bold text-lg uppercase">{user?.full_name?.[0] || user?.email?.[0] || 'A'}</span>
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="text-text font-bold text-sm truncate">{user?.full_name || user?.email || 'Admin User'}</p>
              <p className="text-text3 text-[10px] uppercase tracking-wider font-bold">{user?.role || 'Admin'}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {previewPathId ? (
          <div className="flex-1 overflow-y-auto">
            <LearningPathPage pathId={previewPathId} onBack={() => setPreviewPathId(null)} onBookSelect={(bookId) => setPreviewBookId(bookId)} />
          </div>
        ) : previewBookId ? (
          <div className="flex-1 overflow-y-auto">
            <BookInfoPage bookId={previewBookId} onBack={() => setPreviewBookId(null)} />
          </div>
        ) : (
          <>
        {/* Header */}
        <header className="h-20 bg-bg2/80 backdrop-blur-md border-b border-border flex items-center justify-between px-8 sticky top-0 z-40">
          <h1 className="text-2xl font-display font-bold text-text capitalize">
            {activeTab === 'dashboard' ? 'Overview' : activeTab.replace('-', ' ')}
          </h1>
          
          <div className="flex items-center gap-4">
            <button 
              onClick={onThemeToggle}
              className="w-10 h-10 flex items-center justify-center text-text2 hover:bg-bg3 rounded-xl transition-all"
              title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
            >
              {isDarkMode ? <Sun className="w-5 h-5 text-orange-500" /> : <Moon className="w-5 h-5 text-accent" />}
            </button>
            <button 
              onClick={async () => { await logout(); window.location.href = '/?page=Home'; }} 
              className="px-4 py-2 flex items-center gap-2 text-sm font-bold text-red-500 hover:text-white hover:bg-red-500 rounded-xl transition-all border border-red-500/20"
            >
              <LogOut className="w-4 h-4" />
              Logout
            </button>
          </div>
        </header>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-8 space-y-8">
          
          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <>
              {/* Stats Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat, idx) => (
                  <div key={idx} className="bg-bg2 p-6 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all group">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                        <stat.icon className={`w-6 h-6 ${stat.color}`} />
                      </div>
                      {stat.change && (
                        <span className="text-[10px] font-bold text-green-500 bg-green-500/10 px-2 py-1 rounded-lg">
                          {stat.change}
                        </span>
                      )}
                    </div>
                    <p className="text-text3 text-sm font-medium mb-1">{stat.label}</p>
                    <h3 className="text-2xl font-bold text-text">{stat.value}</h3>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Recent Users Table */}
                <div className="lg:col-span-2 bg-bg2 rounded-2xl border border-border overflow-hidden">
                  <div className="p-6 border-b border-border flex items-center justify-between">
                    <h3 className="text-lg font-display font-bold text-text">Recent Users</h3>
                    <button onClick={() => setActiveTab('users')} className="text-sm font-bold text-purple-600 hover:text-purple-700">View All</button>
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
                                {user.avatar_url ? (
                                  <img src={user.avatar_url} className="w-8 h-8 rounded-full object-cover" alt="" />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white text-xs font-bold uppercase shrink-0">
                                    {user.full_name?.[0] || user.email?.[0] || '?'}
                                  </div>
                                )}
                                <div>
                                  <p className="text-sm font-bold text-text">{user.username}</p>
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
                    <h3 className="text-lg font-display font-bold text-text mb-6">Quick Actions</h3>
                    <div className="grid grid-cols-1 gap-3">
                      <button onClick={() => { setActiveTab('books'); setIsAddingBook(true); }} className="flex items-center gap-3 p-4 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">
                        <Plus className="w-5 h-5" />
                        Add New Book
                      </button>
                      <button onClick={() => { setActiveTab('paths'); setIsAddingPath(true); }} className="flex items-center gap-3 p-4 bg-bg border border-border text-text font-bold rounded-xl hover:bg-bg3 transition-all">
                        <BookOpen className="w-5 h-5 text-purple-600" />
                        Add Learning Path
                      </button>
                      <button onClick={() => handleTabChange('settings')} className="flex items-center gap-3 p-4 bg-bg border border-border text-text font-bold rounded-xl hover:bg-bg3 transition-all">
                        <Settings className="w-5 h-5 text-cyan-600" />
                        System Config
                      </button>
                    </div>
                  </div>

                  {/* System Health */}
                  <div className="bg-bg2 p-6 rounded-2xl border border-border">
                    <h3 className="text-lg font-display font-bold text-text mb-4">System Health</h3>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text2">Database</span>
                        <span className={`flex items-center gap-1.5 text-xs font-bold ${healthStats.database === 'Healthy' ? 'text-green-500' : 'text-red-500'}`}>
                          {healthStats.database === 'Healthy' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />} {healthStats.database}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text2">Groq (Primary AI)</span>
                        <span className={`flex items-center gap-1.5 text-xs font-bold ${healthStats.groq === 'Healthy' ? 'text-green-500' : 'text-red-500'}`}>
                          {healthStats.groq === 'Healthy' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />} {healthStats.groq}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text2">OpenRouter (Fallback AI)</span>
                        <span className={`flex items-center gap-1.5 text-xs font-bold ${healthStats.openrouter === 'Healthy' ? 'text-green-500' : 'text-red-500'}`}>
                          {healthStats.openrouter === 'Healthy' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />} {healthStats.openrouter}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text2">Storage (R2)</span>
                        <span className={`flex items-center gap-1.5 text-xs font-bold ${healthStats.storage === 'Healthy' ? 'text-green-500' : 'text-orange-500'}`}>
                          {healthStats.storage === 'Healthy' ? <CheckCircle className="w-3.5 h-3.5" /> : <TrendingUp className="w-3.5 h-3.5" />} {healthStats.storage}
                        </span>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-text2">Vector DB (Qdrant)</span>
                        <span className={`flex items-center gap-1.5 text-xs font-bold ${healthStats.qdrant === 'Healthy' ? 'text-green-500' : 'text-red-500'}`}>
                          {healthStats.qdrant === 'Healthy' ? <CheckCircle className="w-3.5 h-3.5" /> : <AlertTriangle className="w-3.5 h-3.5" />} {healthStats.qdrant}
                        </span>
                      </div>
                    </div>
                    <button onClick={() => setActiveTab('health')} className="w-full mt-4 py-2 text-xs font-bold text-purple-600 border border-purple-500/20 rounded-lg hover:bg-purple-500/10 transition-all">
                      Full Health Report
                    </button>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* Users Tab */}
          {activeTab === 'users' && (
            <div className="bg-bg2 rounded-2xl border border-border overflow-hidden">
              <div className="p-6 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-display font-bold text-text">User Management</h3>
                  <p className="text-xs text-text3 mt-1">Manage platform students and administrators</p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex flex-col md:flex-row items-center gap-3">
                    <div className="relative w-full md:w-auto">
                      <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text3" />
                      <input 
                        type="text" 
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search by username or email..." 
                        className="w-full md:w-64 bg-bg border border-border rounded-xl pl-10 pr-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                      />
                    </div>
                    <div className="flex gap-2 w-full md:w-auto">
                      <input 
                        type="number"
                        placeholder="Level"
                        value={filterLevel}
                        onChange={(e) => setFilterLevel(e.target.value)}
                        className="w-full md:w-20 bg-bg border border-border rounded-xl px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                      />
                      <input 
                        type="number"
                        placeholder="Year"
                        value={filterYear}
                        onChange={(e) => setFilterYear(e.target.value)}
                        className="w-full md:w-24 bg-bg border border-border rounded-xl px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                      />
                    </div>
                  </div>
                  <button onClick={() => setIsAddUserModalOpen(true)} className="px-4 py-2 bg-purple-600 text-white rounded-xl text-sm font-bold hover:bg-purple-700 transition-all flex items-center gap-2">
                    <Plus className="w-4 h-4" /> Add User
                  </button>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left">
                  <thead className="bg-bg text-text3 text-[10px] uppercase tracking-widest font-bold">
                    <tr>
                      <th className="px-6 py-4">Username & Display Name</th>
                      <th className="px-6 py-4">Email</th>
                      <th className="px-6 py-4">Level</th>
                      <th className="px-6 py-4">Signup Method</th>
                      <th className="px-6 py-4">Status</th>
                      <th className="px-6 py-4">Joined Date</th>
                      <th className="px-6 py-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {filteredUsers.map((user, idx) => (
                      <tr key={idx} className="hover:bg-bg/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            {user.avatar_url ? (
                              <img src={user.avatar_url} className="w-10 h-10 rounded-full border border-border object-cover" alt="" />
                            ) : (
                              <div className="w-10 h-10 rounded-full border border-border bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white text-sm font-bold uppercase shrink-0">
                                {user.full_name?.[0] || user.email?.[0] || '?'}
                              </div>
                            )}
                            <div>
                              <p className="text-sm font-bold text-text">{user.username}</p>
                              <p className="text-xs text-text3">{user.full_name}</p>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className="text-sm text-text">{user.email}</span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-text font-medium border border-border px-2 rounded bg-bg">{user.level}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            user.provider === 'google' ? 'bg-blue-500/10 text-blue-600' :
                            user.provider === 'github' ? 'bg-gray-500/10 text-gray-600 dark:text-gray-400' :
                            'bg-green-500/10 text-green-600'
                          }`}>
                            {user.provider === 'google' ? 'Google' :
                             user.provider === 'github' ? 'GitHub' :
                             'Email'}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                            user.blocked ? 'bg-red-500/10 text-red-600' : 'bg-green-500/10 text-green-600'
                          }`}>
                            {user.blocked ? 'Blocked' : 'Active'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-sm text-text3">{user.created_at}</td>
                        <td className="px-6 py-4 text-right space-x-2">
                          <button onClick={() => handleBlockUser(user.id, user.blocked)} className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                            user.blocked
                              ? 'bg-green-500/10 text-green-600 hover:bg-green-500/20'
                              : 'bg-red-500/10 text-red-600 hover:bg-red-500/20'
                          }`}>
                            {user.blocked ? 'Unblock' : 'Block'}
                          </button>
                          <button onClick={() => handleEditUser(user)} className="px-3 py-1.5 bg-bg border border-border text-text2 text-xs font-bold rounded-lg hover:bg-bg3 transition-all">Edit</button>
                          <button onClick={() => handleDeleteUser(user.id, user.username)} className="px-3 py-1.5 bg-red-500/10 text-red-600 text-xs font-bold rounded-lg hover:bg-red-500/20 transition-all">Delete</button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* Books Tab */}
          {activeTab === 'books' && (
            <>
              {!isAddingBook ? (
                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <h3 className="text-2xl font-display font-bold text-text">Library Catalog</h3>
                      <p className="text-text3 text-sm mt-1">Manage and organize available learning resources</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text3" />
                        <input
                          type="text"
                          placeholder="Search books..."
                          value={bookSearchQuery}
                          onChange={e => setBookSearchQuery(e.target.value)}
                          className="w-56 bg-bg border border-border rounded-xl pl-10 pr-4 py-3 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all"
                        />
                      </div>
                      <button onClick={() => setIsAddingBook(true)} className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all flex items-center gap-2 shadow-lg shadow-purple-500/20">
                        <Plus className="w-5 h-5" /> Add New Book
                      </button>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                    {(bookSearchQuery
                      ? allBooks.filter(b =>
                          b.title.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                          b.author.toLowerCase().includes(bookSearchQuery.toLowerCase())
                        )
                      : allBooks
                    ).slice(0, visibleBooks).map((book) => (
                      <div key={book.id} className="bg-bg2 rounded-3xl border border-border overflow-hidden group hover:border-purple-500/30 transition-all shadow-sm cursor-pointer" onClick={() => setPreviewBookId(book.id)}>
                        <div className="aspect-[3/4] relative overflow-hidden">
                          {book.cover ? (
                            <img src={book.cover} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                          ) : (
                            <div className="w-full h-full bg-bg flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                              <BookOpen className="w-16 h-16 text-text3" />
                            </div>
                          )}
                          <div className="absolute top-4 left-4">
                            <span className="px-2.5 py-1 bg-black/50 backdrop-blur-md text-white text-[10px] font-bold rounded-lg uppercase tracking-wider">
                              {book.category}
                            </span>
                          </div>
                        </div>
                        <div className="p-6 space-y-3">
                          <h4 className="text-lg font-bold text-text line-clamp-1">{book.title}</h4>
                          <p className="text-xs text-text3 font-medium">By {book.author}</p>
                          <div className="flex items-center justify-between pt-2 border-t border-border">
                            <span className="text-[10px] text-text3 font-bold uppercase">Added {book.date}</span>
                            <div className="flex items-center gap-2">
                              <button onClick={(e) => { e.stopPropagation(); setBookToEdit(book); }} className="p-2 hover:bg-bg rounded-lg transition-all"><Settings className="w-3.5 h-3.5 text-text3" /></button>
                              <button onClick={(e) => { e.stopPropagation(); setBookToDelete({ id: book.id, title: book.title }); }} className="p-2 hover:bg-red-500/10 rounded-lg transition-all"><XCircle className="w-3.5 h-3.5 text-red-500" /></button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                  {(() => {
                    const filtered = bookSearchQuery
                      ? allBooks.filter(b =>
                          b.title.toLowerCase().includes(bookSearchQuery.toLowerCase()) ||
                          b.author.toLowerCase().includes(bookSearchQuery.toLowerCase())
                        )
                      : allBooks;
                    return filtered.length > visibleBooks ? (
                      <div className="flex justify-center pt-4">
                        <button onClick={() => setVisibleBooks(v => v + 20)} className="px-8 py-3 bg-bg2 border border-border rounded-xl font-bold text-text hover:bg-bg hover:border-purple-500/30 transition-all flex items-center gap-2">
                          <Plus className="w-4 h-4" /> Show More Books ({filtered.length - visibleBooks} remaining)
                        </button>
                      </div>
                    ) : null;
                  })()}
                </div>
              ) : (
                <div className="bg-bg2 rounded-2xl border border-border p-8">
                  <div className="max-w-4xl mx-auto relative">
                    {isSubmitting && (
                      <div className="absolute inset-0 bg-bg2/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-2xl min-h-[400px]">
                        <div className="w-16 h-16 border-4 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mb-4"></div>
                        <h4 className="text-xl font-display font-bold text-text mb-2">Ingesting Book...</h4>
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
                        <h4 className="text-2xl font-display font-bold text-text mb-2">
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
                      <div className="flex items-center gap-3">
                        <button type="button" onClick={() => setIsAddingBook(false)} className="p-2 hover:bg-bg rounded-xl transition-all text-text2 hover:text-text">
                          <ArrowLeft className="w-6 h-6" />
                        </button>
                        <h3 className="text-2xl font-display font-bold text-text">Ingest New Book</h3>
                      </div>
                      <button type="button" onClick={() => setIsAddingBook(false)} className="text-text3 hover:text-text font-bold text-sm">
                        Cancel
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
                </div>
              )}
            </>
          )}

          {/* Learning Paths Tab */}
          {activeTab === 'paths' && (
            <>
              {!isAddingPath ? (
                <div className="space-y-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <h3 className="text-2xl font-display font-bold text-text">Learning Paths</h3>
                      <p className="text-text3 text-sm mt-1">Structured curriculum for guided learning</p>
                    </div>
                    <button onClick={() => setIsAddingPath(true)} className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all flex items-center gap-2 shadow-lg shadow-purple-500/20">
                      <Plus className="w-5 h-5" /> Create Learning Path
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    {learningPaths.map((path) => (
                      <div 
                        key={path.id} 
                        className="bg-bg2 p-8 rounded-[32px] border border-border shadow-sm hover:shadow-xl transition-all group relative overflow-hidden cursor-pointer"
                        onClick={() => setPreviewPathId(path.id)}
                      >
                        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/5 rounded-full -mr-16 -mt-16 blur-2xl group-hover:bg-purple-600/10 transition-colors" />
                        <div className="relative z-10 space-y-6">
                          {path.cover ? (
                            <img src={path.cover} alt={path.title} className="w-14 h-14 rounded-2xl object-cover shadow-inner" />
                          ) : (
                            <div className="w-14 h-14 bg-accent-soft rounded-2xl flex items-center justify-center text-purple-600 shadow-inner">
                              <BookOpen className="w-7 h-7" />
                            </div>
                          )}
                          <h4 className="text-xl font-bold text-text leading-tight">{path.title}</h4>
                          <div className="space-y-3">
                            <div className="flex items-center justify-between text-xs font-bold text-text3 uppercase">
                              <span>Path Completion</span>
                              <span className="text-purple-600">{path.progress}%</span>
                            </div>
                            <div className="h-2.5 bg-bg rounded-full overflow-hidden border border-border">
                              <div className="h-full bg-purple-600 rounded-full shadow-glow" style={{ width: `${path.progress}%` }} />
                            </div>
                          </div>
                          <div className="flex items-center justify-between pt-4 border-t border-border/50">
                            <span className="text-xs font-bold text-text2">{path.lessons} Sections</span>
                            <div className="flex items-center gap-4">
                              <button onClick={(e) => { e.stopPropagation(); handleEditPathClick(path.id); }} className="text-sm font-bold text-purple-600 hover:underline">Edit</button>
                              <button onClick={(e) => { e.stopPropagation(); setPathToDelete(path); }} className="text-sm font-bold text-red-500 hover:underline">Delete</button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="bg-bg2 rounded-2xl border border-border p-8">
                  <div className="max-w-4xl mx-auto relative">
                    {isSubmitting && (
                      <div className="absolute inset-0 bg-bg2/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-2xl min-h-[400px]">
                        <div className="w-16 h-16 border-4 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mb-4"></div>
                        <h4 className="text-xl font-display font-bold text-text mb-2">Creating Learning Path...</h4>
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
                        <h4 className="text-2xl font-display font-bold text-text mb-2">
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
                      <h3 className="text-2xl font-display font-bold text-text">{editingPathId ? 'Edit' : 'Create'} Learning Path</h3>
                      <button onClick={() => {
                        setIsAddingPath(false);
                        setEditingPathId(null);
                        setPathFormData({
                          title: '', description: '', difficulty_level: 'beginner',
                          target_interests: '', tags: '', cover_url: ''
                        });
                        setSections([]);
                      }} className="text-text3 hover:text-text font-bold">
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
                                <div className="space-y-2 max-w-md">
                                  <label className="text-xs font-bold text-text3">Section {sIdx + 1} Description</label>
                                  <textarea value={section.description || ''} onChange={e => handleSectionDescriptionChange(sIdx, e.target.value)} className="w-full bg-bg2 border border-border rounded-lg px-3 py-2 text-sm text-text focus:ring-2 focus:ring-purple-500/20 outline-none resize-y min-h-[60px]" placeholder="Brief description of this section's goals"></textarea>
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
                        <button type="submit" disabled={isSubmitting} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold transition-all hover:bg-purple-700 shadow-lg shadow-purple-500/20">
                          {isSubmitting ? 'Processing...' : (editingPathId ? 'Update Path' : 'Create Path')}
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}
            </>
          )}

          {/* Analytics Tab */}
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              {/* Metric Cards Carousel */}
              {(() => {
                const cards = [
                  { label: 'Total Users', value: dashboardStats.users.toLocaleString(), sub: dashboardStats.usersChange !== '+0%' ? `${dashboardStats.usersChange} vs last month` : 'No change', icon: Users, color: 'text-blue-600', bg: 'bg-blue-500/10' },
                  { label: 'Daily Active Users', value: analyticsSummary?.dailyActive?.toLocaleString() ?? '—', sub: 'Active today', icon: Activity, color: 'text-green-600', bg: 'bg-green-500/10' },
                  { label: 'Quiz Completion Rate', value: analyticsSummary ? `${analyticsSummary.quizCompletionRate}%` : '—', sub: 'Of all registered users', icon: CheckCircle, color: 'text-purple-600', bg: 'bg-purple-500/10' },
                  { label: 'Average Quiz Score', value: analyticsSummary ? `${analyticsSummary.avgQuizScore}%` : '—', sub: 'Across all attempts', icon: BarChart3, color: 'text-orange-600', bg: 'bg-orange-500/10' },
                  { label: 'Quizzes Taken', value: analyticsSummary?.totalQuizzes?.toLocaleString() ?? '—', sub: 'Total attempts', icon: BookMarked, color: 'text-pink-600', bg: 'bg-pink-500/10' },
                  { label: 'Notes Created', value: analyticsSummary?.totalNotes?.toLocaleString() ?? '—', sub: 'User-generated notes', icon: BookOpen, color: 'text-cyan-600', bg: 'bg-cyan-500/10' },
                  { label: 'Book Engagement Rate', value: analyticsSummary ? `${analyticsSummary.bookEngagementRate}%` : '—', sub: 'Started a book', icon: TrendingUp, color: 'text-amber-600', bg: 'bg-amber-500/10' },
                ];
                const total = cards.length;
                const maxIndex = Math.max(0, total - 3);
                const idx = Math.min(carouselIndex, maxIndex);
                const hasPrev = idx > 0;
                const hasNext = idx < maxIndex;
                return (
                  <div className="relative">
                    <div className="flex items-center gap-3">
                      {hasPrev && (
                        <button onClick={() => setCarouselIndex(idx - 1)} className="flex-shrink-0 w-10 h-10 rounded-full bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-text hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all">
                          <ChevronLeft className="w-5 h-5" />
                        </button>
                      )}
                      <div className="flex-1 overflow-hidden rounded-[40px]">
                        <div
                          className="flex transition-transform duration-500 ease-out"
                          style={{ transform: `translateX(-${(idx / total) * 100}%)`, width: `calc(100% / 3 * ${total})` }}
                        >
                          {cards.map((card, i) => (
                            <div key={i} style={{ width: `${100/total}%` }} className="flex-shrink-0 px-2">
                              <div className="bg-bg2 p-8 rounded-[40px] border border-border shadow-sm h-full">
                                <div className="flex items-center gap-4 mb-6">
                                  <div className={`w-14 h-14 ${card.bg} rounded-2xl flex items-center justify-center ${card.color}`}>
                                    <card.icon className="w-8 h-8" />
                                  </div>
                                  <div>
                                    <p className="text-sm font-bold text-text3 uppercase tracking-wider">{card.label}</p>
                                    <h3 className="text-3xl font-black text-text">{card.value}</h3>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2 font-bold text-sm">
                                  <span className={card.sub.includes('%') || card.sub === 'Active today' ? 'text-green-500' : 'text-text3'}>{card.sub}</span>
                                </div>
                              </div>
                            </div>
                    ))}
                  </div>

                </div>
                      {hasNext && (
                        <button onClick={() => setCarouselIndex(idx + 1)} className="flex-shrink-0 w-10 h-10 rounded-full bg-bg2 border border-border flex items-center justify-center text-text2 hover:text-text hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all">
                          <ChevronRight className="w-5 h-5" />
                        </button>
                      )}
                    </div>
                    {/* Dots */}
                    <div className="flex justify-center gap-2 mt-6">
                      {Array.from({ length: maxIndex + 1 }).map((_, i) => (
                        <button key={i} onClick={() => setCarouselIndex(i)} className={`h-2 rounded-full transition-all duration-300 ${i === idx ? 'bg-purple-600 w-6' : 'bg-border hover:bg-text3 w-2'}`} />
                      ))}
                    </div>
                  </div>
                );
              })()}
            </div>
          )}
          {activeTab === 'analytics' && (
            <div className="space-y-8">
              {(a => {
                if (!a.userGrowth && !a.readingActivity && !a.quizDistribution && !a.funnel && !a.levelDistribution) {
                  return <div className="text-center py-16 text-text3">Loading analytics...</div>;
                }
                return (<>
                  {/* Row 1: User Growth + Reading Activity */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ChartCard title="User Growth" subtitle="New & cumulative registrations (12 weeks)">
                      <ResponsiveContainer width="100%" height={260}>
                        <LineChart data={(a.userGrowth?.labels || []).map((l, i) => ({
                          week: l,
                          'New Users': a.userGrowth?.datasets?.[0]?.data?.[i] || 0,
                          'Cumulative': a.userGrowth?.datasets?.[1]?.data?.[i] || 0
                        }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="newUsersGrad" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#7c6dfa" />
                              <stop offset="100%" stopColor="#a78bfa" />
                            </linearGradient>
                            <linearGradient id="cumulativeGrad" x1="0" y1="0" x2="1" y2="0">
                              <stop offset="0%" stopColor="#2563eb" />
                              <stop offset="100%" stopColor="#60a5fa" />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} />
                          <XAxis dataKey="week" tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                          <Tooltip content={<CustomTooltip />} />
                          <Line type="monotone" dataKey="New Users" stroke="url(#newUsersGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#7c6dfa', stroke: '#fff', strokeWidth: 2 }} />
                          <Line type="monotone" dataKey="Cumulative" stroke="url(#cumulativeGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#2563eb', stroke: '#fff', strokeWidth: 2 }} />
                        </LineChart>
                      </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="Reading Activity" subtitle="Daily active readers (30 days)">
                      <ResponsiveContainer width="100%" height={260}>
                        <AreaChart data={(a.readingActivity?.labels || []).map((l, i) => ({
                          date: l,
                          'Daily Active Users': a.readingActivity?.datasets?.[0]?.data?.[i] || 0
                        }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="areaGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#10b981" stopOpacity={0.35} />
                              <stop offset="100%" stopColor="#10b981" stopOpacity={0.02} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} />
                          <XAxis dataKey="date" tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} interval="preserveStartEnd" />
                          <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                          <Tooltip content={<CustomTooltip />} />
                          <Area type="monotone" dataKey="Daily Active Users" stroke="#10b981" fill="url(#areaGrad)" strokeWidth={2.5} dot={false} activeDot={{ r: 4, fill: '#10b981', stroke: '#fff', strokeWidth: 2 }} />
                        </AreaChart>
                      </ResponsiveContainer>
                    </ChartCard>
                  </div>

                  {/* Row 2: Quiz Distribution + Level Distribution */}
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <ChartCard title="Quiz Score Distribution" subtitle="Score % by difficulty">
                      <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={(a.quizDistribution?.labels || []).map((l, i) => ({
                          range: l,
                          Easy: a.quizDistribution?.datasets?.[0]?.data?.[i] || 0,
                          Medium: a.quizDistribution?.datasets?.[1]?.data?.[i] || 0,
                          Hard: a.quizDistribution?.datasets?.[2]?.data?.[i] || 0
                        }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                          <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} vertical={false} />
                          <XAxis dataKey="range" tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                          <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="Easy" fill="#10b981" radius={[6,6,0,0]} maxBarSize={32} isAnimationActive={true} animationDuration={600} animationEasing="ease-out" />
                          <Bar dataKey="Medium" fill="#7c6dfa" radius={[6,6,0,0]} maxBarSize={32} isAnimationActive={true} animationDuration={600} animationEasing="ease-out" />
                          <Bar dataKey="Hard" fill="#ef4444" radius={[6,6,0,0]} maxBarSize={32} isAnimationActive={true} animationDuration={600} animationEasing="ease-out" />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartCard>

                    <ChartCard title="Level Distribution" subtitle="Users per level">
                      <ResponsiveContainer width="100%" height={260}>
                        <BarChart data={(a.levelDistribution?.labels || []).map((l, i) => ({
                          level: l,
                          Users: a.levelDistribution?.datasets?.[0]?.data?.[i] || 0
                        }))} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
                          <defs>
                            <linearGradient id="levelBarGrad" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="0%" stopColor="#7c6dfa" />
                              <stop offset="100%" stopColor="#a78bfa" stopOpacity={0.6} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} vertical={false} />
                          <XAxis dataKey="level" tick={{ fontSize: 9, fill: 'var(--text3)' }} axisLine={false} tickLine={false} interval={1} />
                          <YAxis tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                          <Tooltip content={<CustomTooltip />} />
                          <Bar dataKey="Users" fill="url(#levelBarGrad)" radius={[6,6,0,0]} maxBarSize={24} isAnimationActive={true} animationDuration={600} animationEasing="ease-out" />
                        </BarChart>
                      </ResponsiveContainer>
                    </ChartCard>
                  </div>

                  {/* Row 3: Engagement Funnel full width */}
                  <ChartCard title="Engagement Funnel" subtitle="User progression through key actions">
                    <ResponsiveContainer width="100%" height={280}>
                      <BarChart data={(a.funnel?.labels || []).map((l, i) => ({
                        stage: l,
                        Users: a.funnel?.datasets?.[0]?.data?.[i] || 0
                      }))} layout="vertical" margin={{ top: 5, right: 20, left: 0, bottom: 0 }}>
                        <defs>
                          <linearGradient id="funnelBarGrad" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#2563eb" />
                            <stop offset="100%" stopColor="#60a5fa" />
                          </linearGradient>
                        </defs>
                        <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" strokeOpacity={0.4} horizontal={false} />
                        <XAxis type="number" tick={{ fontSize: 10, fill: 'var(--text3)' }} axisLine={false} tickLine={false} />
                        <YAxis type="category" dataKey="stage" tick={{ fontSize: 11, fill: 'var(--text2)' }} axisLine={false} tickLine={false} width={140} />
                        <Tooltip content={<CustomTooltip />} />
                        <Bar dataKey="Users" fill="url(#funnelBarGrad)" radius={[0,6,6,0]} maxBarSize={36} isAnimationActive={true} animationDuration={800} animationEasing="ease-out" />
                      </BarChart>
                    </ResponsiveContainer>
                  </ChartCard>

                  {/* Insights Sections */}
                  {insights && (<>
                    {/* Row 4: Quiz Pass Rate + Category Breakdown */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-bg2 border border-border rounded-2xl p-6">
                        <div className="mb-5">
                          <h3 className="text-lg font-display font-bold text-text">Quiz Pass Rate</h3>
                          <p className="text-xs text-text3 mt-1">% of attempts scored ≥60% by difficulty</p>
                        </div>
                        <div className="grid grid-cols-3 gap-3">
                          {['Beginner', 'Intermediate', 'Advanced'].map((diff, i) => {
                            const d = insights.quizPassRate?.find(x => x.difficulty === diff);
                            const gradients = [
                              'from-emerald-500/20 to-emerald-600/5 border-emerald-500/20',
                              'from-amber-500/20 to-amber-600/5 border-amber-500/20',
                              'from-rose-500/20 to-rose-600/5 border-rose-500/20'
                            ];
                            const badges = ['🌱', '🔥', '⚡'];
                            return (
                              <div key={i} className={`bg-gradient-to-br ${gradients[i]} rounded-2xl p-5 text-center border`}>
                                <span className="text-lg mb-2 block">{badges[i]}</span>
                                <p className="text-[10px] font-bold text-text3 uppercase tracking-wider mb-1">{diff}</p>
                                <p className={`text-3xl font-black ${!d ? 'text-text3' : d.passRate >= 70 ? 'text-emerald-500' : d.passRate >= 40 ? 'text-amber-500' : 'text-rose-500'}`}>{d ? `${d.passRate}%` : '—'}</p>
                                <div className="mt-3 h-1.5 w-full bg-bg/50 rounded-full overflow-hidden">
                                  <div className={`h-full rounded-full transition-all duration-700 ${!d ? 'bg-text3/30' : d.passRate >= 70 ? 'bg-emerald-500' : d.passRate >= 40 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${d?.passRate || 0}%` }} />
                                </div>
                                <p className="text-[11px] text-text3 mt-2 font-medium">{d ? `${d.passed}/${d.total} passed` : '—'}</p>
                              </div>
                            );
                          })}
                        </div>
                      </div>

                      <div className="bg-bg2 border border-border rounded-2xl p-6">
                        <div className="mb-5">
                          <h3 className="text-lg font-display font-bold text-text">Book Categories</h3>
                          <p className="text-xs text-text3 mt-1">Distribution by genre</p>
                        </div>
                        <ResponsiveContainer width="100%" height={240}>
                          <PieChart>
                            <Pie data={insights.categoryBreakdown?.slice(0, 8)} cx="50%" cy="50%" innerRadius={58} outerRadius={92} dataKey="count" nameKey="genre" paddingAngle={3}>
                              {insights.categoryBreakdown?.slice(0, 8).map((_, i) => (
                                <Cell key={i} fill={['#7c6dfa','#10b981','#f59e0b','#ef4444','#3b82f6','#ec4899','#14b8a6','#f97316'][i % 8]} />
                              ))}
                            </Pie>
                            <Tooltip content={<CustomTooltip />} />
                            <Legend wrapperStyle={{ fontSize: 10, color: 'var(--text3)' }} />
                          </PieChart>
                        </ResponsiveContainer>
                      </div>
                    </div>

                    {/* Row 5: Top Books + Active Users */}
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div className="bg-bg2 border border-border rounded-2xl p-6">
                        <div className="mb-5">
                          <h3 className="text-lg font-display font-bold text-text">Top 10 Most Read Books</h3>
                          <p className="text-xs text-text3 mt-1">By number of readers</p>
                        </div>
                        <div className="overflow-x-auto -mx-6">
                          <table className="w-full text-left">
                            <thead>
                              <tr className="text-[10px] font-bold text-text3 uppercase tracking-widest">
                                <th className="pb-3 px-6">#</th>
                                <th className="pb-3 pr-2">Book</th>
                                <th className="pb-3 px-4 text-right">Readers</th>
                                <th className="pb-3 pr-6 text-right">Avg Completion</th>
                              </tr>
                            </thead>
                            <tbody>
                              {insights.topBooks?.map((b, i) => (
                                <tr key={b.book_id} className="group hover:bg-bg transition-colors">
                                  <td className="py-3 px-6">
                                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] font-bold ${i === 0 ? 'bg-amber-500/20 text-amber-500' : i === 1 ? 'bg-slate-400/20 text-slate-400' : i === 2 ? 'bg-orange-500/20 text-orange-500' : 'bg-bg text-text3'}`}>{i + 1}</span>
                                  </td>
                                  <td className="py-3 pr-2">
                                    <p className="font-bold text-text text-sm truncate max-w-[160px] group-hover:text-purple-600 transition-colors">{b.title}</p>
                                    <p className="text-[10px] text-text3 truncate max-w-[160px]">{b.author}</p>
                                  </td>
                                  <td className="py-3 px-4 text-right">
                                    <span className="font-bold text-text">{b.readers}</span>
                                  </td>
                                  <td className="py-3 pr-6">
                                    <div className="flex items-center gap-2 justify-end">
                                      <div className="w-16 h-1.5 bg-bg rounded-full overflow-hidden">
                                        <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400" style={{ width: `${b.avgCompletion}%` }} />
                                      </div>
                                      <span className="text-xs font-bold text-text3 w-8 text-right">{b.avgCompletion}%</span>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>

                      <div className="bg-bg2 border border-border rounded-2xl p-6">
                        <div className="mb-5">
                          <h3 className="text-lg font-display font-bold text-text">Most Active Users</h3>
                          <p className="text-xs text-text3 mt-1">Top 10 by books read</p>
                        </div>
                        <div className="overflow-x-auto -mx-6">
                          <table className="w-full text-left">
                            <thead>
                              <tr className="text-[10px] font-bold text-text3 uppercase tracking-widest">
                                <th className="pb-3 px-6">#</th>
                                <th className="pb-3 pr-2">User</th>
                                <th className="pb-3 pr-6 text-right">Books Read</th>
                              </tr>
                            </thead>
                            <tbody>
                              {insights.activeUsers?.map((u, i) => (
                                <tr key={u.user_id} className="group hover:bg-bg transition-colors">
                                  <td className="py-3 px-6">
                                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-[11px] font-bold ${i === 0 ? 'bg-amber-500/20 text-amber-500' : i === 1 ? 'bg-slate-400/20 text-slate-400' : i === 2 ? 'bg-orange-500/20 text-orange-500' : 'bg-bg text-text3'}`}>{i + 1}</span>
                                  </td>
                                  <td className="py-3 pr-2">
                                    <div className="flex items-center gap-3">
                                      {u.avatar ? (
                                        <img src={toAbsoluteUrl(u.avatar)} alt="" className="w-8 h-8 rounded-full object-cover ring-2 ring-border" />
                                      ) : (
                                        <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500/20 to-purple-600/10 flex items-center justify-center ring-2 ring-border">
                                          <span className="text-xs font-bold text-purple-600 uppercase">{u.name?.[0] || '?'}</span>
                                        </div>
                                      )}
                                      <div>
                                        <p className="font-bold text-text text-sm truncate max-w-[130px]">{u.name}</p>
                                        {u.email && <p className="text-[10px] text-text3 truncate max-w-[130px]">{u.email}</p>}
                                      </div>
                                    </div>
                                  </td>
                                  <td className="py-3 pr-6">
                                    <div className="flex items-center gap-2 justify-end">
                                      <div className="w-12 h-1.5 bg-bg rounded-full overflow-hidden">
                                        <div className="h-full rounded-full bg-gradient-to-r from-purple-500 to-purple-400" style={{ width: `${Math.min((u.booksRead / (insights.activeUsers?.[0]?.booksRead || 1)) * 100, 100)}%` }} />
                                      </div>
                                      <span className="font-bold text-text text-sm w-6 text-right">{u.booksRead}</span>
                                    </div>
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    </div>
                  </>)}
                </>);
              })(analytics)}
            </div>
          )}

          {/* Community Tab */}
          {activeTab === 'community' && (
            <AdminCommunity onNavigate={onNavigate} />
          )}

          {/* System Health Tab */}
          {activeTab === 'health' && (
            <div className="space-y-8">
              {/* Health Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {healthData.services.map((service, idx) => (
                  <div key={idx} className="bg-bg2 p-6 rounded-3xl border border-border shadow-sm group hover:border-purple-500/20 transition-all">
                    <div className="flex items-center justify-between mb-6">
                      <div className={`w-12 h-12 rounded-2xl ${service.bg} flex items-center justify-center`}>
                        <service.icon className={`w-6 h-6 ${service.color}`} />
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider ${
                        service.status === 'Healthy' ? 'bg-green-500/10 text-green-500' : 'bg-orange-500/10 text-orange-500'
                      }`}>
                        {service.status}
                      </span>
                    </div>
                    <h4 className="text-lg font-bold text-text mb-4">{service.name}</h4>
                    <div className="space-y-3">
                      {service.usage !== '—' && (
                        <>
                          <div className="flex justify-between text-xs font-bold text-text3">
                            <span>Resource Usage</span>
                            <span className="text-text font-mono">{service.usage}</span>
                          </div>
                          <div className="h-1.5 w-full bg-bg rounded-full overflow-hidden border border-border">
                            <div 
                              className={`h-full ${service.status === 'Healthy' ? 'bg-green-500' : 'bg-orange-500'} rounded-full shadow-glow transition-all duration-1000`} 
                              style={{ width: service.usage }} 
                            />
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* System Logs */}
                <div className="lg:col-span-2 bg-bg2 rounded-[40px] border border-border overflow-hidden shadow-sm">
                  <div className="p-8 border-b border-border flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Clock className="w-6 h-6 text-purple-600" />
                      <h3 className="text-xl font-display font-bold text-text">Recent System Events</h3>
                    </div>
                    <button onClick={() => {
                      const blob = new Blob([JSON.stringify(logs, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = 'system-logs.json';
                      a.click();
                      URL.revokeObjectURL(url);
                    }} className="text-xs font-bold text-purple-600 border border-purple-500/20 px-4 py-2 rounded-xl hover:bg-purple-500/10 transition-all">
                      Export Logs
                    </button>
                  </div>
                  <div className="p-6">
                    <div className="space-y-2">
                      {healthData.logs.slice(0, visibleLogs).map((log) => (
                        <div key={log.id} className="flex items-center gap-4 p-4 hover:bg-bg/50 rounded-2xl transition-all border border-transparent hover:border-border group">
                          <div className={`w-2 h-2 rounded-full shrink-0 ${
                            log.type === 'success' ? 'bg-green-500' : log.type === 'warning' ? 'bg-orange-500' : 'bg-red-500'
                          }`} />
                          <div className="flex-1">
                            <p className="text-sm font-bold text-text group-hover:text-purple-600 transition-colors">{log.event}</p>
                            <p className="text-[10px] text-text3 uppercase font-bold tracking-widest">{log.service}</p>
                          </div>
                          <span className="text-xs text-text3 font-medium font-mono">{log.time}</span>
                          {log.type !== 'success' && <AlertTriangle className="w-4 h-4 text-orange-500 animate-pulse" />}
                        </div>
                      ))}
                    </div>
                    {visibleLogs < healthData.logs.length && (
                      <button onClick={() => setVisibleLogs(v => v + 20)} className="w-full mt-4 py-3 text-sm font-bold text-purple-600 border border-purple-500/20 rounded-xl hover:bg-purple-500/10 transition-all">
                        Load More ({healthData.logs.length - visibleLogs} remaining)
                      </button>
                    )}
                  </div>
                </div>

                {/* Performance Metrics */}
                <div className="space-y-6">
                  <div className="bg-bg2 p-8 rounded-[40px] border border-border shadow-sm">
                    <h4 className="text-lg font-display font-bold text-text mb-6">Real-time Traffic</h4>
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="space-y-1">
                          <p className="text-2xl font-black text-text">{(traffic.requestsPerMin || 0).toLocaleString()}</p>
                          <p className="text-[10px] text-text3 uppercase font-bold tracking-widest">Requests/min</p>
                        </div>
                        <Activity className="w-10 h-10 text-blue-500/20" />
                      </div>
                      <div className="h-24 w-full flex items-end gap-1 px-1">
                        {[40, 70, 45, 90, 65, 80, 55, 75, 40, 85].map((h, i) => (
                          <div key={i} className="flex-1 bg-blue-500/20 rounded-t-sm hover:bg-blue-500 transition-all" style={{ height: `${h}%` }} />
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-600 to-accent p-8 rounded-[40px] text-white shadow-lg shadow-purple-500/20 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                    <h4 className="text-lg font-bold mb-2 relative z-10">Uptime Score</h4>
                    <p className="text-4xl font-black mb-4 relative z-10">{healthStats.uptime ? formatUptime(healthStats.uptime) : '—'}</p>
                    <p className="text-xs font-medium text-white/80 relative z-10">Since last server start.</p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <div className="max-w-5xl mx-auto space-y-12 pb-20">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-3xl font-display font-bold text-text">System Settings</h3>
                  <p className="text-text3 mt-1">Configure platform behavior, AI parameters and security</p>
                </div>
                <button onClick={handleSaveSettings} disabled={settingsSaving} className="flex items-center gap-2 px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-60">
                  <Save className="w-5 h-5" /> {settingsSaving ? 'Saving...' : 'Save Changes'}
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
                {/* Left Column: Navigation Links */}
                <div className="space-y-2">
                  {['general', 'ai', 'security', 'appearance', 'gamification'].map(section => (
                    <button key={section} onClick={() => {
                      setActiveSettingsSection(section);
                      document.getElementById(`settings-${section}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                    }} className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl font-medium transition-all text-left ${
                      activeSettingsSection === section ? 'bg-bg2 border border-border text-purple-600 font-bold shadow-sm' : 'text-text2 hover:bg-bg2'
                    }`}>
                      {section === 'general' && <Globe className="w-5 h-5" />}
                      {section === 'ai' && <Bot className="w-5 h-5" />}
                      {section === 'security' && <Lock className="w-5 h-5" />}
                      {section === 'appearance' && <Palette className="w-5 h-5" />}
                      {section === 'gamification' && <RefreshCw className="w-5 h-5" />}
                      {section === 'general' && 'General Configuration'}
                      {section === 'ai' && 'AI Neural Engine'}
                      {section === 'security' && 'Security & Access'}
                      {section === 'appearance' && 'Visual Branding'}
                      {section === 'gamification' && 'Gamification'}
                    </button>
                  ))}
                </div>

                {/* Right Column: Form Fields */}
                <div className="md:col-span-2 space-y-10">

                  {/* General Section */}
                  <section id="settings-general" className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-border pb-4">
                      <Globe className="w-5 h-5 text-purple-600" />
                      <h4 className="text-xl font-display font-bold text-text">General Configuration</h4>
                    </div>
                    <div className="grid grid-cols-1 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Platform Name</label>
                        <input type="text" value={settings.general?.platform_name || ''} onChange={e => updateSetting('general', 'platform_name', e.target.value)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Support Contact Email</label>
                        <input type="email" value={settings.general?.support_email || ''} onChange={e => updateSetting('general', 'support_email', e.target.value)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="flex items-center justify-between p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl">
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold text-text">Maintenance Mode</p>
                          <p className="text-xs text-text3">Disable public access for scheduled updates</p>
                        </div>
                        <div onClick={() => updateSetting('general', 'maintenance_mode', !settings.general?.maintenance_mode)} className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${settings.general?.maintenance_mode ? 'bg-purple-600' : 'bg-border'}`}>
                          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.general?.maintenance_mode ? 'left-7' : 'left-1'}`} />
                        </div>
                      </div>
                      <div className="flex items-center justify-between p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl">
                        <div className="space-y-0.5">
                          <p className="text-sm font-bold text-text">Open Registration</p>
                          <p className="text-xs text-text3">Allow new users to sign up</p>
                        </div>
                        <div onClick={() => updateSetting('general', 'registration_open', !settings.general?.registration_open)} className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors ${settings.general?.registration_open ? 'bg-green-600' : 'bg-border'}`}>
                          <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.general?.registration_open ? 'left-7' : 'left-1'}`} />
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* AI Section */}
                  <section id="settings-ai" className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-border pb-4">
                      <Bot className="w-5 h-5 text-blue-600" />
                      <h4 className="text-xl font-display font-bold text-text">AI Neural Engine</h4>
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Default Provider</label>
                        <select value={settings.ai?.provider || 'groq'} onChange={e => updateSetting('ai', 'provider', e.target.value)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all appearance-none">
                          <option value="groq">Groq</option>
                          <option value="openrouter">OpenRouter</option>
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Default LLM Model</label>
                        <select value={settings.ai?.model || 'llama-3.3-70b-versatile'} onChange={e => updateSetting('ai', 'model', e.target.value)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all appearance-none">
                          {settings.ai?.provider === 'openrouter' ? (
                            <>
                              <option value="openrouter/free">OpenRouter Free</option>
                              <option value="anthropic/claude-3.5-haiku">Claude 3.5 Haiku</option>
                              <option value="anthropic/claude-3.5-sonnet">Claude 3.5 Sonnet</option>
                              <option value="google/gemini-2.0-flash-001">Gemini 2.0 Flash</option>
                              <option value="mistralai/mistral-7b-instruct">Mistral 7B</option>
                            </>
                          ) : (
                            <>
                              <option value="llama-3.3-70b-versatile">Llama 3.3 70B (Groq)</option>
                              <option value="llama-3.1-8b-instant">Llama 3.1 8B (Groq)</option>
                              <option value="mixtral-8x7b-32768">Mixtral 8x7B (Groq)</option>
                              <option value="gemma2-9b-it">Gemma 2 9B (Groq)</option>
                            </>
                          )}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Max Tokens</label>
                        <input type="number" value={settings.ai?.max_tokens || 4096} onChange={e => updateSetting('ai', 'max_tokens', parseInt(e.target.value) || 4096)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <label className="text-sm font-bold text-text2">Creativity (Temperature)</label>
                          <span className="text-xs font-mono font-bold text-blue-600 bg-blue-500/10 px-2 py-1 rounded-lg">{settings.ai?.temperature || 0.7}</span>
                        </div>
                        <input type="range" min="0" max="2" step="0.1" value={settings.ai?.temperature || 0.7} onChange={e => updateSetting('ai', 'temperature', parseFloat(e.target.value))} className="w-full accent-blue-600" />
                        <div className="flex justify-between text-[10px] text-text3 font-bold uppercase tracking-wider">
                          <span>Focused (0)</span>
                          <span>Balanced (1)</span>
                          <span>Creative (2)</span>
                        </div>
                      </div>
                    </div>
                  </section>

                  {/* Security Section */}
                  <section id="settings-security" className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-border pb-4">
                      <Lock className="w-5 h-5 text-red-600" />
                      <h4 className="text-xl font-display font-bold text-text">Security & Access</h4>
                    </div>
                    <div className="space-y-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Blocked Email Domains (one per line)</label>
                        <textarea rows={4} value={(settings.security?.blocked_email_domains || []).join('\n')} onChange={e => updateSetting('security', 'blocked_email_domains', e.target.value.split('\n').filter(d => d.trim()))} placeholder="spam.com&#10;tempmail.com" className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all resize-none" />
                      </div>
                    </div>
                  </section>

                  {/* Gamification Section */}
                  <section id="settings-gamification" className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-border pb-4">
                      <RefreshCw className="w-5 h-5 text-orange-600" />
                      <h4 className="text-xl font-display font-bold text-text">Gamification</h4>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">XP Per Page Read</label>
                        <input type="number" value={settings.gamification?.xp_per_page || 5} onChange={e => updateSetting('gamification', 'xp_per_page', parseInt(e.target.value) || 5)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Daily XP Cap</label>
                        <input type="number" value={settings.gamification?.daily_xp_cap || 500} onChange={e => updateSetting('gamification', 'daily_xp_cap', parseInt(e.target.value) || 500)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Streak Bonus (3-6 days, x.xx)</label>
                        <input type="number" step="0.1" value={settings.gamification?.streak_bonus_3day || 1.2} onChange={e => updateSetting('gamification', 'streak_bonus_3day', parseFloat(e.target.value) || 1.2)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="space-y-2">
                        <label className="text-sm font-bold text-text2">Streak Bonus (7+ days, x.xx)</label>
                        <input type="number" step="0.1" value={settings.gamification?.streak_bonus_7day || 1.5} onChange={e => updateSetting('gamification', 'streak_bonus_7day', parseFloat(e.target.value) || 1.5)} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                      <div className="md:col-span-2 space-y-2">
                        <label className="text-sm font-bold text-text2">Quiz XP Reward Tiers (comma-separated, attempt 1,2,3,4+)</label>
                        <input type="text" value={(settings.gamification?.quiz_xp_tiers || [25,15,10,5]).join(',')} onChange={e => updateSetting('gamification', 'quiz_xp_tiers', e.target.value.split(',').map(n => parseInt(n.trim()) || 0))} className="w-full bg-bg2 border border-border rounded-xl px-4 py-3 text-text focus:ring-2 focus:ring-purple-500/20 outline-none transition-all" />
                      </div>
                    </div>
                  </section>

                  {/* Appearance Section */}
                  <section id="settings-appearance" className="space-y-6">
                    <div className="flex items-center gap-3 border-b border-border pb-4">
                      <Palette className="w-5 h-5 text-pink-600" />
                      <h4 className="text-xl font-display font-bold text-text">Visual Branding</h4>
                    </div>
                    <div className="bg-bg2/50 border border-border/50 rounded-2xl p-8 text-center space-y-3">
                      <Palette className="w-8 h-8 text-text3 mx-auto" />
                      <p className="text-text2 font-medium">This feature will be available in future updates</p>
                    </div>
                  </section>

                </div>
              </div>
            </div>
          )}
        </div>
        </>
        )}
      </main>
    </div>

    {userToDelete && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
        <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
          <h3 className="text-xl font-display font-bold text-text mb-2 text-center">Confirm Deletion</h3>
          <p className="text-text2 text-sm text-center mb-6">Are you sure you want to delete <span className="font-bold text-purple-500">{userToDelete.name}</span>? This action cannot be undone.</p>
          <div className="flex items-center gap-4 justify-center">
            <button onClick={() => setUserToDelete(null)} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
            <button onClick={handleDeleteUserConfirm} className="px-6 py-2 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-500/20">Yes, Delete</button>
          </div>
        </div>
      </div>
    )}

    {userToEdit && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 overflow-y-auto">
        <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl my-8">
          <h3 className="text-xl font-display font-bold text-text mb-4 text-center">Edit User</h3>
          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Display Name</label>
              <input type="text" value={userToEdit.full_name !== 'N/A' ? userToEdit.full_name : ''} onChange={(e) => setUserToEdit({...userToEdit, full_name: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Level</label>
              <input type="number" value={userToEdit.level} onChange={(e) => setUserToEdit({...userToEdit, level: parseInt(e.target.value) || 0})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">XP Points</label>
              <input type="number" value={userToEdit.xp_points} onChange={(e) => setUserToEdit({...userToEdit, xp_points: parseInt(e.target.value) || 0})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
          </div>
          <div className="flex items-center gap-4 justify-center">
            <button onClick={() => setUserToEdit(null)} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
            <button onClick={handleSaveUserEdit} className="px-6 py-2 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">Save Changes</button>
          </div>
        </div>
      </div>
    )}

    {isAddUserModalOpen && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 overflow-y-auto">
        <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-xl shadow-2xl my-8 relative">
          <h3 className="text-xl font-display font-bold text-text mb-4 text-center">Add New User</h3>
          <p className="text-xs text-text3 text-center mb-6">ID, created_at, updated_at will be auto-generated. Level starts at 1, XP at 0.</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Email <span className="text-red-500">*</span></label>
              <input type="email" value={newUserFormData.email} onChange={(e) => setNewUserFormData({...newUserFormData, email: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Username <span className="text-red-500">*</span></label>
              <input type="text" value={newUserFormData.username} onChange={(e) => setNewUserFormData({...newUserFormData, username: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Display Name</label>
              <input type="text" value={newUserFormData.full_name} onChange={(e) => setNewUserFormData({...newUserFormData, full_name: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Avatar Image</label>
              <input
                ref={adminAvatarInputRef}
                type="file"
                accept="image/*"
                onChange={(e) => setNewUserAvatarFile(e.target.files?.[0] || null)}
                className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-accent file:text-white file:font-bold file:text-xs hover:file:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500/20 cursor-pointer"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Phone</label>
              <input type="text" value={newUserFormData.phone} onChange={(e) => setNewUserFormData({...newUserFormData, phone: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Bio</label>
              <textarea value={newUserFormData.bio} onChange={(e) => setNewUserFormData({...newUserFormData, bio: e.target.value})} rows={3} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 resize-none" />
            </div>
          </div>
          <div className="flex items-center gap-4 justify-center">
            <button onClick={() => setIsAddUserModalOpen(false)} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
            <button onClick={async () => {
              if (!newUserFormData.email || !newUserFormData.username) return alert('Email and Username are required');
              try {
                let avatarUrl = newUserFormData.avatar_url;

                if (newUserAvatarFile) {
                  setIsUploadingUserAvatar(true);
                  const uploadFormData = new FormData();
                  uploadFormData.append('image', newUserAvatarFile);
                  const uploadRes = await apiFetch('/api/upload', {
                    method: 'POST',
                    body: uploadFormData,
                  });
                  if (uploadRes.ok) {
                    const { url } = await uploadRes.json();
                    avatarUrl = url;
                  }
                  setIsUploadingUserAvatar(false);
                }

                const res = await apiFetch('/api/admin/users', {
                  method: 'POST',
                  headers: { 'Content-Type': 'application/json' },
                  body: JSON.stringify({ ...newUserFormData, avatar_url: avatarUrl })
                });
                const data = await res.json();
                if (res.ok) {
                  setAllUsersData([...allUsersData, data.user]);
                  setIsAddUserModalOpen(false);
                  setNewUserFormData({ email: '', username: '', full_name: '', avatar_url: '', bio: '', phone: '' });
                  setNewUserAvatarFile(null);
                  alert('User created successfully');
                } else {
                  alert('Error: ' + data.error);
                }
              } catch (err) {
                console.error(err);
                alert('Error creating user');
              }
            }} disabled={isUploadingUserAvatar} className="px-6 py-2 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-50 flex items-center gap-2">
              {isUploadingUserAvatar ? <><Loader2 className="w-4 h-4 animate-spin" /> Uploading...</> : 'Create User'}
            </button>
          </div>
        </div>
      </div>
    )}


    {bookToDelete && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
        <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
          <h3 className="text-xl font-display font-bold text-text mb-2 text-center">Confirm Deletion</h3>
          <p className="text-text2 text-sm text-center mb-6">Are you sure you want to delete <span className="font-bold text-purple-500">{bookToDelete.title}</span>? This action cannot be undone.</p>
          <div className="flex items-center gap-4 justify-center">
            <button onClick={() => setBookToDelete(null)} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
            <button onClick={handleDeleteBookConfirm} className="px-6 py-2 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-500/20">Yes, Delete</button>
          </div>
        </div>
      </div>
    )}

    {pathToDelete && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4">
        <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl">
          <h3 className="text-xl font-display font-bold text-text mb-2 text-center">Confirm Deletion</h3>
          <p className="text-text2 text-sm text-center mb-6">Are you sure you want to delete learning path <span className="font-bold text-purple-500">{pathToDelete.title}</span>? This action cannot be undone.</p>
          <div className="flex items-center gap-4 justify-center">
            <button onClick={() => setPathToDelete(null)} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
            <button onClick={handleDeletePathConfirm} className="px-6 py-2 rounded-xl bg-red-600 text-white font-bold hover:bg-red-700 transition-all shadow-lg shadow-red-500/20">Yes, Delete</button>
          </div>
        </div>
      </div>
    )}

    {bookToEdit && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 overflow-y-auto">
        <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-xl shadow-2xl my-8">
          <h3 className="text-xl font-display font-bold text-text mb-4 text-center">Edit Book</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Title</label>
              <input type="text" value={bookToEdit.title || ''} onChange={(e) => setBookToEdit({...bookToEdit, title: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Author</label>
              <input type="text" value={bookToEdit.author || ''} onChange={(e) => setBookToEdit({...bookToEdit, author: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">ISBN</label>
              <input type="text" value={bookToEdit.isbn || ''} onChange={(e) => setBookToEdit({...bookToEdit, isbn: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Genres (comma separated)</label>
              <input type="text" value={Array.isArray(bookToEdit.genres) ? bookToEdit.genres.join(', ') : bookToEdit.genres || ''} onChange={(e) => setBookToEdit({...bookToEdit, genres: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div>
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Tags (comma separated)</label>
              <input type="text" value={Array.isArray(bookToEdit.tags) ? bookToEdit.tags.join(', ') : bookToEdit.tags || ''} onChange={(e) => setBookToEdit({...bookToEdit, tags: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Description</label>
              <textarea rows={3} value={bookToEdit.description || ''} onChange={(e) => setBookToEdit({...bookToEdit, description: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 resize-none" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-bold text-text3 uppercase mb-1">Cover URL</label>
              <input type="text" value={bookToEdit.cover_url || ''} onChange={(e) => setBookToEdit({...bookToEdit, cover_url: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
            </div>
          </div>
          <div className="flex items-center gap-4 justify-center">
            <button onClick={() => setBookToEdit(null)} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
            <button onClick={handleSaveBookEdit} className="px-6 py-2 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">Save Changes</button>
          </div>
        </div>
      </div>
    )}
    </>
  );
};

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="bg-bg2 border border-border rounded-2xl p-6">
      <div className="mb-4">
        <h3 className="text-lg font-display font-bold text-text">{title}</h3>
        {subtitle && <p className="text-xs text-text3 mt-1">{subtitle}</p>}
      </div>
      {children}
    </div>
  );
}

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="bg-bg2/90 backdrop-blur-md border border-border rounded-xl px-4 py-3 shadow-xl shadow-black/10">
      <p className="text-xs font-bold text-text3 mb-2">{label}</p>
      {payload.map((p, i) => (
        <div key={i} className="flex items-center gap-2 text-sm font-bold">
          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.color }} />
          <span className="text-text2">{p.name}:</span>
          <span className="text-text">{p.value.toLocaleString()}</span>
        </div>
      ))}
    </div>
  );
}

export default AdminPage;
