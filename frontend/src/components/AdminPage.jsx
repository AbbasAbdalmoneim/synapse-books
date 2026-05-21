import React, { useState } from 'react';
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
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  ShieldCheck,
  TrendingUp,
  BookMarked
} from 'lucide-react';

const AdminPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');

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

  const SidebarItem = ({ id, label, icon: Icon }) => (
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
          <SidebarItem id="dashboard" label="Dashboard" icon={LayoutDashboard} />
          <SidebarItem id="users" label="Users" icon={Users} />
          <SidebarItem id="books" label="Books" icon={BookMarked} />
          <SidebarItem id="analytics" label="Analytics" icon={BarChart3} />
          <div className="pt-4 border-t border-border mt-4">
            <SidebarItem id="settings" label="Settings" icon={Settings} />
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
                    <button className="flex items-center gap-3 p-4 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">
                      <Plus className="w-5 h-5" />
                      Add New Book
                    </button>
                    <button className="flex items-center gap-3 p-4 bg-bg border border-border text-text font-bold rounded-xl hover:bg-bg3 transition-all">
                      <Users className="w-5 h-5 text-purple-600" />
                      Manage Moderators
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
             <div className="bg-bg2 rounded-2xl border border-border p-8 text-center">
                <div className="w-20 h-20 bg-accent-soft rounded-3xl flex items-center justify-center mx-auto mb-6">
                  <BookMarked className="w-10 h-10 text-purple-600" />
                </div>
                <h3 className="text-2xl font-syne font-bold text-text mb-2">Book Management</h3>
                <p className="text-text3 max-w-md mx-auto mb-8">
                  Upload new books, manage existing ones, and configure AI embeddings for semantic search.
                </p>
                <button className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all">
                  Launch Book Editor
                </button>
             </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
