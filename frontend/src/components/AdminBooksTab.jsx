import { useState, useMemo, useEffect } from 'react';
import { BookOpen, Plus, Search, Settings, XCircle, CheckCircle, ArrowLeft } from 'lucide-react';

const AdminBooksTab = ({ allBooks, onPreviewBook, onEditBook, onDeleteBook, onIngestBook, initialAddMode, onClearAddMode }) => {
  const [isAddingBook, setIsAddingBook] = useState(false);
  const [formData, setFormData] = useState({
    title: '', author: '', description: '', genres: '', tags: '', level: 'beginner',
    language: 'English', isbn: '', published_in: new Date().getFullYear(),
    bucket_name: '', folder_path: '', skipR2: false, skipSupabase: false, skipQdrant: false, cover_url: ''
  });
  const [pdfFile, setPdfFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState(null);
  const [bookSearchQuery, setBookSearchQuery] = useState('');
  const [visibleBooks, setVisibleBooks] = useState(20);

  useEffect(() => {
    if (initialAddMode) {
      setIsAddingBook(true);
      onClearAddMode?.();
    }
  }, [initialAddMode]);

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
      const result = await onIngestBook(formDataToSend);
      setSubmitMessage({ type: 'success', text: (result && result.message) || 'Book ingested successfully!' });
      setFormData({
        title: '', author: '', description: '', genres: '', tags: '', level: 'beginner', language: 'English',
        isbn: '', published_in: new Date().getFullYear(), bucket_name: '', folder_path: '',
        skipR2: false, skipSupabase: false, skipQdrant: false, cover_url: ''
      });
      setPdfFile(null);
    } catch (err) {
      setSubmitMessage({ type: 'error', text: err.message || 'Failed to ingest book.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const filteredBooks = useMemo(() => {
    if (!bookSearchQuery.trim()) return allBooks;
    const q = bookSearchQuery.toLowerCase();
    return allBooks.filter(b => b.title?.toLowerCase().includes(q) || b.author?.toLowerCase().includes(q));
  }, [allBooks, bookSearchQuery]);

  return (
    <div>
      {!isAddingBook ? (
        <div className="space-y-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <h3 className="text-2xl font-display font-bold text-text">Library Catalog</h3>
              <p className="text-text3 text-sm mt-1">Manage and organize available learning resources</p>
            </div>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text3" />
                <input type="text" placeholder="Search books..." value={bookSearchQuery} onChange={e => setBookSearchQuery(e.target.value)} className="w-full bg-bg border border-border rounded-xl pl-10 pr-4 py-3 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all" />
              </div>
              <button onClick={() => setIsAddingBook(true)} className="px-6 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-500/20 shrink-0">
                <Plus className="w-5 h-5" /> Add New Book
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredBooks.slice(0, visibleBooks).map((book) => (
              <div key={book.id} className="bg-bg2 rounded-3xl border border-border overflow-hidden group hover:border-purple-500/30 transition-all shadow-sm cursor-pointer" onClick={() => onPreviewBook(book.id)}>
                <div className="aspect-[3/4] relative overflow-hidden">
                  {book.cover ? (
                    <img src={book.cover} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" alt="" />
                  ) : (
                    <div className="w-full h-full bg-bg flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                      <BookOpen className="w-16 h-16 text-text3" />
                    </div>
                  )}
                  <div className="absolute top-4 left-4">
                    <span className="px-2.5 py-1 bg-black/50 backdrop-blur-md text-white text-[10px] font-bold rounded-lg uppercase tracking-wider">{book.category}</span>
                  </div>
                </div>
                <div className="p-6 space-y-3">
                  <h4 className="text-lg font-bold text-text line-clamp-1">{book.title}</h4>
                  <p className="text-xs text-text3 font-medium">By {book.author}</p>
                  <div className="flex items-center justify-between pt-2 border-t border-border">
                    <span className="text-[10px] text-text3 font-bold uppercase">Added {book.date}</span>
                    <div className="flex items-center gap-2">
                      <button onClick={(e) => { e.stopPropagation(); onEditBook(book); }} className="p-2 hover:bg-bg rounded-lg transition-all"><Settings className="w-3.5 h-3.5 text-text3" /></button>
                      <button onClick={(e) => { e.stopPropagation(); onDeleteBook({ id: book.id, title: book.title }); }} className="p-2 hover:bg-red-500/10 rounded-lg transition-all"><XCircle className="w-3.5 h-3.5 text-red-500" /></button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {filteredBooks.length > visibleBooks && (
            <div className="flex justify-center pt-4">
              <button onClick={() => setVisibleBooks(v => v + 20)} className="px-8 py-3 bg-bg2 border border-border rounded-xl font-bold text-text hover:bg-bg hover:border-purple-500/30 transition-all flex items-center gap-2">
                <Plus className="w-4 h-4" /> Show More Books ({filteredBooks.length - visibleBooks} remaining)
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="bg-bg2 rounded-2xl border border-border p-8">
          <div className="max-w-4xl mx-auto relative">
            {isSubmitting && (
              <div className="absolute inset-0 bg-bg2/90 backdrop-blur-sm z-50 flex flex-col items-center justify-center rounded-2xl min-h-[400px]">
                <div className="w-16 h-16 border-4 border-purple-600/30 border-t-purple-600 rounded-full animate-spin mb-4"></div>
                <h4 className="text-xl font-display font-bold text-text mb-2">Ingesting Book...</h4>
                <p className="text-text3 text-sm text-center max-w-sm">Uploading PDF, analyzing table of contents, extracting chapters, and indexing vectors. This may take up to a minute.</p>
              </div>
            )}

            {submitMessage && (
              <div className="absolute inset-0 bg-bg2/95 backdrop-blur-md z-50 flex flex-col items-center justify-center rounded-2xl p-8 min-h-[400px]">
                <div className="w-20 h-20 rounded-full flex items-center justify-center mb-6">
                  {submitMessage.type === 'success' ? <CheckCircle className="w-20 h-20 text-green-500 animate-bounce" /> : <XCircle className="w-20 h-20 text-red-500 animate-pulse" />}
                </div>
                <h4 className="text-2xl font-display font-bold text-text mb-2">{submitMessage.type === 'success' ? 'Ingestion Successful!' : 'Ingestion Failed'}</h4>
                <p className="text-text3 text-center max-w-md mb-8 font-medium">{submitMessage.text}</p>
                <button onClick={() => setSubmitMessage(null)} className="px-8 py-3 bg-purple-600 text-white rounded-xl font-bold hover:bg-purple-700 transition-all shadow-lg shadow-purple-500/20">
                  {submitMessage.type === 'success' ? 'Add Another Book' : 'Try Again'}
                </button>
              </div>
            )}

            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => { setIsAddingBook(false); setSubmitMessage(null); }} className="p-2 hover:bg-bg rounded-xl transition-all text-text2 hover:text-text">
                  <ArrowLeft className="w-6 h-6" />
                </button>
                <h3 className="text-2xl font-display font-bold text-text">Ingest New Book</h3>
              </div>
              <button type="button" onClick={() => { setIsAddingBook(false); setSubmitMessage(null); }} className="text-text3 hover:text-text font-bold text-sm">Cancel</button>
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
                    <p className="text-sm font-bold text-text">{pdfFile ? pdfFile.name : 'Click or drag to upload PDF'}</p>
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
    </div>
  );
};

export default AdminBooksTab;
