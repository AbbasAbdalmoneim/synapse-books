import React, { useState, useRef, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch } from '../lib/api';
import { Code2, X, Loader2, ArrowLeft, Hash, ChevronDown, ChevronRight, Image as ImageIcon, Trash2 } from 'lucide-react';

const LANGUAGES = [
  { label: 'Python', value: 'python' },
  { label: 'JavaScript', value: 'javascript' },
  { label: 'TypeScript', value: 'typescript' },
  { label: 'JSX', value: 'jsx' },
  { label: 'TSX', value: 'tsx' },
  { label: 'HTML', value: 'html' },
  { label: 'CSS', value: 'css' },
  { label: 'Java', value: 'java' },
  { label: 'C++', value: 'cpp' },
  { label: 'C#', value: 'csharp' },
  { label: 'Go', value: 'go' },
  { label: 'Rust', value: 'rust' },
  { label: 'SQL', value: 'sql' },
  { label: 'JSON', value: 'json' },
  { label: 'YAML', value: 'yaml' },
  { label: 'XML', value: 'xml' },
  { label: 'Bash', value: 'bash' },
  { label: 'Ruby', value: 'ruby' },
  { label: 'PHP', value: 'php' },
  { label: 'Dart', value: 'dart' },
  { label: 'Swift', value: 'swift' },
  { label: 'Kotlin', value: 'kotlin' },
  { label: 'Scala', value: 'scala' },
  { label: 'R', value: 'r' },
];

const CreatePostPage = ({ onBack, onNavigate }) => {
  const { user } = useAuth();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [code, setCode] = useState('');
  const [codeLang, setCodeLang] = useState('python');
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [langOpen, setLangOpen] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [uploadedImages, setUploadedImages] = useState([]);
  const langRef = useRef(null);
  const fileInputRef = useRef(null);

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiFetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload failed');
      const { url } = await res.json();
      setUploadedImages(prev => [...prev, url]);
    } catch (err) {
      setError(err.message);
    } finally {
      setImageUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const removeImage = (url) => setUploadedImages(prev => prev.filter(u => u !== url));

  useEffect(() => {
    if (!langOpen) return;
    const handler = (e) => {
      if (langRef.current && !langRef.current.contains(e.target)) setLangOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [langOpen]);

  const addTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const t = tagInput.trim().replace(/^#/, '');
      if (t && !tags.includes(t) && tags.length < 5) setTags(prev => [...prev, t]);
      setTagInput('');
    }
  };

  const removeTag = (tag) => setTags(prev => prev.filter(t => t !== tag));

  const handleSubmit = async () => {
    if (!title.trim()) { setError('Title is required.'); return; }
    if (!content.trim() && !code.trim()) { setError('Content or code is required.'); return; }
    setSubmitting(true);
    setError(null);
    try {
      const imageMd = uploadedImages.map(u => `![image](${u})`).join('\n');
      const finalContent = content.trim() + (imageMd ? '\n\n' + imageMd : '');
      const res = await apiFetch('/api/community/posts', {
        method: 'POST',
        body: JSON.stringify({ title: title.trim(), content: finalContent, code: code.trim(), code_language: codeLang, tags }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create post');
      if (onNavigate) onNavigate('Post Detail', null, null, null, false, null, data.post.id);
      else if (onBack) onBack();
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-10">
      {onBack && (
        <button onClick={onBack} className="flex items-center gap-2 text-text3 hover:text-accent transition-all text-sm font-semibold mb-6 cursor-pointer">
          <ArrowLeft className="w-4 h-4" /> Back to Community
        </button>
      )}

      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-text mb-2">Create a New Post</h1>
        <p className="text-text2">Share your knowledge, ask questions, or start a discussion.</p>
      </div>

      <div className="bg-bg2 rounded-2xl p-6 md:p-8 border border-border shadow-sm space-y-7">
        {error && (
          <div className="px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm">{error}</div>
        )}

        <div>
          <label className="block text-sm font-semibold text-text mb-2">Title</label>
          <input
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g., Is backend engineering hard?"
            maxLength={200}
            className="w-full px-4 py-3 text-lg font-medium text-text bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all placeholder:text-text3"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-text mb-2">Content</label>
          <div className="flex items-center gap-1 mb-1.5">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={imageUploading}
              className="w-8 h-8 flex items-center justify-center text-text3 hover:text-text hover:bg-bg3 rounded-lg transition-all cursor-pointer disabled:opacity-50"
              title="Add Image"
            >
              {imageUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
            </button>
            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />
          </div>
          <textarea
            value={content}
            onChange={e => setContent(e.target.value)}
            placeholder="Describe your question, idea, or experience..."
            rows={6}
            maxLength={10000}
            className="w-full px-4 py-3 text-base text-text bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all placeholder:text-text3 leading-relaxed resize-none"
          />
          {uploadedImages.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-3">
              {uploadedImages.map(url => (
                <div key={url} className="relative group">
                  <img src={url} alt="upload" className="w-24 h-24 object-cover rounded-lg border border-border" />
                  <button
                    onClick={() => removeImage(url)}
                    className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer hover:bg-red-600"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div>
          <label className="block text-sm font-semibold text-text mb-2">Code <span className="text-text3 font-normal">(optional)</span></label>
          <div ref={langRef} className="relative mb-2">
            <button
              type="button"
              onClick={() => setLangOpen(prev => !prev)}
              className="flex items-center gap-2 px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text hover:border-accent/50 transition-all cursor-pointer w-full max-w-[200px]"
            >
              <Code2 className="w-4 h-4 text-accent" />
              <span className="font-medium">{LANGUAGES.find(l => l.value === codeLang)?.label || 'Language'}</span>
              <ChevronDown className="w-3.5 h-3.5 text-text3 ml-auto" />
            </button>
            {langOpen && (
              <div className="absolute top-full left-0 mt-1 z-50 bg-bg2 border border-border rounded-xl shadow-2xl p-1.5 min-w-[180px] max-h-64 overflow-y-auto">
                {LANGUAGES.map(lang => (
                  <button
                    key={lang.value}
                    type="button"
                    onClick={() => { setCodeLang(lang.value); setLangOpen(false); }}
                    className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all cursor-pointer ${codeLang === lang.value ? 'bg-accent/10 text-accent font-semibold' : 'text-text2 hover:text-text hover:bg-bg3'}`}
                  >
                    {lang.label}
                  </button>
                ))}
              </div>
            )}
          </div>
          <textarea
            value={code}
            onChange={e => setCode(e.target.value)}
            placeholder="Paste your code here..."
            rows={10}
            className="w-full px-4 py-3 text-sm font-mono text-gray-200 bg-[#1e1e1e] border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all placeholder:text-gray-500 leading-relaxed resize-none"
            spellCheck={false}
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-text mb-2">Tags <span className="text-text3 font-normal">(max 5)</span></label>
          <div className="flex flex-wrap gap-2 mb-2">
            {tags.map(tag => (
              <span key={tag} className="px-3 py-1.5 bg-accent/10 text-accent rounded-lg text-sm font-medium border border-accent/20 flex items-center gap-1.5">
                <Hash className="w-3 h-3" />{tag}
                <button onClick={() => removeTag(tag)} className="hover:text-red-500 transition-colors cursor-pointer"><X className="w-3 h-3" /></button>
              </span>
            ))}
          </div>
          <input
            value={tagInput}
            onChange={e => setTagInput(e.target.value)}
            onKeyDown={addTag}
            placeholder="Type a tag and press Enter"
            disabled={tags.length >= 5}
            maxLength={30}
            className="w-full px-4 py-2.5 text-sm text-text bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all placeholder:text-text3 disabled:opacity-50"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
          {onBack && (
            <button onClick={onBack} className="px-5 py-2.5 text-text3 hover:text-text font-medium text-sm transition-all cursor-pointer">Cancel</button>
          )}
          <button
            onClick={handleSubmit}
            disabled={submitting || !title.trim() || (!content.trim() && !code.trim())}
            className="px-6 py-2.5 bg-accent text-white rounded-xl font-semibold text-sm hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
          >
            {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
            {submitting ? 'Posting...' : 'Create Post'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CreatePostPage;
