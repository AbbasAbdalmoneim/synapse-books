import { useState, useEffect } from 'react';

const EditUserModal = ({ user, onSave, onCancel }) => {
  const [formData, setFormData] = useState({ full_name: '', level: 1, xp_points: 0 });

  useEffect(() => {
    if (user) {
      setFormData({
        full_name: user.full_name !== 'N/A' ? user.full_name : '',
        level: user.level || 1,
        xp_points: user.xp_points || 0,
      });
    }
  }, [user]);

  if (!user) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-md shadow-2xl my-8">
        <h3 className="text-xl font-display font-bold text-text mb-4 text-center">Edit User</h3>
        <div className="space-y-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Display Name</label>
            <input type="text" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Level</label>
            <input type="number" value={formData.level} onChange={(e) => setFormData({...formData, level: parseInt(e.target.value) || 0})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">XP Points</label>
            <input type="number" value={formData.xp_points} onChange={(e) => setFormData({...formData, xp_points: parseInt(e.target.value) || 0})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
        </div>
        <div className="flex items-center gap-4 justify-center">
          <button onClick={onCancel} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
          <button onClick={() => onSave({ ...user, ...formData })} className="px-6 py-2 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default EditUserModal;
