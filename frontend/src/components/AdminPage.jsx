import { useState, useEffect } from 'react';
import { apiFetch, toAbsoluteUrl } from '../lib/api';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import {
  Users, LayoutDashboard, BarChart3, Settings, Sun, Moon,
  ShieldCheck, BookMarked, BookOpen, Activity, LogOut, Eye, MessageCircle,
  AlertCircle, X, Menu, Cpu
} from 'lucide-react';
import LearningPathPage from './LearningPathPage';
import BookInfoPage from './BookInfoPage';
import AdminCommunity from './AdminCommunity';
import AdminDashboardTab from './AdminDashboardTab';
import AdminUsersTab from './AdminUsersTab';
import AdminBooksTab from './AdminBooksTab';
import AdminLearningPathsTab from './AdminLearningPathsTab';
import AdminAnalyticsTab from './AdminAnalyticsTab';
import AdminSystemHealthTab from './AdminSystemHealthTab';
import AdminSettingsTab from './AdminSettingsTab';
import ConfirmDeleteModal from './ConfirmDeleteModal';
import EditUserModal from './EditUserModal';
import AddUserModal from './AddUserModal';
import EditBookModal from './EditBookModal';

const SidebarItem = ({ id, label, icon: Icon, activeTab, setActiveTab }) => (
  <button onClick={() => setActiveTab(id)}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
      activeTab === id
        ? 'bg-accent-soft text-purple-700 dark:text-purple-400 font-bold shadow-sm border border-accent/10'
        : 'text-text2 hover:bg-bg hover:text-text font-medium'
    }`}>
    <Icon className="w-5 h-5" />
    <span>{label}</span>
  </button>
);

const AdminPage = ({ onNavigate, onPathSelect, isDarkMode, onThemeToggle }) => {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [previewPathId, setPreviewPathId] = useState(null);
  const [previewBookId, setPreviewBookId] = useState(null);
  const [initialBookAddMode, setInitialBookAddMode] = useState(false);
  const [initialPathAddMode, setInitialPathAddMode] = useState(false);

  const [dashboardStats, setDashboardStats] = useState({
    users: 0, usersChange: '+0%', books: 0, learningPaths: 0, dailyVisits: 0, dailyVisitsChange: '+0%'
  });
  const [allUsersData, setAllUsersData] = useState([]);
  const [allBooksData, setAllBooksData] = useState([]);
  const [allLearningPathsData, setAllLearningPathsData] = useState([]);
  const [healthStats, setHealthStats] = useState({ database: 'Healthy', databaseLatency: '—', groq: 'Healthy', groqLatency: '—', openrouter: 'Healthy', openrouterLatency: '—', storage: 'Healthy', storageLatency: '—', qdrant: 'Healthy', qdrantLatency: '—' });
  const [traffic, setTraffic] = useState({ requestsPerMin: 0 });
  const [logs, setLogs] = useState([]);
  const [analytics, setAnalytics] = useState({ userGrowth: null, readingActivity: null, quizDistribution: null, funnel: null, levelDistribution: null });
  const [analyticsSummary, setAnalyticsSummary] = useState(null);
  const [insights, setInsights] = useState(null);
  const [settings, setSettings] = useState({
    general: { platform_name: 'Synapse', support_email: '', registration_open: true, maintenance_mode: false },
    ai: { model: 'llama-3.3-70b-versatile', temperature: 0.7, max_tokens: 4096, provider: 'groq' },
    gamification: { xp_per_page: 5, daily_xp_cap: 500, streak_bonus_3day: 1.2, streak_bonus_7day: 1.5, quiz_xp_tiers: [25, 15, 10, 5] },
    security: { signup_open: true, blocked_email_domains: [] },
    appearance: { primary_color: '#667eea', logo_url: null }
  });
  const [settingsSaving, setSettingsSaving] = useState(false);

  const [userToDelete, setUserToDelete] = useState(null);
  const [userToEdit, setUserToEdit] = useState(null);
  const [bookToDelete, setBookToDelete] = useState(null);
  const [bookToEdit, setBookToEdit] = useState(null);
  const [pathToDelete, setPathToDelete] = useState(null);
  const [isAddUserModalOpen, setIsAddUserModalOpen] = useState(false);
  const [fetchErrors, setFetchErrors] = useState([]);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    apiFetch('/api/admin/stats').then(r => r.json()).then(d => setDashboardStats({
      users: d.users || 0, usersChange: d.usersChange || '+0%', books: d.books || 0,
      learningPaths: d.learningPaths || 0, dailyVisits: d.dailyVisits || 0, dailyVisitsChange: d.dailyVisitsChange || '+0%'
    })).catch(() => setFetchErrors(prev => prev.includes('stats') ? prev : [...prev, 'stats']));

    apiFetch('/api/admin/users').then(r => r.json()).then(d => setAllUsersData(d.users || [])).catch(() => setFetchErrors(prev => prev.includes('users') ? prev : [...prev, 'users']));

    apiFetch('/api/admin/health').then(r => r.json()).then(d => setHealthStats(d)).catch(() => setFetchErrors(prev => prev.includes('health') ? prev : [...prev, 'health']));

    apiFetch('/api/admin/traffic').then(r => r.json()).then(d => setTraffic(d)).catch(() => {});

    apiFetch('/api/admin/logs').then(r => r.json()).then(d => setLogs(d)).catch(() => {});

    apiFetch('/api/admin/books').then(r => r.json()).then(d => setAllBooksData(d.books || [])).catch(() => setFetchErrors(prev => prev.includes('books') ? prev : [...prev, 'books']));

    apiFetch('/api/admin/learning-paths').then(r => r.json()).then(d => setAllLearningPathsData(d.learningPaths || [])).catch(() => setFetchErrors(prev => prev.includes('paths') ? prev : [...prev, 'paths']));

    apiFetch('/api/admin/analytics/user-growth').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, userGrowth: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/reading-activity').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, readingActivity: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/quiz-distribution').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, quizDistribution: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/funnel').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, funnel: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/level-distribution').then(r => r.json()).then(d => setAnalytics(a => ({ ...a, levelDistribution: d }))).catch(() => {});
    apiFetch('/api/admin/analytics/summary').then(r => r.json()).then(d => setAnalyticsSummary(d)).catch(() => {});
    apiFetch('/api/admin/analytics/insights').then(r => r.json()).then(d => setInsights(d)).catch(() => {});

    apiFetch('/api/admin/settings').then(r => r.json()).then(d => { if (d && !d.error) setSettings(d); }).catch(() => setFetchErrors(prev => prev.includes('settings') ? prev : [...prev, 'settings']));
  }, []);

  const allUsers = allUsersData.map(u => ({
    id: u.id, username: u.email?.split('@')[0] || '', full_name: u.full_name || 'N/A', email: u.email,
    level: u.level || 1, xp_points: u.xp_points || 0, provider: u.provider || 'email',
    blocked: u.blocked || false, avatar_url: u.avatar_url,
    created_at: u.created_at ? new Date(u.created_at).toLocaleDateString() : 'N/A',
    role: 'Student', status: 'Active', current_level: u.level || 1, academic_year: u.academic_year || null
  }));

  const recentUsers = allUsers.slice(0, 4);

  const allBooks = allBooksData.map(b => ({
    id: b.id, title: b.title, author: b.author, category: Array.isArray(b.genres) && b.genres.length > 0 ? b.genres[0] : 'General',
    date: b.created_at ? new Date(b.created_at).toLocaleDateString() : 'N/A', cover: b.cover_url, cover_url: b.cover_url,
    level: b.level || '', subject: b.subject || '', cover_path: b.cover_url || '',
    genres: b.genres || [], tags: b.tags || [], isbn: b.isbn || '',
    description: b.description || ''
  }));

  const learningPaths = allLearningPathsData.map(p => ({
    id: p.id, title: p.title, progress: p.progress || 0, lessons: p.sections || 0,
    cover: p.cover_url || 'https://storage.googleapis.com/uxpilot-auth.appspot.com/d722e93b80-e6e7bc4d29f5b76aef06.png',
    description: p.description || '', level: p.level || p.difficulty_level || '', subject: p.subject || '',
    sections: p.sections || []
  }));

  const healthData = {
    services: [
      { name: 'Primary Database', status: healthStats.database, latency: healthStats.databaseLatency, usage: '—', icon: Activity, color: 'text-green-500', bg: 'bg-green-500/10' },
      { 
        name: 'AI Models (Qwen, Groq, OpenRouter)', 
        status: (healthStats.groq === 'Healthy' || healthStats.openrouter === 'Healthy') ? 'Healthy' : 'Offline', 
        latency: (healthStats.groqLatency && healthStats.groqLatency !== '—') ? healthStats.groqLatency : ((healthStats.openrouterLatency && healthStats.openrouterLatency !== '—') ? healthStats.openrouterLatency : '—'), 
        usage: '—', 
        icon: Cpu, 
        color: 'text-blue-500', 
        bg: 'bg-blue-500/10' 
      },
      { name: 'Cloud Storage (R2)', status: healthStats.storage, latency: healthStats.storageLatency, usage: '—', icon: Activity, color: 'text-orange-500', bg: 'bg-orange-500/10' },
      { name: 'Vector DB (Qdrant)', status: healthStats.qdrant, latency: healthStats.qdrantLatency, usage: '—', icon: Activity, color: 'text-purple-500', bg: 'bg-purple-500/10' },
    ],
    logs: logs.length > 0 ? logs : [],
    uptime: healthStats.uptime || null,
    server: healthStats.database === 'Healthy' ? 'OK' : 'Error',
    database: healthStats.database === 'Healthy' ? 'Connected' : 'Disconnected',
    responseTime: healthStats.databaseLatency || '--',
    external: healthStats.groq === 'Healthy' ? 'Reachable' : 'Unreachable',
    cpu: healthStats.cpu || 45, memory: healthStats.memory || 60, disk: healthStats.disk || 35
  };

  const stats = [
    { label: 'Total Users', value: dashboardStats.users.toLocaleString(), change: dashboardStats.usersChange, icon: 'Users', color: 'text-blue-600', bg: 'bg-blue-500/10' },
    { label: 'Books in Database', value: dashboardStats.books.toLocaleString(), icon: 'BookOpen', color: 'text-purple-600', bg: 'bg-purple-500/10' },
    { label: 'Learning Paths', value: dashboardStats.learningPaths.toLocaleString(), icon: 'TrendingUp', color: 'text-orange-600', bg: 'bg-orange-500/10' },
    { label: 'Daily Visits', value: dashboardStats.dailyVisits.toLocaleString(), change: dashboardStats.dailyVisitsChange, icon: 'Activity', color: 'text-green-600', bg: 'bg-green-500/10' },
  ];

  const handleTabChange = (tab) => {
    setActiveTab(tab);
    setPreviewPathId(null);
    setPreviewBookId(null);
    setMobileMenuOpen(false);
  };

  const handleSaveSettings = async () => {
    setSettingsSaving(true);
    try {
      const res = await apiFetch('/api/admin/settings', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(settings) });
      if (res.ok) addToast({ message: 'Settings saved successfully.', type: 'success' });
      else addToast({ message: 'Failed to save settings.', type: 'error' });
    } catch (err) { console.error(err); addToast({ message: 'Error saving settings.', type: 'error' }); }
    finally { setSettingsSaving(false); }
  };

  const updateSetting = (section, field, value) => setSettings(prev => ({ ...prev, [section]: { ...prev[section], [field]: value } }));

  const handleDeleteUserConfirm = async () => {
    if (!userToDelete) return;
    try {
      const res = await apiFetch(`/api/admin/users/${userToDelete.id}`, { method: 'DELETE' });
      if (res.ok) { setAllUsersData(prev => prev.filter(u => u.id !== userToDelete.id)); addToast({ message: 'User deleted successfully.', type: 'success' }); setUserToDelete(null); }
      else addToast({ message: 'Failed to delete user.', type: 'error' });
    } catch (err) { console.error(err); addToast({ message: 'Error deleting user.', type: 'error' }); }
  };

  const handleDeleteUser = (userId, userName) => setUserToDelete({ id: userId, name: userName });

  const handleBlockUser = async (userId, currentlyBlocked) => {
    try {
      const res = await apiFetch(`/api/admin/users/${userId}/block`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ blocked: !currentlyBlocked }) });
      if (res.ok) setAllUsersData(prev => prev.map(u => u.id === userId ? { ...u, blocked: !currentlyBlocked } : u));
    } catch (err) { console.error(err); }
  };

  const handleEditUser = (user) => setUserToEdit(user);

  const handleSaveUserEdit = async (updatedUser) => {
    if (!updatedUser) return;
    try {
      const res = await apiFetch(`/api/admin/users/${updatedUser.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ full_name: updatedUser.full_name, level: updatedUser.level, xp_points: updatedUser.xp_points }) });
      if (res.ok) { setAllUsersData(prev => prev.map(u => u.id === updatedUser.id ? { ...u, ...updatedUser } : u)); addToast({ message: 'User updated successfully.', type: 'success' }); setUserToEdit(null); }
      else addToast({ message: 'Failed to update user.', type: 'error' });
    } catch (err) { console.error(err); addToast({ message: 'Error updating user.', type: 'error' }); }
  };

  const handleDeleteBookConfirm = async () => {
    if (!bookToDelete) return;
    try {
      const res = await apiFetch(`/api/admin/books/${bookToDelete.id}`, { method: 'DELETE' });
      if (res.ok) { setAllBooksData(prev => prev.filter(b => b.id !== bookToDelete.id)); addToast({ message: 'Book deleted successfully.', type: 'success' }); setBookToDelete(null); }
      else addToast({ message: 'Failed to delete book.', type: 'error' });
    } catch (err) { console.error(err); addToast({ message: 'Error deleting book.', type: 'error' }); }
  };

  const handleSaveBookEdit = async (updatedBook) => {
    if (!updatedBook) return;
    try {
      const genresArray = typeof updatedBook.genres === 'string' ? updatedBook.genres.split(',').map(s => s.trim()).filter(Boolean) : updatedBook.genres;
      const tagsArray = typeof updatedBook.tags === 'string' ? updatedBook.tags.split(',').map(s => s.trim()).filter(Boolean) : updatedBook.tags;
      const res = await apiFetch(`/api/admin/books/${updatedBook.id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: updatedBook.title, author: updatedBook.author, description: updatedBook.description, genres: genresArray, tags: tagsArray, isbn: updatedBook.isbn, cover_url: updatedBook.cover_url }) });
      if (res.ok) { setAllBooksData(prev => prev.map(b => b.id === updatedBook.id ? { ...b, ...updatedBook } : b)); addToast({ message: 'Book updated successfully.', type: 'success' }); setBookToEdit(null); }
      else addToast({ message: 'Failed to update book.', type: 'error' });
    } catch (err) { console.error(err); addToast({ message: 'Error updating book.', type: 'error' }); }
  };

  const handleDeletePathConfirm = async () => {
    if (!pathToDelete) return;
    try {
      const res = await apiFetch(`/api/admin/learning-paths/${pathToDelete.id}`, { method: 'DELETE' });
      if (res.ok) { setAllLearningPathsData(prev => prev.filter(p => p.id !== pathToDelete.id)); addToast({ message: 'Learning path deleted successfully.', type: 'success' }); setPathToDelete(null); }
      else addToast({ message: 'Failed to delete learning path.', type: 'error' });
    } catch (err) { console.error(err); addToast({ message: 'Error deleting learning path.', type: 'error' }); }
  };

  const handleIngestBook = async (formDataToSend) => {
    const response = await apiFetch('/api/admin/ingest-book', { method: 'POST', body: formDataToSend });
    let result = null;
    const contentType = response.headers.get("content-type");
    if (contentType && contentType.includes("application/json")) result = await response.json();
    if (!response.ok) throw new Error((result && (result.error || result.message)) || `Failed (Status: ${response.status})`);
    const [booksRes, statsRes] = await Promise.all([apiFetch('/api/admin/books'), apiFetch('/api/admin/stats')]);
    const booksData = await booksRes.json();
    setAllBooksData(booksData.books || []);
    const statsData = await statsRes.json();
    setDashboardStats({ users: statsData.users || 0, usersChange: statsData.usersChange || '+0%', books: statsData.books || 0, learningPaths: statsData.learningPaths || 0, dailyVisits: statsData.dailyVisits || 0, dailyVisitsChange: statsData.dailyVisitsChange || '+0%' });
    return result;
  };

  const handleIngestPath = async (body, editingPathId) => {
    const endpoint = editingPathId ? `/api/admin/learning-path/${editingPathId}` : '/api/admin/learning-path';
    const method = editingPathId ? 'PUT' : 'POST';
    const response = await apiFetch(endpoint, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || 'Failed to save path');
    const pathsRes = await apiFetch('/api/admin/learning-paths');
    const pathsData = await pathsRes.json();
    setAllLearningPathsData(pathsData.learningPaths || []);
    return result;
  };

  const handleUserCreated = (newUser) => {
    setAllUsersData(prev => [...prev, newUser]);
    setIsAddUserModalOpen(false);
  };

  return (
    <>
    <div className="flex h-screen overflow-hidden bg-bg font-inter antialiased transition-colors duration-300">

      {/* Mobile Header */}
      <div className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-bg2 border-b border-border flex items-center justify-between px-4 z-[60]">
        <div onClick={() => handleTabChange('dashboard')} className="flex items-center gap-2 cursor-pointer group">
          <ShieldCheck className="w-7 h-7 text-purple-600" />
          <span className="text-lg font-display font-bold text-text">Admin Panel</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={onThemeToggle} className="w-9 h-9 flex items-center justify-center text-text2 hover:bg-bg3 rounded-xl transition-all">
            {isDarkMode ? <Sun className="w-5 h-5 text-orange-500" /> : <Moon className="w-5 h-5 text-accent" />}
          </button>
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 text-text hover:bg-bg rounded-lg transition-colors">
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {mobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 bg-black/50 backdrop-blur-sm z-[70]" onClick={() => setMobileMenuOpen(false)} />
      )}

      {/* Sidebar */}
      <aside className={`bg-bg2 border-r border-border flex flex-col flex-shrink-0 fixed lg:relative z-[80] transition-all duration-300 ease-in-out h-full w-64 ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div className="h-16 lg:h-20 flex items-center px-6 border-b border-border">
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
            <button onClick={() => { onNavigate('Dashboard'); setMobileMenuOpen(false); }} className="w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all text-text2 hover:bg-bg hover:text-text font-medium cursor-pointer">
              <Eye className="w-5 h-5 shrink-0 text-accent" />
              <span>View as User</span>
            </button>
          </div>
        </nav>
        <div className="p-4 border-t border-border relative">
          <div onClick={() => setUserMenuOpen(!userMenuOpen)} className="flex items-center gap-3 p-3 rounded-xl hover:bg-bg transition-all cursor-pointer">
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
          {userMenuOpen && (
            <div className="absolute bottom-full left-4 right-4 mb-2 bg-bg2 border border-border rounded-xl shadow-lg overflow-hidden z-50">
              <button onClick={async () => { await logout(); }} className="w-full flex items-center gap-3 px-4 py-3 text-sm font-bold text-red-500 hover:bg-bg transition-all text-left">
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          )}
        </div>
      </aside>

      <main className="flex-1 flex flex-col overflow-hidden">
        {previewPathId ? (
          <div className="flex-1 overflow-y-auto pt-16 lg:pt-0">
            <LearningPathPage pathId={previewPathId} onBack={() => setPreviewPathId(null)} onBookSelect={(bookId) => setPreviewBookId(bookId)} />
          </div>
        ) : previewBookId ? (
          <div className="flex-1 overflow-y-auto pt-16 lg:pt-0">
            <BookInfoPage bookId={previewBookId} onBack={() => setPreviewBookId(null)} />
          </div>
        ) : (
          <>
          <header className="h-16 lg:h-20 bg-bg2/80 backdrop-blur-md border-b border-border flex items-center justify-between px-4 md:px-6 lg:px-8 sticky top-0 z-40">
            <h1 className="text-lg md:text-xl lg:text-2xl font-display font-bold text-text capitalize">
              {activeTab === 'dashboard' ? 'Overview' : activeTab.replace('-', ' ')}
            </h1>
            <div className="hidden lg:flex items-center gap-2 md:gap-4">
              <button onClick={onThemeToggle} className="w-9 h-9 lg:w-10 lg:h-10 flex items-center justify-center text-text2 hover:bg-bg3 rounded-xl transition-all" title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}>
                {isDarkMode ? <Sun className="w-4 h-4 lg:w-5 lg:h-5 text-orange-500" /> : <Moon className="w-4 h-4 lg:w-5 lg:h-5 text-accent" />}
              </button>
            </div>
          </header>

          <div className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 lg:space-y-8">
            {fetchErrors.length > 0 && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-2xl p-4 flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-bold text-red-600">Some data failed to load</p>
                  <p className="text-xs text-red-500/80 mt-1">Stats, users, health, or books data may be incomplete. Try refreshing the page.</p>
                </div>
                <button onClick={() => setFetchErrors([])} className="text-red-400 hover:text-red-600 transition-colors cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              </div>
            )}
            {activeTab === 'dashboard' && (
              <AdminDashboardTab
                stats={stats}
                recentUsers={recentUsers}
                onNavigateToUsers={() => handleTabChange('users')}
                onQuickAddBook={() => { setActiveTab('books'); setInitialBookAddMode(true); }}
                onQuickAddPath={() => { setActiveTab('paths'); setInitialPathAddMode(true); }}
                onQuickSettings={() => handleTabChange('settings')}
                onQuickHealth={() => handleTabChange('health')}
                healthStats={healthStats}
              />
            )}
            {activeTab === 'users' && (
              <AdminUsersTab
                allUsers={allUsers}
                onBlockUser={handleBlockUser}
                onEditUser={handleEditUser}
                onDeleteUser={handleDeleteUser}
                onAddUser={() => setIsAddUserModalOpen(true)}
              />
            )}
            {activeTab === 'books' && (
              <AdminBooksTab
                allBooks={allBooks}
                onPreviewBook={(id) => setPreviewBookId(id)}
                onEditBook={setBookToEdit}
                onDeleteBook={(b) => setBookToDelete(b)}
                onIngestBook={handleIngestBook}
                initialAddMode={initialBookAddMode}
                onClearAddMode={() => setInitialBookAddMode(false)}
              />
            )}
            {activeTab === 'paths' && (
              <AdminLearningPathsTab
                learningPaths={learningPaths}
                onPreviewPath={(path) => setPreviewPathId(path.id)}
                onDeletePath={setPathToDelete}
                booksList={allBooks}
                onIngestPath={handleIngestPath}
                initialAddMode={initialPathAddMode}
                onClearAddMode={() => setInitialPathAddMode(false)}
              />
            )}
            {activeTab === 'analytics' && (
              <AdminAnalyticsTab
                dashboardStats={dashboardStats}
                analytics={analytics}
                analyticsSummary={analyticsSummary}
                insights={insights}
              />
            )}
            {activeTab === 'community' && (
              <AdminCommunity onNavigate={onNavigate} />
            )}
            {activeTab === 'health' && (
              <AdminSystemHealthTab
                healthData={healthData}
                traffic={traffic}
                logs={logs}
              />
            )}
            {activeTab === 'settings' && (
              <AdminSettingsTab
                settings={settings}
                onUpdateSetting={updateSetting}
                onSaveSettings={handleSaveSettings}
                settingsSaving={settingsSaving}
              />
            )}
          </div>
          </>
        )}
      </main>
    </div>

    <ConfirmDeleteModal isOpen={!!userToDelete} itemName={userToDelete?.name} itemType="user" onConfirm={handleDeleteUserConfirm} onCancel={() => setUserToDelete(null)} />
    <EditUserModal user={userToEdit} onSave={handleSaveUserEdit} onCancel={() => setUserToEdit(null)} />
    <AddUserModal isOpen={isAddUserModalOpen} onUserCreated={handleUserCreated} onCancel={() => setIsAddUserModalOpen(false)} />
    <ConfirmDeleteModal isOpen={!!bookToDelete} itemName={bookToDelete?.title} itemType="book" onConfirm={handleDeleteBookConfirm} onCancel={() => setBookToDelete(null)} />
    <ConfirmDeleteModal isOpen={!!pathToDelete} itemName={pathToDelete?.title} itemType="learning path" onConfirm={handleDeletePathConfirm} onCancel={() => setPathToDelete(null)} />
    <EditBookModal book={bookToEdit} onSave={handleSaveBookEdit} onCancel={() => setBookToEdit(null)} />
    </>
  );
};

export default AdminPage;
