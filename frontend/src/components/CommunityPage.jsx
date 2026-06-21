import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { apiFetch, toAbsoluteUrl } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmModal from './ConfirmModal';
import { renderContent, CodeBlock, detectLanguage } from '../lib/renderContent';
import {
  ArrowUp, ArrowDown, MessageSquare, Share2, Bookmark, Flame,
  Plus, X, Loader2, AlertCircle, Send, Hash, Trash2, ChevronDown, ChevronUp,
  BookmarkCheck, Search, Bold, Italic, Code2, Image as ImageIcon, Activity
} from 'lucide-react';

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

function formatTag(tag) {
  return tag
    .split(/[\s_\-./]+/)
    .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
    .join(' ');
}

function timeAgo(dateStr) {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  if (diffMins < 1) return 'just now';
  if (diffMins < 60) return `${diffMins}m ago`;
  const diffHours = Math.floor(diffMins / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

const TAG_COLORS = [
  'bg-purple-600', 'bg-cyan-500', 'bg-orange-500',
  'bg-green-500', 'bg-pink-500', 'bg-blue-500',
  'bg-yellow-500', 'bg-red-500',
];

const ALL_SORT_TABS = [
  { key: 'top', label: 'Top' },
  { key: 'new', label: 'New' },
  { key: 'trending', label: 'Trending' },
  { key: 'mine', label: 'My Posts' },
  { key: 'saved', label: 'Saved' },
];

const CommunityPage = ({ onNotify, onNavigate }) => {
  const { addToast } = useToast();
  const { user, isAuthenticated, isAdmin } = useAuth();
  const SORT_TABS = isAuthenticated ? ALL_SORT_TABS : ALL_SORT_TABS.filter(t => t.key === 'top' || t.key === 'new' || t.key === 'trending');
  const requireAuth = (msg) => {
    if (!isAuthenticated) {
      onNotify?.(msg || 'Please log in to interact with the community.');
      return false;
    }
    return true;
  };
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [sort, setSort] = useState('top');
  const [trendingTopics, setTrendingTopics] = useState([]);
  const [popularTags, setPopularTags] = useState([]);
  const [votingPosts, setVotingPosts] = useState(new Set());
  const [expandedComments, setExpandedComments] = useState({});
  const [comments, setComments] = useState({});
  const [commentsLoading, setCommentsLoading] = useState({});
  const [newComment, setNewComment] = useState({});
  const [commentSubmitting, setCommentSubmitting] = useState({});
  const [deletingComments, setDeletingComments] = useState({});
  const [shareFeedback, setShareFeedback] = useState(null);
  const [deletingPosts, setDeletingPosts] = useState({});
  const [confirmDelete, setConfirmDelete] = useState(null);
  const [langPickerOpen, setLangPickerOpen] = useState(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [activeTag, setActiveTag] = useState(null);
  const [todayActivity, setTodayActivity] = useState(0);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showAllTrending, setShowAllTrending] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newCodeLang, setNewCodeLang] = useState('python');
  const [newTagInput, setNewTagInput] = useState('');
  const [newTags, setNewTags] = useState([]);
  const [newUploadedImages, setNewUploadedImages] = useState([]);
  const [newSubmitting, setNewSubmitting] = useState(false);
  const [newError, setNewError] = useState(null);
  const [newLangOpen, setNewLangOpen] = useState(false);
  const [newImageUploading, setNewImageUploading] = useState(false);
  const newLangRef = useRef(null);
  const newFileInputRef = useRef(null);

  const insertCodeBlock = (taId, lang) => {
    setLangPickerOpen(null);
    const ta = document.getElementById(taId);
    if (!ta) return;
    const start = ta.selectionStart, end = ta.selectionEnd;
    const text = ta.value;
    const selected = text.substring(start, end);
    const codeContent = selected || `print("hello")`;
    const insertion = `\`\`\`${lang}\n${codeContent}\n\`\`\``;
    const newText = text.substring(0, start) + insertion + text.substring(end);
    ta.value = newText;
    ta.dispatchEvent(new Event('input', { bubbles: true }));
    setTimeout(() => { ta.focus(); ta.setSelectionRange(start, start + insertion.length); }, 0);
  };

  const filteredPosts = useMemo(() => {
    let result = posts;
    if (activeTag) {
      const q = activeTag.toLowerCase();
      result = result.filter(p => (p.tags || []).some(t => t.toLowerCase() === q));
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(p =>
        p.title?.toLowerCase().includes(q) ||
        p.content?.toLowerCase().includes(q) ||
        (p.tags || []).some(t => t.toLowerCase().includes(q)) ||
        p.author_name?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [posts, searchQuery, activeTag]);

  useEffect(() => {
    if (!langPickerOpen) return;
    const handler = (e) => {
      if (!e.target.closest('.lang-picker') && !e.target.closest('.code-block-btn')) {
        setLangPickerOpen(null);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [langPickerOpen]);

  // ── Fetch posts ─────────────────────────────────────────────
  const fetchPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      let url = `/api/community/posts?sort=${sort}`;
      if (sort === 'mine' || sort === 'saved') {
        url += `&${sort}=true`;
      }
      const res = await apiFetch(url);
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.message || `Server error (${res.status})`);
      }
      const data = await res.json();
      setPosts(data.posts || []);
      setTrendingTopics(data.trending || []);
      setPopularTags(data.popular || []);
      setTodayActivity(data.todayActivity ?? 0);
      setShowAllTrending(false);
    } catch (err) {
      console.error('Fetch posts error:', err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [sort]);

  useEffect(() => { fetchPosts(); }, [fetchPosts]);

  useEffect(() => {
    if (!isAuthenticated && (sort === 'mine' || sort === 'saved')) {
      setSort('top');
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (showCreateModal) {
      window.dispatchEvent(new CustomEvent('sidebar:collapse'));
    }
  }, [showCreateModal]);

  // ── Voting ──────────────────────────────────────────────────
  const handleVote = async (postId, voteType) => {
    if (!requireAuth()) return;
    if (votingPosts.has(postId)) return;
    setVotingPosts(prev => new Set(prev).add(postId));
    const prevPosts = posts;

    setPosts(prev => prev.map(p => {
      if (p.id !== postId) return p;
      const oldVote = p.userVote || 0;
      const newVote = oldVote === voteType ? 0 : voteType;
      return { ...p, userVote: newVote, upvotes: (p.upvotes || 0) + newVote - oldVote };
    }));

    try {
      const res = await apiFetch(`/api/community/posts/${postId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ voteType }),
      });
      if (!res.ok) throw new Error('Vote failed');
      const data = await res.json();
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, upvotes: data.upvotes, userVote: data.userVote } : p
      ));
    } catch (err) {
      setPosts(prevPosts);
      console.error('Vote error:', err);
    } finally {
      setVotingPosts(prev => { const n = new Set(prev); n.delete(postId); return n; });
    }
  };

  // ── Save toggle ─────────────────────────────────────────────
  const handleSave = async (postId) => {
    if (!requireAuth()) return;
    setPosts(prev => prev.map(p =>
      p.id === postId ? { ...p, isSaved: !p.isSaved } : p
    ));

    try {
      const res = await apiFetch(`/api/community/posts/${postId}/save`, { method: 'POST' });
      if (!res.ok) throw new Error('Save failed');
      const data = await res.json();
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, isSaved: data.isSaved } : p
      ));
    } catch (err) {
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, isSaved: !p.isSaved } : p
      ));
      console.error('Save error:', err);
    }
  };

  // ── Share ───────────────────────────────────────────────────
  const handleShare = async (post) => {
    const url = `${window.location.origin}/?page=Community&post=${post.id}`;
    try {
      await navigator.clipboard.writeText(url);
      setShareFeedback(post.id);
      setTimeout(() => setShareFeedback(null), 2000);
    } catch {
      prompt('Copy this link:', url);
    }
  };

  // ── Delete post ──────────────────────────────────────────────
  const handleDeletePost = async (postId) => {
    if (deletingPosts[postId]) return;
    setConfirmDelete(postId);
  };

  const confirmDeletePost = async () => {
    const postId = confirmDelete;
    if (!postId) return;
    setDeletingPosts(prev => ({ ...prev, [postId]: true }));
    try {
      const res = await apiFetch(`/api/community/posts/${postId}`, { method: 'DELETE' });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Delete failed');
      }
      setPosts(prev => prev.filter(p => p.id !== postId));
      setConfirmDelete(null);
    } catch (err) {
      addToast({ message: err.message, type: 'error' });
    } finally {
      setDeletingPosts(prev => ({ ...prev, [postId]: false }));
    }
  };

  // ── Comments ────────────────────────────────────────────────
  const toggleComments = async (postId) => {
    const willExpand = !expandedComments[postId];
    setExpandedComments(prev => ({ ...prev, [postId]: willExpand }));
    if (!willExpand) return;

    if (comments[postId]) return;
    setCommentsLoading(prev => ({ ...prev, [postId]: true }));
    try {
      const res = await apiFetch(`/api/community/posts/${postId}/comments`);
      if (!res.ok) throw new Error('Failed to load comments');
      const data = await res.json();
      setComments(prev => ({ ...prev, [postId]: data.comments || [] }));
    } catch (err) {
      console.error('Comments error:', err);
    } finally {
      setCommentsLoading(prev => ({ ...prev, [postId]: false }));
    }
  };

  const handleAddComment = async (postId) => {
    const text = newComment[postId]?.trim();
    if (!text) return;
    if (!requireAuth()) return;
    setCommentSubmitting(prev => ({ ...prev, [postId]: true }));
    try {
      const res = await apiFetch(`/api/community/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: text }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Failed to add comment');
      }
      const data = await res.json();
      setComments(prev => ({ ...prev, [postId]: [...(prev[postId] || []), data.comment] }));
      setNewComment(prev => ({ ...prev, [postId]: '' }));
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, comments_count: (p.comments_count || 0) + 1 } : p
      ));
    } catch (err) {
      addToast({ message: err.message, type: 'error' });
    } finally {
      setCommentSubmitting(prev => ({ ...prev, [postId]: false }));
    }
  };

  const handleDeleteComment = async (postId, commentId) => {
    if (deletingComments[commentId]) return;
    setDeletingComments(prev => ({ ...prev, [commentId]: true }));
    try {
      const res = await apiFetch(`/api/community/posts/comments/${commentId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Delete failed');
      setComments(prev => ({
        ...prev,
        [postId]: (prev[postId] || []).filter(c => c.id !== commentId),
      }));
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...p, comments_count: Math.max(0, (p.comments_count || 0) - 1) } : p
      ));
    } catch (err) {
      console.error('Delete comment error:', err);
    } finally {
      setDeletingComments(prev => ({ ...prev, [commentId]: false }));
    }
  };

  // ── Create Post ──────────────────────────────────────────────
  const handleNewImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setNewImageUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await apiFetch('/api/upload', { method: 'POST', body: formData });
      if (!res.ok) throw new Error('Upload failed');
      const { url } = await res.json();
      setNewUploadedImages(prev => [...prev, url]);
    } catch (err) {
      setNewError(err.message);
    } finally {
      setNewImageUploading(false);
      if (newFileInputRef.current) newFileInputRef.current.value = '';
    }
  };

  const removeNewImage = (url) => setNewUploadedImages(prev => prev.filter(u => u !== url));

  const addNewTag = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      const t = newTagInput.trim().replace(/^#/, '');
      if (t && !newTags.includes(t) && newTags.length < 5) setNewTags(prev => [...prev, formatTag(t)]);
      setNewTagInput('');
    }
  };

  const removeNewTag = (tag) => setNewTags(prev => prev.filter(t => t !== tag));

  const handleCreatePost = async () => {
    if (!newTitle.trim()) { setNewError('Title is required.'); return; }
    if (!newContent.trim() && !newCode.trim()) { setNewError('Content or code is required.'); return; }
    setNewSubmitting(true);
    setNewError(null);
    try {
      const imageMd = newUploadedImages.map(u => `![image](${u})`).join('\n');
      const finalContent = newContent.trim() + (imageMd ? '\n\n' + imageMd : '');
      const res = await apiFetch('/api/community/posts', {
        method: 'POST',
        body: JSON.stringify({ title: newTitle.trim(), content: finalContent, code: newCode.trim(), code_language: newCodeLang, tags: newTags }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to create post');
      setShowCreateModal(false);
      setNewTitle('');
      setNewContent('');
      setNewCode('');
      setNewCodeLang('python');
      setNewTags([]);
      setNewTagInput('');
      setNewUploadedImages([]);
      fetchPosts();
    } catch (err) {
      setNewError(err.message);
    } finally {
      setNewSubmitting(false);
    }
  };

  // ── Render helpers ──────────────────────────────────────────
  const renderComments = (post) => {
    const postComments = comments[post.id] || [];
    const isLoading = commentsLoading[post.id];
    const expanded = expandedComments[post.id];

    return (
      <div className="border-t border-border mt-4 pt-4">
        <button
          onClick={() => toggleComments(post.id)}
          className="flex items-center gap-2 text-text2 hover:text-text transition-colors text-sm font-medium cursor-pointer mb-3"
        >
          {expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          {expanded ? 'Hide Comments' : `View Comments (${post.comments_count || 0})`}
        </button>

        {expanded && (
          <div className="space-y-3">
            {isLoading && (
              <div className="flex items-center gap-2 text-text3 text-sm py-2">
                <Loader2 className="w-3 h-3 animate-spin" /> Loading comments...
              </div>
            )}

            {!isLoading && postComments.length === 0 && (
              <p className="text-text3 text-sm py-2">No comments yet. Be the first to comment!</p>
            )}

            {!isLoading && postComments.map(comment => (
              <div key={comment.id} className="flex gap-3 bg-bg rounded-xl p-3 border border-border">
                {comment.author_avatar ? (
                  <img src={toAbsoluteUrl(comment.author_avatar)} alt={comment.author_name} className="w-8 h-8 rounded-full shrink-0 object-cover" />
                ) : (
                  <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(comment.author_name)}&background=7c6dfa&color=fff&bold=true&size=32`} alt={comment.author_name} className="w-8 h-8 rounded-full shrink-0" />
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-semibold text-text text-sm">{comment.author_name}</span>
                    <span className="text-text3 text-xs">{timeAgo(comment.created_at)}</span>
                    {(comment.isOwn || isAdmin) && (
                      <button
                        onClick={() => handleDeleteComment(post.id, comment.id)}
                        disabled={deletingComments[comment.id]}
                        className={`ml-auto transition-colors cursor-pointer ${isAdmin && !comment.isOwn ? 'text-red-400 hover:text-red-500' : 'text-text3 hover:text-red-500'}`}
                        title={isAdmin && !comment.isOwn ? 'Delete as admin' : 'Delete comment'}
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <div className="text-text2 text-sm leading-relaxed [&_p]:my-1">{renderContent(comment.content)}</div>
                </div>
              </div>
            ))}

            <div className="pt-2">
              <div className="flex items-center gap-1 mb-1.5 px-1">
                <button
                  type="button"
                  onClick={() => {
                    const ta = document.getElementById(`comment-input-${post.id}`);
                    if (!ta) return;
                    const start = ta.selectionStart, end = ta.selectionEnd;
                    const text = newComment[post.id] || '';
                    const selected = text.substring(start, end);
                    const insertion = selected ? `**${selected}**` : '**bold**';
                    const newText = text.substring(0, start) + insertion + text.substring(end);
                    setNewComment(prev => ({ ...prev, [post.id]: newText }));
                    setTimeout(() => { ta.focus(); ta.setSelectionRange(start + 2, start + insertion.length - 2); }, 0);
                  }}
                  className="w-7 h-7 flex items-center justify-center text-text3 hover:text-text hover:bg-bg3 rounded-lg transition-all cursor-pointer"
                  title="Bold"
                >
                  <Bold className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const ta = document.getElementById(`comment-input-${post.id}`);
                    if (!ta) return;
                    const start = ta.selectionStart, end = ta.selectionEnd;
                    const text = newComment[post.id] || '';
                    const selected = text.substring(start, end);
                    const insertion = selected ? `*${selected}*` : '*italic*';
                    const newText = text.substring(0, start) + insertion + text.substring(end);
                    setNewComment(prev => ({ ...prev, [post.id]: newText }));
                    setTimeout(() => { ta.focus(); ta.setSelectionRange(start + 1, start + insertion.length - 1); }, 0);
                  }}
                  className="w-7 h-7 flex items-center justify-center text-text3 hover:text-text hover:bg-bg3 rounded-lg transition-all cursor-pointer"
                  title="Italic"
                >
                  <Italic className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const ta = document.getElementById(`comment-input-${post.id}`);
                    if (!ta) return;
                    const start = ta.selectionStart, end = ta.selectionEnd;
                    const text = newComment[post.id] || '';
                    const selected = text.substring(start, end);
                    const insertion = selected ? `\`${selected}\`` : '`code`';
                    const newText = text.substring(0, start) + insertion + text.substring(end);
                    setNewComment(prev => ({ ...prev, [post.id]: newText }));
                    setTimeout(() => { ta.focus(); ta.setSelectionRange(start + 1, start + insertion.length - 1); }, 0);
                  }}
                  className="w-7 h-7 flex items-center justify-center text-text3 hover:text-text hover:bg-bg3 rounded-lg transition-all cursor-pointer"
                  title="Inline Code"
                >
                  <Code2 className="w-3.5 h-3.5" />
                </button>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => setLangPickerOpen(langPickerOpen === `comment-${post.id}` ? null : `comment-${post.id}`)}
                    className="code-block-btn w-7 h-7 flex items-center justify-center text-text3 hover:text-text hover:bg-bg3 rounded-lg transition-all cursor-pointer"
                    title="Code Block"
                  >
                    <Code2 className="w-3.5 h-3.5" />
                  </button>
                    {langPickerOpen === `comment-${post.id}` && (
                      <div className="lang-picker absolute bottom-full left-0 mb-1 z-50 bg-bg2 border border-border rounded-xl shadow-2xl p-1.5 min-w-[160px] max-h-64 overflow-y-auto">
                        {LANGUAGES.map(lang => (
                          <button
                            key={lang.value}
                            type="button"
                            onClick={() => { insertCodeBlock(`comment-input-${post.id}`, lang.value); }}
                            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-text2 hover:text-text hover:bg-accent/10 transition-all cursor-pointer"
                          >
                            {lang.label}
                          </button>
                        ))}
                      </div>
                    )}
                </div>
                <span className="text-text3/30 mx-1">|</span>
                <span className="text-[11px] text-text3/50">Markdown supported</span>
              </div>
              <div className="flex gap-3">
                <textarea
                  id={`comment-input-${post.id}`}
                  value={newComment[post.id] || ''}
                  onChange={e => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddComment(post.id); } }}
                  placeholder="Write a comment... (``` for code blocks)"
                  rows={2}
                  className="flex-1 px-4 py-2.5 bg-bg border border-border rounded-xl text-text placeholder:text-text3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all resize-none"
                  maxLength={1000}
                />
                <button
                  onClick={() => handleAddComment(post.id)}
                  disabled={commentSubmitting[post.id] || !newComment[post.id]?.trim()}
                  className="px-4 py-2.5 bg-accent text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer self-end"
                >
                  {commentSubmitting[post.id] ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                  Send
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderPost = (post) => (
    <article key={post.id} className="bg-bg2 rounded-2xl border border-border hover:shadow-md transition-all overflow-hidden">
      <div className="p-6">
        <div className="flex gap-3">
          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-2 mb-2">
              {post.author_avatar ? (
                <img src={toAbsoluteUrl(post.author_avatar)} alt={post.author_name} className="w-8 h-8 rounded-full shrink-0 object-cover" />
              ) : (
                <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(post.author_name)}&background=7c6dfa&color=fff&bold=true`} alt={post.author_name} className="w-8 h-8 rounded-full shrink-0" />
              )}
              <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-3 mb-2 flex-wrap">
                    <span className="font-bold text-text truncate max-w-[200px]">{post.author_name}</span>
                    {post.author_role === 'admin' && (
                      <span className="px-2.5 py-1 bg-red-500/10 text-red-500 rounded-lg text-xs font-bold border border-red-500/20">Admin</span>
                    )}
                    {post.author_role === 'mentor' && (
                      <span className="px-2.5 py-1 bg-orange-500/10 text-orange-500 rounded-lg text-xs font-bold border border-orange-500/20">Mentor</span>
                    )}
                    <span className="text-text3 text-sm">posted {timeAgo(post.created_at)}</span>
                    {(post.user_id === user?.id || isAdmin) && (
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        disabled={deletingPosts[post.id]}
                        className="ml-auto text-text3 hover:text-red-500 transition-colors cursor-pointer disabled:opacity-50"
                        title={isAdmin && post.user_id !== user?.id ? 'Delete as admin' : 'Delete post'}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                <h3 className="text-text font-bold text-xl mb-3 leading-tight">{post.title}</h3>
                <div className="text-text2 leading-relaxed mb-4 [&_p]:my-1.5 [&_img]:my-2">{renderContent(post.content)}</div>

                {post.code && (
                  <div className="mb-4">
                    <CodeBlock language={detectLanguage(post.code_language)} code={post.code} />
                  </div>
                )}

                {post.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {post.tags.map(tag => (
                      <button key={tag} onClick={() => setActiveTag(activeTag === tag ? null : tag)} className="px-3 py-1 bg-bg3 text-text2 rounded-full text-xs font-medium border border-border hover:bg-accent-soft hover:text-accent hover:border-accent/20 transition-all cursor-pointer">#{formatTag(tag)}</button>
                    ))}
                  </div>
                )}

                  <div className="flex items-center gap-1 text-text2 text-sm pt-3 border-t border-border">
                  <div className="flex items-center gap-1 pr-3 border-r border-border mr-1">
                    <button
                      onClick={() => handleVote(post.id, 1)}
                      disabled={votingPosts.has(post.id)}
                      className={`w-7 h-7 rounded-md flex items-center justify-center transition-all cursor-pointer ${
                        post.userVote === 1 ? 'bg-accent-soft text-accent' : 'hover:bg-accent-soft text-text3 hover:text-accent'
                      }`}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <span className={`font-bold text-sm min-w-[20px] text-center ${
                      post.upvotes > 0 ? 'text-accent' : post.upvotes < 0 ? 'text-red-500' : 'text-text'
                    }`}>
                      {post.upvotes}
                    </span>
                    <button
                      onClick={() => handleVote(post.id, -1)}
                      disabled={votingPosts.has(post.id)}
                      className={`w-7 h-7 rounded-md flex items-center justify-center transition-all cursor-pointer ${
                        post.userVote === -1 ? 'bg-red-500/10 text-red-500' : 'hover:bg-red-500/10 text-text3 hover:text-red-500'
                      }`}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                  <button
                    onClick={() => toggleComments(post.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      expandedComments[post.id] ? 'text-accent bg-accent-soft' : 'hover:text-text hover:bg-bg3'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span className="font-semibold text-xs">{post.comments_count || 0}</span>
                  </button>
                  {onNavigate && (
                    <button
                      onClick={() => onNavigate('Post Detail', null, null, null, false, null, post.id)}
                      className="px-2.5 py-1.5 rounded-lg hover:text-accent hover:bg-bg3 transition-colors cursor-pointer font-semibold text-xs"
                    >
                      View
                    </button>
                  )}
                  <button
                    onClick={() => handleShare(post)}
                    className="px-2.5 py-1.5 rounded-lg hover:text-accent hover:bg-bg3 transition-colors cursor-pointer text-xs"
                  >
                    <Share2 className="w-3.5 h-3.5 inline mr-1" />
                    {shareFeedback === post.id ? 'Copied!' : 'Share'}
                  </button>
                  <button
                    onClick={() => handleSave(post.id)}
                    className={`ml-auto px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer text-xs ${
                      post.isSaved ? 'text-orange-500' : 'hover:text-orange-500 hover:bg-bg3'
                    }`}
                  >
                    {post.isSaved ? <BookmarkCheck className="w-3.5 h-3.5 inline mr-1" /> : <Bookmark className="w-3.5 h-3.5 inline mr-1" />}
                    {post.isSaved ? 'Saved' : 'Save'}
                  </button>
                </div>

                {expandedComments[post.id] && renderComments(post)}
              </div>
            </div>
          </div>
        </div>
      </div>
    </article>
  );

  // ── Render ──────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-bg font-inter antialiased selection:bg-accent/30 selection:text-accent transition-colors duration-300">
      <header className="sticky top-0 z-30 bg-bg2/85 backdrop-blur-xl border-b border-border">
        <div className="px-8 py-6 flex items-center justify-between">
          <div>
            <p className="text-[10px] md:text-xs text-text3 font-medium">Connect, share, and learn together</p>
          </div>
          <button
            onClick={() => { if (!requireAuth()) return; setShowCreateModal(true); }}
            className="px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-white text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all flex items-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Create Post
          </button>
        </div>
      </header>

      <section className="px-8 py-4 bg-bg2 border-b border-border">
        <div className="flex items-center gap-3 flex-wrap">
          {SORT_TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => setSort(tab.key)}
              className={`px-5 py-2 rounded-xl font-semibold text-sm transition-all cursor-pointer ${
                sort === tab.key ? 'bg-accent-soft text-accent' : 'text-text2 hover:bg-bg3'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="relative mt-3">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text3" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search posts by title, content, tags, or author..."
            className="w-full bg-bg border border-border rounded-xl pl-10 pr-4 py-2.5 text-sm text-text placeholder:text-text3 focus:outline-none focus:ring-2 focus:ring-accent/20 focus:border-accent/30 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-text3 hover:text-text transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </section>

      <div className="grid grid-cols-12 gap-6 p-8">
        <div className="col-span-12 lg:col-span-8 space-y-6">
          {loading && (
            <div className="flex flex-col items-center justify-center py-20 text-text2">
              <Loader2 className="w-8 h-8 animate-spin mb-4" />
              <p className="text-sm font-medium">Loading posts...</p>
            </div>
          )}

          {error && !loading && (
            <div className="flex flex-col items-center justify-center py-20 text-text2">
              <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
              <p className="text-sm font-medium text-red-500 mb-2">{error}</p>
              <button onClick={fetchPosts} className="px-4 py-2 bg-accent text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all cursor-pointer">Try Again</button>
            </div>
          )}

          {activeTag && (
            <div className="flex items-center gap-2 mb-4">
              <span className="text-sm text-text2">Filtering by tag:</span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent-soft text-accent rounded-full text-sm font-medium border border-accent/20">
                #{formatTag(activeTag)}
                <button onClick={() => setActiveTag(null)} className="hover:bg-accent/20 rounded-full p-0.5 transition-all cursor-pointer">
                  <X className="w-3.5 h-3.5" />
                </button>
              </span>
              <button onClick={() => setActiveTag(null)} className="text-xs text-text3 hover:text-text transition-colors cursor-pointer underline">Clear filter</button>
            </div>
          )}

          {!loading && !error && filteredPosts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-text2">
              <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-lg font-semibold text-text mb-1">
                {activeTag ? `No posts tagged #${formatTag(activeTag)}` : searchQuery ? 'No posts match your search' : sort === 'mine' ? "You haven't posted yet" : sort === 'saved' ? "You haven't saved any posts yet" : 'No posts yet'}
              </p>
              <p className="text-sm mb-4">
                {activeTag ? 'Try a different tag or clear the filter' : searchQuery ? 'Try different keywords or clear the search' : sort === 'mine' ? 'Share your thoughts with the community!' : sort === 'saved' ? 'Save posts you find interesting to read later' : 'Be the first to start a discussion!'}
              </p>
              {!activeTag && !searchQuery && sort !== 'mine' && sort !== 'saved' && (
                <button onClick={() => { if (!requireAuth()) return; setShowCreateModal(true); }} className="px-6 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-white text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all cursor-pointer">
                  Create First Post
                </button>
              )}
            </div>
          )}

          {!loading && !error && filteredPosts.map(renderPost)}
        </div>

        <aside className="hidden lg:block lg:col-span-4 space-y-6">
          <div className="bg-bg2/85 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-sm">
            <div className="flex items-center gap-2 mb-6 text-orange-500">
              <Flame className="w-5 h-5" />
              <h2 className="font-display text-lg font-bold text-text">Trending Topics</h2>
            </div>
            <div className="space-y-3">
              {trendingTopics.length === 0 && (
                <p className="text-text3 text-sm text-center py-4">No trending topics yet. Create posts with tags to get started!</p>
              )}
                  {(showAllTrending ? trendingTopics : trendingTopics.slice(0, 3)).map((item, i) => (
                <button key={item.tag} onClick={() => setActiveTag(activeTag === item.tag.slice(1) ? null : item.tag.slice(1))} className="w-full flex items-center justify-between p-3 bg-bg2 hover:bg-bg rounded-xl border border-border hover:border-accent/20 transition-all group cursor-pointer">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${TAG_COLORS[i % TAG_COLORS.length]}`} />
                    <span className="text-text2 font-semibold text-sm group-hover:text-accent transition-colors">#{formatTag(item.tag.slice(1))}</span>
                  </div>
                  <span className="text-accent text-xs font-bold">{item.count}</span>
                </button>
              ))}
            </div>
            {trendingTopics.length > 3 && (
              <button onClick={() => setShowAllTrending(prev => !prev)} className="w-full mt-6 py-3 bg-bg hover:bg-bg3 rounded-xl text-sm font-semibold text-text2 transition-all border border-border cursor-pointer">{showAllTrending ? 'Show Less' : `View All Tags (${trendingTopics.length})`}</button>
            )}
          </div>

          <div className="bg-bg2/85 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-sm">
            <div className="flex items-center gap-2 mb-4 text-accent">
              <Activity className="w-5 h-5" />
              <h2 className="font-display text-lg font-bold text-text">Today's Activity</h2>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-accent-soft flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-accent" />
              </div>
              <div>
                <span className="text-2xl font-bold text-text">{todayActivity}</span>
                <span className="text-sm text-text3 ml-2">posts today</span>
              </div>
            </div>
          </div>

          <div className="bg-bg2/85 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-sm">
            <h2 className="font-display text-lg font-bold text-text mb-6">Popular Tags</h2>
            <div className="flex flex-wrap gap-2">
              {popularTags.length === 0 && (
                <p className="text-text3 text-sm text-center py-4 w-full">No tags yet. Start tagging your posts!</p>
              )}
              {popularTags.map(tag => (
                <button key={tag} onClick={() => setActiveTag(activeTag === tag.slice(1) ? null : tag.slice(1))} className="px-3 py-2 bg-accent-soft text-accent rounded-lg text-xs font-medium border border-accent/10 hover:bg-accent-light transition-all cursor-pointer">#{formatTag(tag.slice(1))}</button>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-start justify-center pt-10 pb-10 overflow-y-auto bg-black/60 backdrop-blur-sm">
          <div className="relative w-full max-w-2xl mx-4 bg-bg2 rounded-3xl border border-border shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="text-xl font-bold text-text">Create a New Post</h2>
              <button onClick={() => { setShowCreateModal(false); setNewError(null); }} className="w-8 h-8 flex items-center justify-center text-text3 hover:text-text hover:bg-bg3 rounded-xl transition-all cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-5 max-h-[calc(100vh-200px)] overflow-y-auto">
              {newError && (
                <div className="px-4 py-3 bg-red-500/10 border border-red-500/20 rounded-xl text-red-500 text-sm">{newError}</div>
              )}
              <div>
                <label className="block text-sm font-semibold text-text mb-2">Title</label>
                <input
                  value={newTitle}
                  onChange={e => setNewTitle(e.target.value)}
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
                    onClick={() => newFileInputRef.current?.click()}
                    disabled={newImageUploading}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-text bg-bg border border-border hover:border-accent/50 hover:text-accent rounded-xl transition-all cursor-pointer disabled:opacity-50"
                  >
                    {newImageUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <ImageIcon className="w-4 h-4" />}
                    <span>Add Image</span>
                  </button>
                  <input ref={newFileInputRef} type="file" accept="image/*" onChange={handleNewImageUpload} className="hidden" />
                </div>
                <textarea
                  value={newContent}
                  onChange={e => setNewContent(e.target.value)}
                  placeholder="Describe your question, idea, or experience..."
                  rows={5}
                  maxLength={10000}
                  className="w-full px-4 py-3 text-base text-text bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all placeholder:text-text3 leading-relaxed resize-none"
                />
                {newUploadedImages.length > 0 && (
                  <div className="flex flex-wrap gap-3 mt-3">
                    {newUploadedImages.map(url => (
                      <div key={url} className="relative group">
                        <img src={url} alt="upload" className="w-24 h-24 object-cover rounded-lg border border-border" />
                        <button onClick={() => removeNewImage(url)} className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all cursor-pointer hover:bg-red-600"><Trash2 className="w-3 h-3" /></button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              <div>
                <label className="block text-sm font-semibold text-text mb-2">Code <span className="text-text3 font-normal">(optional)</span></label>
                <div ref={newLangRef} className="relative mb-2">
                  <button
                    type="button"
                    onClick={() => setNewLangOpen(prev => !prev)}
                    className="flex items-center gap-2 px-3 py-2 bg-bg border border-border rounded-lg text-sm text-text hover:border-accent/50 transition-all cursor-pointer"
                  >
                    <Code2 className="w-4 h-4 text-accent" />
                    <span className="font-medium">{LANGUAGES.find(l => l.value === newCodeLang)?.label || 'Language'}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-text3 ml-auto" />
                  </button>
                  {newLangOpen && (
                    <div className="absolute top-full left-0 mt-1 z-50 bg-bg2 border border-border rounded-xl shadow-2xl p-1.5 min-w-[180px] max-h-64 overflow-y-auto">
                      {LANGUAGES.map(lang => (
                        <button
                          key={lang.value}
                          type="button"
                          onClick={() => { setNewCodeLang(lang.value); setNewLangOpen(false); }}
                          className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-all cursor-pointer ${newCodeLang === lang.value ? 'bg-accent/10 text-accent font-semibold' : 'text-text2 hover:text-text hover:bg-bg3'}`}
                        >
                          {lang.label}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                <textarea
                  value={newCode}
                  onChange={e => setNewCode(e.target.value)}
                  placeholder="Paste your code here..."
                  rows={6}
                  className="w-full px-4 py-3 text-sm font-mono text-gray-200 bg-[#1e1e1e] border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all placeholder:text-gray-500 leading-relaxed resize-none"
                  spellCheck={false}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text mb-2">Tags <span className="text-text3 font-normal">(max 5)</span></label>
                <div className="flex flex-wrap gap-2 mb-2">
                  {newTags.map(tag => (
                    <span key={tag} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent/10 text-accent rounded-lg text-sm font-medium border border-accent/20">
                      #{tag}
                      <button onClick={() => removeNewTag(tag)} className="hover:text-red-500 transition-colors cursor-pointer"><X className="w-3 h-3" /></button>
                    </span>
                  ))}
                </div>
                <input
                  value={newTagInput}
                  onChange={e => setNewTagInput(e.target.value)}
                  onKeyDown={addNewTag}
                  placeholder="Type a tag and press Enter"
                  disabled={newTags.length >= 5}
                  maxLength={30}
                  className="w-full px-4 py-2.5 text-sm text-text bg-bg border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all placeholder:text-text3 disabled:opacity-50"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-4 p-6 border-t border-border">
              <button onClick={() => { setShowCreateModal(false); setNewError(null); }} className="px-6 py-3 text-text3 hover:text-text font-semibold text-sm transition-all cursor-pointer hover:bg-bg3 rounded-xl">Cancel</button>
              <button
                onClick={handleCreatePost}
                disabled={newSubmitting || !newTitle.trim() || (!newContent.trim() && !newCode.trim())}
                className="px-8 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 text-white rounded-xl font-bold text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
              >
                {newSubmitting && <Loader2 className="w-4 h-4 animate-spin" />}
                {newSubmitting ? 'Posting...' : 'Create Post'}
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmModal
        isOpen={!!confirmDelete}
        onCancel={() => setConfirmDelete(null)}
        onConfirm={confirmDeletePost}
        title="Delete Post"
        message="Are you sure you want to delete this post? This action cannot be undone. All comments and votes will also be removed."
        confirmText="Delete"
        cancelText="Cancel"
        isLoading={!!(confirmDelete && deletingPosts[confirmDelete])}
        confirmVariant="danger"
      />
    </div>
  );
};

export default CommunityPage;




