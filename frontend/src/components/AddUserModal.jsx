import { useState, useRef } from 'react';
import { apiFetch } from '../lib/api';
import { useToast } from '../context/ToastContext';

const AddUserModal = ({ isOpen, onUserCreated, onCancel }) => {
  const { addToast } = useToast();
  const [formData, setFormData] = useState({ email: '', username: '', full_name: '', avatar_url: '', bio: '', phone: '' });
  const [avatarFile, setAvatarFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const inputRef = useRef(null);

  if (!isOpen) return null;

  const handleSubmit = async () => {
    if (!formData.email || !formData.username) return addToast({ message: 'Email and Username are required.', type: 'error' });
    try {
      let avatarUrl = formData.avatar_url;
      if (avatarFile) {
        setIsUploading(true);
        const uploadFormData = new FormData();
        uploadFormData.append('image', avatarFile);
        const uploadRes = await apiFetch('/api/upload', { method: 'POST', body: uploadFormData });
        if (uploadRes.ok) { const { url } = await uploadRes.json(); avatarUrl = url; }
        setIsUploading(false);
      }
      const res = await apiFetch('/api/admin/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...formData, avatar_url: avatarUrl }) });
      const data = await res.json();
      if (res.ok) {
        onUserCreated(data.user);
        setFormData({ email: '', username: '', full_name: '', avatar_url: '', bio: '', phone: '' });
        setAvatarFile(null);
      } else addToast({ message: data.error, type: 'error' });
    } catch (err) { console.error(err); addToast({ message: 'Error creating user.', type: 'error' }); }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-xl shadow-2xl my-8 relative">
        <h3 className="text-xl font-display font-bold text-text mb-4 text-center">Add New User</h3>
        <p className="text-xs text-text3 text-center mb-6">ID, created_at, updated_at will be auto-generated. Level starts at 1, XP at 0.</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Email <span className="text-red-500">*</span></label>
            <input type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Username <span className="text-red-500">*</span></label>
            <input type="text" value={formData.username} onChange={(e) => setFormData({...formData, username: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Display Name</label>
            <input type="text" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Avatar Image</label>
            <input ref={inputRef} type="file" accept="image/*" onChange={(e) => setAvatarFile(e.target.files?.[0] || null)} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-accent file:text-white file:font-bold file:text-xs hover:file:opacity-90 focus:outline-none focus:ring-2 focus:ring-purple-500/20 cursor-pointer" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Phone</label>
            <input type="text" value={formData.phone} onChange={(e) => setFormData({...formData, phone: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Bio</label>
            <textarea value={formData.bio} onChange={(e) => setFormData({...formData, bio: e.target.value})} rows={3} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 resize-none" />
          </div>
        </div>
        <div className="flex items-center gap-4 justify-center">
          <button onClick={onCancel} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
          <button onClick={handleSubmit} disabled={isUploading} className="px-6 py-2 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20 disabled:opacity-50 flex items-center gap-2">
            {isUploading ? <><span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Uploading...</> : 'Create User'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddUserModal;
