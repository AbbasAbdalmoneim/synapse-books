import React, { useState } from 'react';
import { 
  Zap, 
  Upload, 
  FileText, 
  Book, 
  User, 
  Tag, 
  Layers, 
  Globe, 
  Hash, 
  Calendar, 
  Database,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X
} from 'lucide-react';

const AdminPage = () => {
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    description: '',
    genres: '',
    tags: '',
    level: 'beginner',
    language: 'english',
    isbn: '',
    published_in: new Date().getFullYear().toString(),
    bucket_name: '', // Dedicated Bucket Name
    folder_path: 'programming-books', // Path inside the bucket
    skipR2: false,
    skipSupabase: false,
    skipQdrant: false
  });
  
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null); // { type: 'success' | 'error', message: '' }
  const [progress, setProgress] = useState('');

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setStatus({ type: 'error', message: 'Please upload a PDF file' });
      return;
    }

    setLoading(true);
    setStatus(null);
    setProgress('Uploading and processing book...');

    const data = new FormData();
    data.append('pdf', file);
    Object.keys(formData).forEach(key => {
      if (key === 'genres' || key === 'tags') {
        const array = formData[key].split(',').map(item => item.trim()).filter(item => item !== '');
        data.append(key, JSON.stringify(array));
      } else {
        data.append(key, formData[key]);
      }
    });

    try {
      const response = await fetch('http://localhost:4000/api/admin/ingest-book', {
        method: 'POST',
        body: data,
      });

      const result = await response.json();

      if (response.ok) {
        const services = [];
        if (!formData.skipR2) services.push('R2');
        if (!formData.skipSupabase) services.push('Supabase');
        if (!formData.skipQdrant) services.push('Qdrant');
        
        const serviceList = services.length > 0 
          ? ` (Updated: ${services.join(', ')})` 
          : ' (Metadata only)';

        setStatus({ 
          type: 'success', 
          message: `Successfully ingested: ${formData.title}${serviceList}` 
        });
        setFormData({
          title: '',
          author: '',
          description: '',
          genres: '',
          tags: '',
          level: 'beginner',
          language: 'english',
          isbn: '',
          published_in: new Date().getFullYear().toString(),
          bucket_name: '',
          folder_path: 'programming-books',
          skipR2: false,
          skipSupabase: false,
          skipQdrant: false
        });
        setFile(null);
      } else {
        setStatus({ type: 'error', message: result.error || 'Failed to ingest book' });
      }
    } catch (error) {
      setStatus({ type: 'error', message: 'Network error or server is down' });
    } finally {
      setLoading(false);
      setProgress('');
    }
  };

  return (
    <div className="min-h-screen bg-bg text-text font-sans antialiased text-white p-8">
      {/* --- HEADER --- */}
      <div className="max-w-4xl mx-auto mb-12 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-accent to-pink flex items-center justify-center shadow-glow">
            <Zap className="w-7 h-7 text-white fill-white" />
          </div>
          <div>
            <h1 className="font-syne font-extrabold text-3xl tracking-tighter">Admin Portal</h1>
            <p className="text-text3 text-sm font-bold uppercase tracking-widest">Book Ingestion Engine</p>
          </div>
        </div>
      </div>

      <main className="max-w-4xl mx-auto">
        <div className="bg-card border border-white/10 rounded-[40px] p-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-accent/5 rounded-full blur-3xl -mr-20 -mt-20" />
          
          <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
            {/* --- BASIC INFO --- */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                  <Book className="w-3 h-3" /> Book Title
                </label>
                <input 
                  required
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  placeholder="e.g. Clean Code"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                  <User className="w-3 h-3" /> Author
                </label>
                <input 
                  required
                  name="author"
                  value={formData.author}
                  onChange={handleInputChange}
                  placeholder="e.g. Robert C. Martin"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner"
                />
              </div>
            </div>

            {/* --- DESCRIPTION --- */}
            <div className="space-y-2">
              <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                <FileText className="w-3 h-3" /> Description
              </label>
              <textarea 
                required
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                placeholder="Brief summary of the book..."
                rows="4"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner resize-none"
              />
            </div>

            {/* --- TAXONOMY --- */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                  <Tag className="w-3 h-3" /> Genres (comma separated)
                </label>
                <input 
                  name="genres"
                  value={formData.genres}
                  onChange={handleInputChange}
                  placeholder="Programming, Tech, Engineering"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                  <Tag className="w-3 h-3" /> Tags (comma separated)
                </label>
                <input 
                  name="tags"
                  value={formData.tags}
                  onChange={handleInputChange}
                  placeholder="Clean Code, Best Practices"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner"
                />
              </div>
            </div>

            {/* --- METADATA --- */}
            <div className="grid md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                  <Layers className="w-3 h-3" /> Level
                </label>
                <select 
                  name="level"
                  value={formData.level}
                  onChange={handleInputChange}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner appearance-none"
                >
                  <option value="beginner" className="bg-bg2">Beginner</option>
                  <option value="intermediate" className="bg-bg2">Intermediate</option>
                  <option value="advanced" className="bg-bg2">Advanced</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                  <Globe className="w-3 h-3" /> Language
                </label>
                <input 
                  name="language"
                  value={formData.language}
                  onChange={handleInputChange}
                  placeholder="English"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                  <Hash className="w-3 h-3" /> ISBN
                </label>
                <input 
                  name="isbn"
                  value={formData.isbn}
                  onChange={handleInputChange}
                  placeholder="978-0132350884"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner"
                />
              </div>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                  <Calendar className="w-3 h-3" /> Published In (Year)
                </label>
                <input 
                  type="number"
                  name="published_in"
                  value={formData.published_in}
                  onChange={handleInputChange}
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner"
                />
              </div>
              <div className="space-y-2">
                <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                  <Database className="w-3 h-3" /> R2 Bucket Name
                </label>
                <input 
                  name="bucket_name"
                  value={formData.bucket_name}
                  onChange={handleInputChange}
                  placeholder="e.g. books-pdfs"
                  className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                <Database className="w-3 h-3" /> R2 Folder Path
              </label>
              <input 
                name="folder_path"
                value={formData.folder_path}
                onChange={handleInputChange}
                placeholder="e.g. programming/web"
                className="w-full bg-white/5 border border-white/10 rounded-2xl px-6 py-4 text-sm focus:border-accent/50 transition-all outline-none font-bold tracking-tight shadow-inner"
              />
            </div>

            {/* --- PIPELINE TOGGLES --- */}
            <div className="grid md:grid-cols-3 gap-6 bg-white/5 p-6 rounded-2xl border border-white/10">
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  name="skipR2"
                  checked={formData.skipR2}
                  onChange={handleInputChange}
                  className="w-5 h-5 accent-accent bg-white/5 border-white/10 rounded focus:ring-accent"
                />
                <span className="font-bold text-sm">Skip R2 Upload</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  name="skipSupabase"
                  checked={formData.skipSupabase}
                  onChange={handleInputChange}
                  className="w-5 h-5 accent-accent bg-white/5 border-white/10 rounded focus:ring-accent"
                />
                <span className="font-bold text-sm">Skip Supabase</span>
              </label>
              <label className="flex items-center gap-3 cursor-pointer">
                <input 
                  type="checkbox"
                  name="skipQdrant"
                  checked={formData.skipQdrant}
                  onChange={handleInputChange}
                  className="w-5 h-5 accent-accent bg-white/5 border-white/10 rounded focus:ring-accent"
                />
                <span className="font-bold text-sm">Skip Qdrant</span>
              </label>
            </div>

            {/* --- FILE UPLOAD --- */}
            <div className="space-y-2">
              <label className="text-[11px] font-black uppercase tracking-[0.2em] text-text3 ml-4 flex items-center gap-2">
                <Upload className="w-3 h-3" /> PDF File
              </label>
              <div className="relative group cursor-pointer">
                <input 
                  type="file"
                  accept=".pdf"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                />
                <div className={`border-2 border-dashed ${file ? 'border-green/40 bg-green/5' : 'border-white/10 bg-white/5'} rounded-3xl p-10 flex flex-col items-center justify-center gap-4 transition-all group-hover:border-accent/40`}>
                  <div className={`w-14 h-14 rounded-2xl ${file ? 'bg-green/20 text-green' : 'bg-accent/10 text-accent'} flex items-center justify-center shadow-inner`}>
                    <Upload className="w-7 h-7" />
                  </div>
                  <div className="text-center">
                    <p className="font-bold text-lg">{file ? file.name : 'Choose a PDF file'}</p>
                    <p className="text-text3 text-xs uppercase tracking-widest font-black mt-1">or drag and drop it here</p>
                  </div>
                </div>
              </div>
            </div>

            {/* --- STATUS MESSAGES --- */}
            {status && (
              <div className={`p-6 rounded-2xl flex items-center gap-4 border ${status.type === 'success' ? 'bg-green/10 border-green/20 text-green' : 'bg-pink/10 border-pink/20 text-pink'}`}>
                {status.type === 'success' ? <CheckCircle2 className="w-6 h-6 flex-shrink-0" /> : <AlertCircle className="w-6 h-6 flex-shrink-0" />}
                <p className="font-bold text-sm">{status.message}</p>
                <button type="button" onClick={() => setStatus(null)} className="ml-auto">
                  <X className="w-4 h-4 opacity-50 hover:opacity-100" />
                </button>
              </div>
            )}

            {/* --- SUBMIT BUTTON --- */}
            <button 
              type="submit"
              disabled={loading}
              className={`w-full bg-accent text-white font-extrabold py-5 rounded-2xl shadow-glow transition-all hover:scale-[1.01] active:scale-[0.99] flex items-center justify-center gap-3 text-lg tracking-tight ${loading ? 'opacity-70 cursor-not-allowed' : ''}`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-6 h-6 animate-spin" />
                  {progress || 'Processing...'}
                </>
              ) : (
                <>
                  Ingest Book to Pipeline <Zap className="w-5 h-5" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* --- PIPELINE INFO --- */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-4 gap-6">
          {[
            { step: '01', title: 'R2 Storage', desc: 'Secure cloud upload' },
            { step: '02', title: 'AI Extraction', desc: 'Chapter detection' },
            { step: '03', title: 'Embeddings', desc: 'Neural vectorization' },
            { step: '04', title: 'Qdrant', desc: 'Semantic indexing' }
          ].map((item, i) => (
            <div key={i} className="bg-card2 border border-white/5 p-6 rounded-3xl relative overflow-hidden group">
               <span className="absolute top-4 right-6 text-4xl font-black text-white/5 group-hover:text-white/10 transition-colors font-syne">{item.step}</span>
               <h4 className="font-syne font-black text-sm uppercase tracking-widest text-white mb-2">{item.title}</h4>
               <p className="text-text3 text-[11px] font-bold uppercase tracking-wider">{item.desc}</p>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
};

export default AdminPage;
