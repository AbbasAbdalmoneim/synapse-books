import { useState, useEffect, useRef } from 'react';
import { apiFetch, toAbsoluteUrl } from '../lib/api';
import { MessageCircle, Search, Trash2, ChevronDown, ChevronUp, Loader2, ArrowUp, Hash, Calendar, ExternalLink, Eye, Check } from 'lucide-react';
import ConfirmModal from './ConfirmModal';
import { renderContent, CodeBlock } from '../lib/renderContent';

const sortOptions = [
  { value: 'new', label: 'Newest' },
  { value: 'top', label: 'Top Voted' }
];

const CustomSelect = ({ value, onChange, options, placeholder }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectedOption = options.find(opt => opt.value === value);

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="px-4 py-2 bg-bg hover:bg-bg3 border border-border rounded-xl text-xs md:text-sm font-bold text-text hover:border-accent/40 focus:border-accent focus:ring-4 focus:ring-accent/10 focus:outline-none transition-all duration-200 cursor-pointer shadow-sm flex items-center gap-6 min-w-[140px] justify-between hover:scale-[1.01]"
      >
        <span className="truncate">{selectedOption ? selectedOption.label : placeholder}</span>
        <ChevronDown className={`w-4 h-4 text-text3 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-full min-w-[180px] bg-bg2/95 backdrop-blur-xl border border-border rounded-2xl shadow-xl z-50 overflow-hidden py-1.5 animate-in fade-in slide-in-from-top-2 duration-150">
          <div className="max-h-60 overflow-y-auto scrollbar-thin scrollbar-thumb-border">
            {options.map((opt) => (
              <button
                key={opt.value}
                onClick={() => {
                  onChange(opt.value);
                  setIsOpen(false);
                }}
                className={`w-full text-left px-4 py-2.5 text-xs md:text-sm transition-colors duration-150 font-bold flex items-center justify-between cursor-pointer
                  ${value === opt.value 
                    ? 'bg-accent-soft text-accent' 
                    : 'text-text2 hover:bg-bg hover:text-text'
                  }`}
              >
                <span>{opt.label}</span>
                {value === opt.value && <Check className="w-4 h-4 text-accent" />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default function AdminCommunity({ onNavigate }) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('new');
  const [expandedPost, setExpandedPost] = useState(null);
  const [comments, setComments] = useState({});
  const [commentsLoading, setCommentsLoading] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [confirmType, setConfirmType] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const fetchPosts = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await apiFetch(`/api/community/posts?sort=${sort}&limit=50`);
      if (!res.ok) throw new Error('Failed to fetch posts');
      const data = await res.json();
      setPosts(data.posts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchPosts(); }, [sort]);

  const fetchComments = async (postId) => {
    setCommentsLoading(prev => ({ ...prev, [postId]: true }));
    try {
      const res = await apiFetch(`/api/community/posts/${postId}/comments`);
      const data = await res.json();
      setComments(prev => ({ ...prev, [postId]: data.comments || [] }));
    } catch {
      setComments(prev => ({ ...prev, [postId]: [] }));
    } finally {
      setCommentsLoading(prev => ({ ...prev, [postId]: false }));
    }
  };

  const togglePost = (postId) => {
    if (expandedPost === postId) {
      setExpandedPost(null);
      return;
    }
    setExpandedPost(postId);
    if (!comments[postId]) fetchComments(postId);
  };

  const handleDeletePost = async () => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/community/posts/${confirmDelete}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Delete failed');
      }
      setPosts(prev => prev.filter(p => p.id !== confirmDelete));
      setComments(prev => { const c = { ...prev }; delete c[confirmDelete]; return c; });
      showFeedback('Post deleted successfully');
    } catch (err) {
      showFeedback(err.message, 'error');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    if (!confirmDelete) return;
    setDeleting(true);
    try {
      const res = await apiFetch(`/api/community/posts/comments/${commentId}`, { method: 'DELETE' });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Delete failed');
      }
      setComments(prev => ({
        ...prev,
        [postId]: (prev[postId] || []).filter(c => c.id !== commentId),
      }));
      showFeedback('Comment deleted successfully');
    } catch (err) {
      showFeedback(err.message, 'error');
    } finally {
      setDeleting(false);
      setConfirmDelete(null);
      setConfirmType(null);
    }
  };

  const requestDeletePost = (postId) => {
    setConfirmType('post');
    setConfirmDelete(postId);
  };

  const requestDeleteComment = (postId, commentId) => {
    setConfirmType('comment');
    setConfirmDelete({ postId, commentId });
  };

  const handleConfirm = () => {
    if (confirmType === 'post') handleDeletePost();
    else if (confirmType === 'comment') handleDeleteComment(confirmDelete.postId, confirmDelete.commentId);
  };

  const showFeedback = (msg, type = 'success') => {
    setFeedback({ msg, type });
    setTimeout(() => setFeedback(null), 3500);
  };

  const filteredPosts = posts.filter(p =>
    !search.trim() ||
    p.title?.toLowerCase().includes(search.toLowerCase()) ||
    p.author_name?.toLowerCase().includes(search.toLowerCase()) ||
    (p.tags || []).some(t => t.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className="bg-bg2 rounded-2xl border border-border overflow-hidden">
      {feedback && (
        <div className={`fixed top-6 right-6 z-50 px-5 py-3 rounded-xl shadow-2xl text-sm font-semibold flex items-center gap-3 animate-in slide-in-from-right-5 fade-in duration-200 ${
          feedback.type === 'success' ? 'bg-green-600 text-white' : 'bg-red-600 text-white'
        }`}>
          {feedback.msg}
        </div>
      )}

      <ConfirmModal
        isOpen={!!confirmDelete}
        onCancel={() => { setConfirmDelete(null); setConfirmType(null); }}
        onConfirm={handleConfirm}
        title={confirmType === 'post' ? 'Delete Post' : 'Delete Comment'}
        message={confirmType === 'post'
          ? 'Are you sure you want to delete this post? This action cannot be undone and will remove all associated comments.'
          : 'Are you sure you want to delete this comment? This action cannot be undone.'}
        confirmText="Delete"
        confirmVariant="danger"
        isLoading={deleting}
      />

      <div className="p-6 border-b border-border flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-lg font-display font-bold text-text">Community Management</h3>
          <p className="text-xs text-text3 mt-1">Manage all posts and comments</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative w-full md:w-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text3" />
            <input type="text" value={search} onChange={e => setSearch(e.target.value)}
              placeholder="Search posts..." className="w-full md:w-64 bg-bg border border-border rounded-xl pl-10 pr-4 py-2 text-sm text-text focus:outline-none focus:ring-2 focus:ring-purple-500/20 transition-all" />
          </div>
          <CustomSelect value={sort} onChange={setSort} options={sortOptions} placeholder="Newest" />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-text3" />
        </div>
      ) : error ? (
        <div className="p-6 text-red-500 text-sm">{error}</div>
      ) : filteredPosts.length === 0 ? (
        <div className="p-6 text-text3 text-sm text-center py-20">
          <MessageCircle className="w-12 h-12 mx-auto mb-3 opacity-30" />
          {search ? 'No posts match your search.' : 'No community posts yet.'}
        </div>
      ) : (
        <div className="divide-y divide-border">
          {filteredPosts.map(post => (
            <div key={post.id} className="hover:bg-bg/30 transition-colors">
              <div className="px-6 py-4 flex items-start gap-4">
                <div className="flex items-center gap-2 text-sm text-text3 shrink-0 mt-0.5 min-w-[60px]">
                  <ArrowUp className="w-3.5 h-3.5" />
                  <span className="font-medium text-text">{post.upvotes || 0}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-bold text-text truncate">{post.title}</span>
                    {(post.tags || []).slice(0, 2).map(tag => (
                      <span key={tag} className="text-[10px] px-2 py-0.5 bg-accent/10 text-accent rounded-full font-medium shrink-0">
                        <Hash className="w-2.5 h-2.5 inline" />{tag}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-3 text-xs text-text3">
                    <span className="font-medium text-text2">{post.author_name || 'Anonymous'}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />{new Date(post.created_at).toLocaleDateString()}</span>
                    <span className="flex items-center gap-1"><MessageCircle className="w-3 h-3" />{post.comments_count || 0}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button onClick={() => togglePost(post.id)}
                    className="p-2 text-text3 hover:text-text hover:bg-bg3 rounded-lg transition-all cursor-pointer">
                    {expandedPost === post.id ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  <button onClick={() => requestDeletePost(post.id)}
                    className="p-2 text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {expandedPost === post.id && (
                <div className="px-6 pb-4 pl-[104px]">
                  <div className="mb-3 leading-relaxed [&_p]:my-1.5 [&_pre]:my-2 [&_img]:my-2 [&_img]:rounded-xl [&_img]:border [&_img]:border-border">
                    {post.content ? renderContent(post.content) : <span className="text-text3 text-sm">No content</span>}
                  </div>
                  {post.code && (
                    <div className="mb-4">
                      <CodeBlock language={post.code_language || 'text'} code={post.code} />
                    </div>
                  )}

                  <div className="border-t border-border pt-3 mt-3">
                    <h4 className="text-xs font-bold text-text3 uppercase tracking-wider mb-2">Comments ({post.comments_count || 0})</h4>
                    {commentsLoading[post.id] ? (
                      <Loader2 className="w-4 h-4 animate-spin text-text3" />
                    ) : comments[post.id]?.length > 0 ? (
                      <div className="space-y-2 max-h-48 overflow-y-auto">
                        {comments[post.id].map(comment => (
                          <div key={comment.id} className="flex items-start gap-3 bg-bg/50 rounded-lg p-3">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-cyan-500 to-purple-600 flex items-center justify-center text-white text-[10px] font-bold shrink-0 overflow-hidden">
                              {comment.author_avatar ? (
                                <img src={toAbsoluteUrl(comment.author_avatar)} className="w-full h-full object-cover" alt="" />
                              ) : (
                                '?'
                              )}
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-xs font-bold text-text">{comment.author_name || 'Anonymous'}</span>
                                <span className="text-[10px] text-text3">{new Date(comment.created_at).toLocaleDateString()}</span>
                              </div>
                              <div className="text-xs text-text2 [&_p]:my-0.5 [&_pre]:text-[10px]">{renderContent(comment.content)}</div>
                            </div>
                            <button onClick={() => requestDeleteComment(post.id, comment.id)}
                              className="p-1.5 text-red-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all cursor-pointer shrink-0">
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-text3">No comments yet.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
