import { useState, useEffect } from 'react';

const EditBookModal = ({ book, onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    title: '', author: '', isbn: '', genres: '', tags: '', description: '', cover_url: ''
  });

  useEffect(() => {
    if (book) {
      setFormData({
        title: book.title || '',
        author: book.author || '',
        isbn: book.isbn || '',
        genres: Array.isArray(book.genres) ? book.genres.join(', ') : book.genres || '',
        tags: Array.isArray(book.tags) ? book.tags.join(', ') : book.tags || '',
        description: book.description || '',
        cover_url: book.cover_url || '',
      });
    }
  }, [book]);

  if (!book) return null;

  const handleSave = () => {
    onSave({
      ...book,
      ...formData,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-md p-4 overflow-y-auto">
      <div className="bg-bg2 border border-border rounded-2xl p-6 w-full max-w-xl shadow-2xl my-8">
        <h3 className="text-xl font-display font-bold text-text mb-4 text-center">Edit Book</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Title</label>
            <input type="text" value={formData.title} onChange={(e) => setFormData({...formData, title: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Author</label>
            <input type="text" value={formData.author} onChange={(e) => setFormData({...formData, author: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">ISBN</label>
            <input type="text" value={formData.isbn} onChange={(e) => setFormData({...formData, isbn: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Genres (comma separated)</label>
            <input type="text" value={formData.genres} onChange={(e) => setFormData({...formData, genres: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div>
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Tags (comma separated)</label>
            <input type="text" value={formData.tags} onChange={(e) => setFormData({...formData, tags: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Description</label>
            <textarea rows={3} value={formData.description} onChange={(e) => setFormData({...formData, description: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 resize-none" />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-bold text-text3 uppercase mb-1">Cover URL</label>
            <input type="text" value={formData.cover_url} onChange={(e) => setFormData({...formData, cover_url: e.target.value})} className="w-full bg-bg border border-border rounded-xl px-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20" />
          </div>
        </div>
        <div className="flex items-center gap-4 justify-center">
          <button onClick={onCancel} className="px-6 py-2 rounded-xl border border-border text-text font-bold hover:bg-bg transition-all">Cancel</button>
          <button onClick={handleSave} className="px-6 py-2 rounded-xl bg-purple-600 text-white font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">Save Changes</button>
        </div>
      </div>
    </div>
  );
};

export default EditBookModal;
