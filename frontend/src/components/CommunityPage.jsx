import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { apiFetch, toAbsoluteUrl } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import ConfirmModal from './ConfirmModal';
import {
  ArrowUp, ArrowDown, MessageSquare, Share2, Bookmark, Flame,
  Plus, X, Loader2, AlertCircle, Send, Hash, Trash2, ChevronDown, ChevronUp,
  BookmarkCheck, Search
} from 'lucide-react';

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

const CommunityPage = ({ onNotify }) => {
  const { user, isAuthenticated } = useAuth();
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
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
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

  const [searchQuery, setSearchQuery] = useState('');

  const filteredPosts = useMemo(() => {
    if (!searchQuery.trim()) return posts;
    const q = searchQuery.toLowerCase().trim();
    return posts.filter(p =>
      p.title?.toLowerCase().includes(q) ||
      p.content?.toLowerCase().includes(q) ||
      (p.tags || []).some(t => t.toLowerCase().includes(q)) ||
      p.author_name?.toLowerCase().includes(q)
    );
  }, [posts, searchQuery]);

  const [newTitle, setNewTitle] = useState('');
  const [newContent, setNewContent] = useState('');
  const [newTags, setNewTags] = useState('');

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
      alert(err.message);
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
      alert(err.message);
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

  // ── Create post ─────────────────────────────────────────────
  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (!requireAuth()) return;
    if (!newTitle.trim() || !newContent.trim()) return;
    setSubmitting(true);
    try {
      const res = await apiFetch('/api/community/posts', {
        method: 'POST',
        body: JSON.stringify({ title: newTitle.trim(), content: newContent.trim(), tags: newTags }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || err.message || 'Failed to create post');
      }
      const data = await res.json();
      setPosts(prev => [data.post, ...prev]);
      setShowCreateModal(false);
      setNewTitle('');
      setNewContent('');
      setNewTags('');
    } catch (err) {
      alert(err.message);
    } finally {
      setSubmitting(false);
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
                    {comment.isOwn && (
                      <button
                        onClick={() => handleDeleteComment(post.id, comment.id)}
                        disabled={deletingComments[comment.id]}
                        className="ml-auto text-text3 hover:text-red-500 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                  <p className="text-text2 text-sm leading-relaxed">{comment.content}</p>
                </div>
              </div>
            ))}

            <div className="flex gap-3 pt-2">
              <input
                type="text"
                value={newComment[post.id] || ''}
                onChange={e => setNewComment(prev => ({ ...prev, [post.id]: e.target.value }))}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddComment(post.id); } }}
                placeholder="Write a comment..."
                className="flex-1 px-4 py-2.5 bg-bg border border-border rounded-xl text-text placeholder:text-text3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all"
                maxLength={1000}
              />
              <button
                onClick={() => handleAddComment(post.id)}
                disabled={commentSubmitting[post.id] || !newComment[post.id]?.trim()}
                className="px-4 py-2.5 bg-accent text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer"
              >
                {commentSubmitting[post.id] ? <Loader2 className="w-3 h-3 animate-spin" /> : <Send className="w-3 h-3" />}
                Send
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderPost = (post) => (
    <article key={post.id} className="bg-bg2 rounded-2xl border border-border hover:shadow-md transition-all overflow-hidden">
      <div className="p-6">
        <div className="flex gap-4">
          <div className="flex flex-col items-center gap-2 shrink-0">
            <button
              onClick={() => handleVote(post.id, 1)}
              disabled={votingPosts.has(post.id)}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all group cursor-pointer ${
                post.userVote === 1 ? 'bg-accent-soft text-accent' : 'bg-bg hover:bg-accent-soft text-text2 hover:text-accent'
              }`}
            >
              <ArrowUp className={`w-5 h-5 group-hover:scale-110 transition-transform`} />
            </button>
            <span className={`font-bold text-xl ${
              post.upvotes > 0 ? 'text-accent' : post.upvotes < 0 ? 'text-red-500' : 'text-text'
            }`}>
              {post.upvotes}
            </span>
            <button
              onClick={() => handleVote(post.id, -1)}
              disabled={votingPosts.has(post.id)}
              className={`w-10 h-10 rounded-lg flex items-center justify-center transition-all group cursor-pointer ${
                post.userVote === -1 ? 'bg-red-500/10 text-red-500' : 'bg-bg hover:bg-red-500/10 text-text2 hover:text-red-500'
              }`}
            >
              <ArrowDown className={`w-5 h-5 group-hover:scale-110 transition-transform`} />
            </button>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-start gap-4 mb-4">
              {post.author_avatar ? (
                <img src={toAbsoluteUrl(post.author_avatar)} alt={post.author_name} className="w-12 h-12 rounded-full shadow-sm shrink-0 object-cover" />
              ) : (
                <img src={`https://ui-avatars.com/api/?name=${encodeURIComponent(post.author_name)}&background=7c6dfa&color=fff&bold=true`} alt={post.author_name} className="w-12 h-12 rounded-full shadow-sm shrink-0" />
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
                    {post.user_id === user?.id && (
                      <button
                        onClick={() => handleDeletePost(post.id)}
                        disabled={deletingPosts[post.id]}
                        className="ml-auto text-text3 hover:text-red-500 transition-colors cursor-pointer disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                <h3 className="text-text font-bold text-xl mb-3 leading-tight">{post.title}</h3>
                <p className="text-text2 leading-relaxed mb-4 break-words whitespace-pre-wrap">{post.content}</p>

                {post.tags?.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-4">
                    {post.tags.map(tag => (
                      <span key={tag} className="px-3 py-1 bg-bg3 text-text2 rounded-full text-xs font-medium border border-border">#{formatTag(tag)}</span>
                    ))}
                  </div>
                )}

                <div className="flex items-center gap-5 text-text2 text-sm pt-3 border-t border-border">
                  <button
                    onClick={() => toggleComments(post.id)}
                    className={`flex items-center gap-2 transition-colors cursor-pointer ${
                      expandedComments[post.id] ? 'text-accent' : 'hover:text-text'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    <span className="font-semibold">{post.comments_count || 0} Comments</span>
                  </button>
                  <button
                    onClick={() => handleShare(post)}
                    className="flex items-center gap-2 hover:text-accent transition-colors cursor-pointer"
                  >
                    <Share2 className="w-4 h-4" />
                    <span>{shareFeedback === post.id ? 'Copied!' : 'Share'}</span>
                  </button>
                  <button
                    onClick={() => handleSave(post.id)}
                    className={`flex items-center gap-2 transition-colors ml-auto cursor-pointer ${
                      post.isSaved ? 'text-orange-500' : 'hover:text-orange-500'
                    }`}
                  >
                    {post.isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
                    <span>{post.isSaved ? 'Saved' : 'Save'}</span>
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
            <h1 className="font-display text-3xl font-bold text-text mb-1">Community</h1>
            <p className="text-text2 text-sm">Connect, share, and learn together</p>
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

          {!loading && !error && filteredPosts.length === 0 && (
            <div className="flex flex-col items-center justify-center py-20 text-text2">
              <MessageSquare className="w-12 h-12 mb-4 opacity-50" />
              <p className="text-lg font-semibold text-text mb-1">
                {searchQuery ? 'No posts match your search' : sort === 'mine' ? "You haven't posted yet" : sort === 'saved' ? "You haven't saved any posts yet" : 'No posts yet'}
              </p>
              <p className="text-sm mb-4">
                {searchQuery ? 'Try different keywords or clear the search' : sort === 'mine' ? 'Share your thoughts with the community!' : sort === 'saved' ? 'Save posts you find interesting to read later' : 'Be the first to start a discussion!'}
              </p>
              {!searchQuery && sort !== 'mine' && sort !== 'saved' && (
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
                  {trendingTopics.map((item, i) => (
                <a key={item.tag} href="#" className="flex items-center justify-between p-3 bg-bg2 hover:bg-bg rounded-xl border border-border hover:border-accent/20 transition-all group">
                  <div className="flex items-center gap-3">
                    <div className={`w-2 h-2 rounded-full ${TAG_COLORS[i % TAG_COLORS.length]}`} />
                    <span className="text-text2 font-semibold text-sm group-hover:text-accent transition-colors">#{formatTag(item.tag.slice(1))}</span>
                  </div>
                  <span className="text-accent text-xs font-bold">{item.count}</span>
                </a>
              ))}
            </div>
            <button className="w-full mt-6 py-3 bg-bg hover:bg-bg3 rounded-xl text-sm font-semibold text-text2 transition-all border border-border cursor-pointer">View All Tags</button>
          </div>

          <div className="bg-bg2/85 backdrop-blur-xl rounded-2xl p-6 border border-border shadow-sm">
            <h2 className="font-display text-lg font-bold text-text mb-6">Popular Tags</h2>
            <div className="flex flex-wrap gap-2">
              {popularTags.length === 0 && (
                <p className="text-text3 text-sm text-center py-4 w-full">No tags yet. Start tagging your posts!</p>
              )}
              {popularTags.map(tag => (
                <span key={tag} className="px-3 py-2 bg-accent-soft text-accent rounded-lg text-xs font-medium border border-accent/10 hover:bg-accent-light transition-all cursor-pointer">#{formatTag(tag.slice(1))}</span>
              ))}
            </div>
          </div>
        </aside>
      </div>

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

      {showCreateModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
          <div className="bg-bg2 rounded-2xl border border-border shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-border">
              <h2 className="font-display text-xl font-bold text-text">Create Post</h2>
              <button onClick={() => setShowCreateModal(false)} className="w-8 h-8 rounded-lg bg-bg hover:bg-bg3 flex items-center justify-center text-text2 hover:text-text transition-all cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleCreatePost} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-semibold text-text mb-2">Title</label>
                <input type="text" value={newTitle} onChange={e => setNewTitle(e.target.value)} placeholder="What's on your mind?"
                  className="w-full px-4 py-3 bg-bg border border-border rounded-xl text-text placeholder:text-text3 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all"
                  required maxLength={200} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text mb-2">Content</label>
                <textarea value={newContent} onChange={e => setNewContent(e.target.value)} placeholder="Share your thoughts, questions, or experiences..."
                  rows={5}
                  className="w-full px-4 py-3 bg-bg border border-border rounded-xl text-text placeholder:text-text3 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all resize-none"
                  required maxLength={5000} />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text mb-2">Tags <span className="text-text3 font-normal">(comma-separated)</span></label>
                <div className="relative">
                  <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-text3" />
                  <input type="text" value={newTags} onChange={e => setNewTags(e.target.value)} placeholder="React, Node.js, Career..."
                    className="w-full pl-10 pr-4 py-3 bg-bg border border-border rounded-xl text-text placeholder:text-text3 focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all" />
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-3 bg-bg border border-border rounded-xl text-text2 font-semibold text-sm hover:bg-bg3 transition-all cursor-pointer">Cancel</button>
                <button type="submit" disabled={submitting || !newTitle.trim() || !newContent.trim()}
                  className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-cyan-500 rounded-xl font-bold text-white text-sm hover:shadow-lg hover:shadow-purple-500/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer">
                  {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  {submitting ? 'Posting...' : 'Post'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CommunityPage;
