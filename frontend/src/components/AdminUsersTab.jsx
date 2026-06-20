import { useState, useMemo } from 'react';
import { Search, Plus } from 'lucide-react';

const AdminUsersTab = ({ allUsers, onBlockUser, onEditUser, onDeleteUser, onAddUser }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterLevel, setFilterLevel] = useState('');
  const [filterYear, setFilterYear] = useState('');

  const filteredUsers = useMemo(() => {
    return allUsers.filter((user) => {
      const term = searchQuery.toLowerCase();
      const matchSearch = (user.username && user.username.toLowerCase().includes(term)) ||
                          (user.email && user.email.toLowerCase().includes(term));
      const matchLevel = filterLevel ? (user.level || 1).toString() === filterLevel : true;
      const matchYear = filterYear ? (user.created_at !== 'N/A' && new Date(user.created_at).getFullYear().toString() === filterYear) : true;
      return matchSearch && matchLevel && matchYear;
    });
  }, [allUsers, searchQuery, filterLevel, filterYear]);

  return (
    <div>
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
                <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder="Search by username or email..." className="w-full md:w-64 bg-bg border border-border rounded-xl pl-10 pr-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all" />
              </div>
              <div className="flex gap-2 w-full md:w-auto">
                <input type="number" placeholder="Level" value={filterLevel} onChange={(e) => setFilterLevel(e.target.value)} className="w-full md:w-20 bg-bg border border-border rounded-xl px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all" />
                <input type="number" placeholder="Year" value={filterYear} onChange={(e) => setFilterYear(e.target.value)} className="w-full md:w-24 bg-bg border border-border rounded-xl px-3 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all" />
              </div>
            </div>
            <button onClick={onAddUser} className="px-4 py-2 bg-purple-600 text-white rounded-xl text-sm font-bold hover:bg-purple-700 transition-all flex items-center gap-2">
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
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-bg/50 transition-colors">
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
                    <button onClick={() => onBlockUser(user.id, user.blocked)} className={`px-3 py-1.5 text-xs font-bold rounded-lg transition-all ${
                      user.blocked ? 'bg-green-500/10 text-green-600 hover:bg-green-500/20' : 'bg-red-500/10 text-red-600 hover:bg-red-500/20'
                    }`}>
                      {user.blocked ? 'Unblock' : 'Block'}
                    </button>
                    <button onClick={() => onEditUser(user)} className="px-3 py-1.5 bg-bg border border-border text-text2 text-xs font-bold rounded-lg hover:bg-bg3 transition-all">Edit</button>
                    <button onClick={() => onDeleteUser(user.id, user.username)} className="px-3 py-1.5 bg-red-500/10 text-red-600 text-xs font-bold rounded-lg hover:bg-red-500/20 transition-all">Delete</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default AdminUsersTab;
