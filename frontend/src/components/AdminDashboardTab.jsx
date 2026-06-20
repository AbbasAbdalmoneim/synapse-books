import { LayoutDashboard, Users, BookOpen, TrendingUp, Activity, Plus, Settings, AlertTriangle, CheckCircle } from 'lucide-react';

const iconMap = { LayoutDashboard, Users, BookOpen, TrendingUp, Activity };

const AdminDashboardTab = ({ stats, recentUsers, onNavigateToUsers, onQuickAddBook, onQuickAddPath, onQuickSettings, onQuickHealth, healthStats }) => {
  return (
    <>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, idx) => {
          const Icon = iconMap[stat.icon] || Users;
          return (
            <div key={idx} className="bg-bg2 p-6 rounded-2xl border border-border shadow-sm hover:shadow-md transition-all group">
              <div className="flex items-center justify-between mb-4">
                <div className={`w-12 h-12 rounded-xl ${stat.bg} flex items-center justify-center group-hover:scale-110 transition-transform`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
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
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-bg2 rounded-2xl border border-border overflow-hidden">
          <div className="p-6 border-b border-border flex items-center justify-between">
            <h3 className="text-lg font-display font-bold text-text">Recent Users</h3>
            <button onClick={onNavigateToUsers} className="text-sm font-bold text-purple-600 hover:text-purple-700">View All</button>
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
                          <p className="text-sm font-bold text-text">{user.full_name || user.username}</p>
                          <p className="text-xs text-text3">{user.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className="text-sm text-text2 capitalize">{user.role || 'Student'}</span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        user.blocked ? 'bg-red-500/10 text-red-600' : 'bg-green-500/10 text-green-600'
                      }`}>
                        {user.blocked ? 'Blocked' : 'Active'}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button onClick={() => onNavigateToUsers()} className="px-3 py-1.5 bg-bg border border-border text-text2 text-xs font-bold rounded-lg hover:bg-bg3 transition-all">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="space-y-6">
          <div className="bg-bg2 p-6 rounded-2xl border border-border">
            <h3 className="text-lg font-display font-bold text-text mb-6">Quick Actions</h3>
            <div className="grid grid-cols-1 gap-3">
              <button onClick={onQuickAddBook} className="flex items-center gap-3 p-4 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">
                <Plus className="w-5 h-5" />
                Add New Book
              </button>
              <button onClick={onQuickAddPath} className="flex items-center gap-3 p-4 bg-bg border border-border text-text font-bold rounded-xl hover:bg-bg3 transition-all">
                <BookOpen className="w-5 h-5 text-purple-600" />
                Add Learning Path
              </button>
              <button onClick={onQuickSettings} className="flex items-center gap-3 p-4 bg-bg border border-border text-text font-bold rounded-xl hover:bg-bg3 transition-all">
                <Settings className="w-5 h-5 text-cyan-600" />
                System Config
              </button>
            </div>
          </div>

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
            <button onClick={onQuickHealth} className="w-full mt-4 py-2 text-xs font-bold text-purple-600 border border-purple-500/20 rounded-lg hover:bg-purple-500/10 transition-all">
              Full Health Report
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default AdminDashboardTab;
