import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { apiFetch, toAbsoluteUrl } from '../lib/api';
import { renderContent, CodeBlock, detectLanguage } from '../lib/renderContent';
import { ArrowUp, ArrowDown, MessageSquare, Share2, Bookmark, BookmarkCheck, Send, Loader2, ArrowLeft, Hash, Trash2, ShieldAlert } from 'lucide-react';

function timeAgo(dateStr) {
  const now = Date.now();
  const date = new Date(dateStr).getTime();
  const diff = Math.floor((now - date) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  if (diff < 2592000) return `${Math.floor(diff / 86400)}d ago`;
  return new Date(dateStr).toLocaleDateString();
}

function formatTag(tag) {
  return tag.split(/[\s_\-./]+/).map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(' ');
}

const PostDetailsPage = ({ postId, onBack, onNavigate }) => {
  const { user, isAdmin } = useAuth();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [userVote, setUserVote] = useState(0);
  const [isSaved, setIsSaved] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [commentSubmitting, setCommentSubmitting] = useState(false);
  const [deletingComments, setDeletingComments] = useState({});
  const [submittingVote, setSubmittingVote] = useState(false);

  const fetchPost = useCallback(async () => {
    if (!postId) return;
    setLoading(true);
    try {
      const res = await apiFetch(`/api/community/posts/${postId}`);
      if (!res.ok) throw new Error('Post not found');
      const data = await res.json();
      setPost(data.post);
      setUserVote(data.post.userVote || 0);
      setIsSaved(data.post.isSaved || false);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [postId]);

  const fetchComments = useCallback(async () => {
    if (!postId) return;
    try {
      const res = await apiFetch(`/api/community/posts/${postId}/comments`);
      if (res.ok) {
        const data = await res.json();
        setComments(data.comments || []);
      }
    } catch (err) {
      console.error('Failed to load comments:', err);
    }
  }, [postId]);

  useEffect(() => { fetchPost(); }, [fetchPost]);
  useEffect(() => { if (postId) fetchComments(); }, [postId, fetchComments]);

  const handleVote = async (value) => {
    if (!user || submittingVote) return;
    setSubmittingVote(true);
    const previousVote = userVote;
    const newVote = previousVote === value ? 0 : value;
    setUserVote(newVote);
    setPost(prev => prev ? { ...prev, upvotes: (prev.upvotes || 0) + (newVote - previousVote) } : prev);
    try {
      const res = await apiFetch(`/api/community/posts/${postId}/vote`, {
        method: 'POST',
        body: JSON.stringify({ voteType: value }),
      });
      if (!res.ok) {
        setUserVote(previousVote);
        setPost(prev => prev ? { ...prev, upvotes: (prev.upvotes || 0) - (newVote - previousVote) } : prev);
      }
    } catch {
      setUserVote(previousVote);
      setPost(prev => prev ? { ...prev, upvotes: (prev.upvotes || 0) - (newVote - previousVote) } : prev);
    } finally {
      setSubmittingVote(false);
    }
  };

  const handleSave = async () => {
    if (!user) return;
    const prev = isSaved;
    setIsSaved(!prev);
    try {
      const res = await apiFetch(`/api/community/posts/${postId}/save`, { method: 'POST' });
      if (!res.ok) setIsSaved(prev);
    } catch {
      setIsSaved(prev);
    }
  };

  const handleShare = async () => {
    await navigator.clipboard.writeText(window.location.href);
  };

  const handleAddComment = async () => {
    const text = newComment.trim();
    if (!text) return;
    setCommentSubmitting(true);
    try {
      const res = await apiFetch(`/api/community/posts/${postId}/comments`, {
        method: 'POST',
        body: JSON.stringify({ content: text }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to add comment');
      setComments(prev => [...prev, data.comment]);
      setNewComment('');
      setPost(prev => prev ? { ...prev, comments_count: (prev.comments_count || 0) + 1 } : prev);
    } catch (err) {
      console.error('Comment error:', err);
    } finally {
      setCommentSubmitting(false);
    }
  };

  const handleDeleteComment = async (commentId) => {
    if (deletingComments[commentId]) return;
    setDeletingComments(prev => ({ ...prev, [commentId]: true }));
    try {
      const res = await apiFetch(`/api/community/posts/comments/${commentId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      setComments(prev => prev.filter(c => c.id !== commentId));
      setPost(prev => prev ? { ...prev, comments_count: Math.max(0, (prev.comments_count || 0) - 1) } : prev);
    } catch (err) {
      console.error('Delete comment error:', err);
    } finally {
      setDeletingComments(prev => ({ ...prev, [commentId]: false }));
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 text-accent animate-spin" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-text2">
        <p className="text-lg font-semibold text-text mb-2">Post not found</p>
        <p className="text-sm mb-4">{error || 'This post may have been deleted'}</p>
        {onBack && (
          <button onClick={onBack} className="px-6 py-3 bg-accent text-white rounded-xl font-semibold text-sm cursor-pointer">
            Back to Community
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 md:px-8 py-6 md:py-10">
      <div className="flex items-center justify-between mb-6">
        {onBack && (
          <button onClick={onBack} className="flex items-center gap-2 text-text3 hover:text-accent transition-all text-sm font-semibold cursor-pointer">
            <ArrowLeft className="w-4 h-4" /> Back to Community
          </button>
        )}
        {isAdmin && onNavigate && (
          <button 
            onClick={() => onNavigate('Admin')} 
            className="flex items-center gap-2 px-4 py-2 bg-red-500/10 text-red-500 hover:bg-red-500/20 rounded-xl transition-all text-sm font-bold cursor-pointer"
          >
            <ShieldAlert className="w-4 h-4" /> Back to Admin Panel
          </button>
        )}
      </div>

      <article className="bg-bg2 rounded-2xl p-6 md:p-8 border border-border shadow-sm mb-6">
        <h1 className="text-text font-bold text-2xl md:text-3xl mb-6 leading-tight">{post.title}</h1>

        <div className="flex items-center gap-3 mb-6 flex-wrap">
          {post.author_avatar ? (
            <img src={toAbsoluteUrl(post.author_avatar)} alt={post.author_name} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-sm">
              {post.author_name?.charAt(0) || '?'}
            </div>
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-text text-sm">{post.author_name}</span>
              {post.author_role === 'admin' && <span className="px-2 py-0.5 bg-red-500/10 text-red-500 rounded-lg text-[10px] font-bold">Admin</span>}
              {post.author_role === 'mentor' && <span className="px-2 py-0.5 bg-orange-500/10 text-orange-500 rounded-lg text-[10px] font-bold">Mentor</span>}
            </div>
            <span className="text-text3 text-xs">{timeAgo(post.created_at)}</span>
          </div>
        </div>

        <div className="text-text2 leading-relaxed mb-6 [&_p]:my-1.5 [&_img]:my-2">{renderContent(post.content)}</div>

        {post.code && (
          <div className="mb-6">
            <CodeBlock language={detectLanguage(post.code_language)} code={post.code} />
          </div>
        )}

        {post.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-6">
            {post.tags.map(tag => (
              <span key={tag} className="px-3 py-1 bg-bg3 text-text2 rounded-full text-xs font-medium border border-border">#{formatTag(tag)}</span>
            ))}
          </div>
        )}

        <div className="flex items-center gap-4 text-text2 text-sm pt-4 border-t border-border flex-wrap">
          <div className="flex items-center gap-1 p-1 bg-bg rounded-xl border border-border">
            <button onClick={() => handleVote(1)} className={`p-2 rounded-lg transition-all cursor-pointer ${userVote === 1 ? 'bg-accent/10 text-accent' : 'text-text3 hover:text-text hover:bg-bg3'}`}>
              <ArrowUp className="w-4 h-4" />
            </button>
            <span className="font-bold text-sm min-w-[24px] text-center text-text">{post.upvotes || 0}</span>
            <button onClick={() => handleVote(-1)} className={`p-2 rounded-lg transition-all cursor-pointer ${userVote === -1 ? 'bg-red-500/10 text-red-500' : 'text-text3 hover:text-text hover:bg-bg3'}`}>
              <ArrowDown className="w-4 h-4" />
            </button>
          </div>
          <button className="flex items-center gap-2 text-text3 hover:text-text transition-all cursor-pointer font-semibold">
            <MessageSquare className="w-4 h-4" />
            <span>{post.comments_count || 0} Comments</span>
          </button>
          <button onClick={handleShare} className="flex items-center gap-2 text-text3 hover:text-text transition-all cursor-pointer font-semibold">
            <Share2 className="w-4 h-4" /> Share
          </button>
          <button onClick={handleSave} className={`flex items-center gap-2 transition-all cursor-pointer font-semibold ${isSaved ? 'text-orange-500' : 'text-text3 hover:text-text'}`}>
            {isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />}
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </article>

      <section className="bg-bg2 rounded-2xl p-6 md:p-8 border border-border shadow-sm">
        <h2 className="font-display text-lg font-bold text-text mb-6">
          Comments <span className="text-text3 font-normal">({comments.length})</span>
        </h2>

        <div className="flex gap-3 mb-8">
          <textarea
            value={newComment}
            onChange={e => setNewComment(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleAddComment(); } }}
            placeholder="Write a comment... (``` for code blocks)"
            rows={2}
            className="flex-1 px-4 py-3 bg-bg border border-border rounded-xl text-text placeholder:text-text3 text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 focus:border-accent transition-all resize-none"
            maxLength={1000}
          />
          <button
            onClick={handleAddComment}
            disabled={commentSubmitting || !newComment.trim()}
            className="px-5 py-3 bg-accent text-white rounded-xl text-sm font-medium hover:opacity-90 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 cursor-pointer self-end"
          >
            {commentSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
            Send
          </button>
        </div>

        {comments.length === 0 ? (
          <p className="text-text3 text-sm text-center py-8">No comments yet. Be the first to share your thoughts!</p>
        ) : (
          <div className="space-y-4">
            {comments.map(comment => (
              <div key={comment.id} className="flex gap-3 bg-bg rounded-xl p-4 border border-border">
                {comment.author_avatar ? (
                  <img src={toAbsoluteUrl(comment.author_avatar)} alt={comment.author_name} className="w-8 h-8 rounded-full shrink-0 object-cover" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent font-bold text-xs shrink-0">
                    {comment.author_name?.charAt(0) || '?'}
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="font-semibold text-text text-sm">{comment.author_name}</span>
                    <span className="text-text3 text-xs">{timeAgo(comment.created_at)}</span>
                    {(comment.isOwn || isAdmin) && (
                      <button
                        onClick={() => handleDeleteComment(comment.id)}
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
          </div>
        )}
      </section>
    </div>
  );
};

export default PostDetailsPage;
