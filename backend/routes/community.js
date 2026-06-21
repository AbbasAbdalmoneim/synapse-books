const express = require('express');
const { supabaseAdmin } = require('../lib/supabase');
const { authenticate, optionalAuth } = require('../middleware/authenticate');
const { createNotification } = require('../lib/notifications');
const router = express.Router();

// ── Helper: check if user is admin ───────────────────────────
async function isAdmin(userId) {
  const { data } = await supabaseAdmin
    .from('users')
    .select('role')
    .eq('id', userId)
    .single();
  return data?.role === 'admin';
}

// ── Helper: attach avatars to posts (works without auth) ─────
async function attachAvatars(posts) {
  if (!posts?.length) return;
  const userIds = [...new Set(posts.map(p => p.user_id))];
  if (!userIds.length) return;
  const { data: users } = await supabaseAdmin
    .from('users')
    .select('id, avatar_url')
    .in('id', userIds);
  const avatarMap = {};
  if (users) users.forEach(u => { avatarMap[u.id] = u.avatar_url; });
  posts.forEach(p => {
    p.author_avatar = avatarMap[p.user_id] || '';
  });
}

// ── Helper: attach user votes + saves + avatars (auth'd users only) ──
async function attachUserData(posts, userId) {
  if (!posts?.length || !userId) return;
  const postIds = posts.map(p => p.id);

  const voteMap = {};
  const saveSet = new Set();
  const userIds = [...new Set(posts.map(p => p.user_id))];
  let avatarMap = {};

  await Promise.allSettled([
    supabaseAdmin.from('community_votes').select('post_id, vote_type').eq('user_id', userId).in('post_id', postIds)
      .then(({ data }) => { if (data) data.forEach(v => { voteMap[v.post_id] = v.vote_type; }); }),
    supabaseAdmin.from('community_saves').select('post_id').eq('user_id', userId).in('post_id', postIds)
      .then(({ data }) => { if (data) data.forEach(s => saveSet.add(s.post_id)); }),
    userIds.length > 0
      ? supabaseAdmin.from('users').select('id, avatar_url').in('id', userIds)
          .then(({ data }) => { if (data) data.forEach(u => { avatarMap[u.id] = u.avatar_url; }); })
      : Promise.resolve(),
  ]);

  posts.forEach(p => {
    p.userVote = voteMap[p.id] || 0;
    p.isSaved = saveSet.has(p.id);
    p.author_avatar = avatarMap[p.user_id] || '';
  });
}

// ── GET /api/community/posts?sort=top|new|trending&mine=true&saved=true ──
router.get('/', optionalAuth, async (req, res, next) => {
  try {
    const { sort = 'top', mine, saved, page: queryPage, limit: queryLimit } = req.query;
    const userId = req.user?.id;
    const now = new Date();

    const page = Math.max(1, parseInt(queryPage) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(queryLimit) || 20));
    const offset = (page - 1) * limit;

    // ── Compute trending + popular tags ────────────────────────
    const thirtyDaysAgo = new Date(now - 30 * 24 * 60 * 60 * 1000).toISOString();

    const { data: trendingPosts } = await supabaseAdmin
      .from('community_posts')
      .select('tags')
      .gte('created_at', thirtyDaysAgo);

    const { data: popularPosts } = await supabaseAdmin
      .from('community_posts')
      .select('tags')
      .order('created_at', { ascending: false })
      .limit(500);

    const recentTagCounts = {};
    (trendingPosts || []).forEach(p => {
      (p.tags || []).forEach(tag => {
        const key = tag.toLowerCase();
        recentTagCounts[key] = (recentTagCounts[key] || 0) + 1;
      });
    });

    const tagCounts = {};
    (popularPosts || []).forEach(p => {
      (p.tags || []).forEach(tag => {
        const key = tag.toLowerCase();
        tagCounts[key] = (tagCounts[key] || 0) + 1;
      });
    });

    const trending = Object.entries(recentTagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag, count]) => ({ tag: `#${tag}`, count }));

    const popular = Object.entries(tagCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => `#${tag}`);

    // ── Build base query ────────────────────────────────────────
    let query = supabaseAdmin.from('community_posts').select('*');

    if (mine === 'true') {
      if (!userId) return res.json({ posts: [], trending, popular, message: 'Login to view your posts' });
      query = query.eq('user_id', userId);
    }

    if (saved === 'true') {
      if (!userId) return res.json({ posts: [], trending, popular, message: 'Login to view your saved posts' });
      const { data: savedPosts } = await supabaseAdmin
        .from('community_saves')
        .select('post_id')
        .eq('user_id', userId);
      const savedIds = savedPosts?.map(s => s.post_id) || [];
      if (savedIds.length === 0) {
        return res.json({ posts: [], trending, popular });
      }
      query = query.in('id', savedIds);
    }

    // ── Determine sort ──────────────────────────────────────────
    let posts = [];

    if (sort === 'trending') {
      const { data: allPosts, error } = await query;
      if (error) throw error;

      const P = 1.5;

      const scored = (allPosts || []).map(p => {
        const hours = (now - new Date(p.created_at)) / (1000 * 60 * 60);
        const score = (p.upvotes + 2 * p.comments_count) / Math.pow(hours + 2, P);
        return { ...p, score };
      });

      scored.sort((a, b) => b.score - a.score);

      posts = scored.slice(offset, offset + limit);
    } else if (sort === 'new') {
      query = query.order('created_at', { ascending: false });
      query = query.range(offset, offset + limit - 1);
      const { data, error } = await query;
      if (error) throw error;
      posts = data || [];
    } else {
      query = query.order('upvotes', { ascending: false });
      query = query.range(offset, offset + limit - 1);
      const { data, error } = await query;
      if (error) throw error;
      posts = data || [];
    }

    await attachAvatars(posts);
    if (userId) {
      await attachUserData(posts, userId);
    }

    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    const { count: todayActivity } = await supabaseAdmin
      .from('community_posts')
      .select('id', { count: 'exact', head: true })
      .gte('created_at', todayStart.toISOString());

    res.json({ posts: posts || [], trending, popular, page, limit, todayActivity });
  } catch (err) {
    console.error('GET /api/community/posts error:', err.message);
    next(err);
  }
});

// ── GET /api/community/stats — community statistics ────────────
router.get('/stats', async (req, res, next) => {
  try {
    const [{ count: totalPosts }, { count: totalComments }, { data: postUsers }] = await Promise.all([
      supabaseAdmin.from('community_posts').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('community_comments').select('id', { count: 'exact', head: true }),
      supabaseAdmin.from('community_posts').select('user_id'),
    ]);

    const activeUsers = new Set((postUsers || []).map(p => p.user_id)).size;

    res.json({ totalPosts: totalPosts || 0, totalComments: totalComments || 0, activeUsers: activeUsers || 0 });
  } catch (err) {
    console.error('GET /api/community/stats error:', err.message);
    next(err);
  }
});


// ── GET /api/community/posts/:id — single post with user data ──
router.get('/:id', optionalAuth, async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user?.id;

    const { data: post, error } = await supabaseAdmin
      .from('community_posts')
      .select('*')
      .eq('id', postId)
      .single();

    if (error || !post) {
      return res.status(404).json({ error: 'Post not found.' });
    }

    await attachAvatars([post]);
    if (userId) {
      await attachUserData([post], userId);
    }

    res.json({ post });
  } catch (err) {
    console.error('GET /api/community/posts/:id error:', err.message);
    next(err);
  }
});

// ── POST /api/community/posts ─────────────────────────────────
router.post('/', authenticate, async (req, res, next) => {
  try {
    const { title, content, code, code_language, tags } = req.body;
    const userId = req.user.id;

    if (!title?.trim()) {
      return res.status(400).json({ error: 'Title is required.' });
    }
    if (!content?.trim() && !code?.trim()) {
      return res.status(400).json({ error: 'Content or code is required.' });
    }

    const { data: userData } = await supabaseAdmin
      .from('users')
      .select('full_name, role, avatar_url')
      .eq('id', userId)
      .single();

    const authorName = userData?.full_name || 'Anonymous';
    const authorRole = userData?.role || '';
    const authorAvatar = userData?.avatar_url || '';

    const tagArray = typeof tags === 'string'
      ? tags.split(',').map(t => t.trim().replace(/^#/, '')).filter(Boolean)
      : Array.isArray(tags) ? tags : [];

    const insertData = {
      user_id: userId,
      title: title.trim(),
      content: (content || '').trim(),
      author_name: authorName,
      author_role: authorRole,
      tags: tagArray,
    };
    if (code && code.trim()) insertData.code = code.trim();
    if (code_language) insertData.code_language = code_language;

    const { data, error } = await supabaseAdmin
      .from('community_posts')
      .insert(insertData)
      .select()
      .single();

    if (error) throw error;
    data.userVote = 0;
    data.isSaved = false;
    data.author_avatar = authorAvatar;

    res.status(201).json({ post: data });
  } catch (err) {
    console.error('POST /api/community/posts error:', err.message);
    next(err);
  }
});

// ── DELETE /api/community/comments/:commentId ─────────────────
router.delete('/comments/:commentId', authenticate, async (req, res, next) => {
  try {
    const commentId = req.params.commentId;
    const userId = req.user.id;
    const admin = await isAdmin(userId);

    const { data: comment } = await supabaseAdmin
      .from('community_comments')
      .select('post_id, user_id')
      .eq('id', commentId)
      .single();

    if (!comment) return res.status(404).json({ error: 'Comment not found.' });

    if (!admin && comment.user_id !== userId) {
      return res.status(403).json({ error: 'You can only delete your own comments.' });
    }

    const { error } = await supabaseAdmin
      .from('community_comments')
      .delete()
      .eq('id', commentId);

    if (error) throw error;

    // Decrement comments_count
    await supabaseAdmin.rpc('dec_comm_count', { pid: comment.post_id });

    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/community/comments/:commentId error:', err.message);
    next(err);
  }
});

// ── DELETE /api/community/posts/:id — delete own post ────────
router.delete('/:id', authenticate, async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;
    const admin = await isAdmin(userId);

    const { data: post } = await supabaseAdmin
      .from('community_posts')
      .select('user_id')
      .eq('id', postId)
      .single();

    if (!post) return res.status(404).json({ error: 'Post not found.' });
    if (!admin && post.user_id !== userId) {
      return res.status(403).json({ error: 'You can only delete your own posts.' });
    }

    const { error } = await supabaseAdmin.from('community_posts').delete().eq('id', postId);
    if (error) throw error;

    res.json({ success: true });
  } catch (err) {
    console.error('DELETE /api/community/posts/:id error:', err.message);
    next(err);
  }
});

// ── POST /api/community/posts/:id/vote ────────────────────────
router.post('/:id/vote', authenticate, async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;
    const { voteType } = req.body;

    if (![1, -1].includes(voteType)) {
      return res.status(400).json({ error: 'voteType must be 1 or -1.' });
    }

    const { data: existing } = await supabaseAdmin
      .from('community_votes')
      .select('id, vote_type')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .maybeSingle();

    let newVoteType;
    if (existing) {
      if (existing.vote_type === voteType) {
        await supabaseAdmin.from('community_votes').delete().eq('id', existing.id);
        newVoteType = 0;
      } else {
        await supabaseAdmin.from('community_votes').update({ vote_type: voteType }).eq('id', existing.id);
        newVoteType = voteType;
      }
    } else {
      await supabaseAdmin.from('community_votes').insert({ post_id: postId, user_id: userId, vote_type: voteType });
      newVoteType = voteType;
    }

    const { data: post } = await supabaseAdmin
      .from('community_posts')
      .select('upvotes, user_id, title')
      .eq('id', postId)
      .single();

    const delta = existing
      ? (existing.vote_type === voteType ? -voteType : voteType * 2)
      : voteType;
    const upvotes = (post?.upvotes || 0) + delta;
    await supabaseAdmin.from('community_posts').update({ upvotes }).eq('id', postId);

    if (newVoteType === 1 && post?.user_id && post.user_id !== userId) {
      await createNotification({
        userId: post.user_id,
        category: 'community',
        type: 'post_upvote',
        title: 'Post Upvoted',
        body: `Someone upvoted your post "${post.title}".`,
      });
    }

    res.json({ upvotes, userVote: newVoteType });
  } catch (err) {
    console.error('POST /api/community/posts/:id/vote error:', err.message);
    next(err);
  }
});

// ── POST /api/community/posts/:id/save — toggle save ──────────
router.post('/:id/save', authenticate, async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;

    const { data: existing } = await supabaseAdmin
      .from('community_saves')
      .select('id')
      .eq('post_id', postId)
      .eq('user_id', userId)
      .maybeSingle();

    let isSaved;
    if (existing) {
      await supabaseAdmin.from('community_saves').delete().eq('id', existing.id);
      isSaved = false;
    } else {
      await supabaseAdmin.from('community_saves').insert({ post_id: postId, user_id: userId });
      isSaved = true;
    }

    if (isSaved) {
      const { data: post } = await supabaseAdmin.from('community_posts').select('user_id, title').eq('id', postId).single();
      if (post?.user_id && post.user_id !== userId) {
        await createNotification({
          userId: post.user_id,
          category: 'community',
          type: 'post_saved',
          title: 'Post Saved',
          body: `Someone bookmarked your post "${post.title}".`,
        });
      }
    }

    res.json({ isSaved });
  } catch (err) {
    console.error('POST /api/community/posts/:id/save error:', err.message);
    next(err);
  }
});

// ── GET /api/community/posts/:id/comments ─────────────────────
router.get('/:id/comments', optionalAuth, async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user?.id;

    const { data: comments, error } = await supabaseAdmin
      .from('community_comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (error) throw error;

    // Mark user's own comments + attach avatar_url
    if (comments?.length) {
      const commentUserIds = [...new Set(comments.map(c => c.user_id))];
      const { data: commentUsers } = await supabaseAdmin
        .from('users')
        .select('id, avatar_url')
        .in('id', commentUserIds);
      const commentAvatarMap = {};
      if (commentUsers) commentUsers.forEach(u => { commentAvatarMap[u.id] = u.avatar_url; });

      comments.forEach(c => {
        c.isOwn = !!userId && c.user_id === userId;
        c.author_avatar = commentAvatarMap[c.user_id] || '';
      });
    }

    res.json({ comments: comments || [] });
  } catch (err) {
    console.error('GET /api/community/posts/:id/comments error:', err.message);
    next(err);
  }
});

// ── POST /api/community/posts/:id/comments ────────────────────
router.post('/:id/comments', authenticate, async (req, res, next) => {
  try {
    const postId = req.params.id;
    const userId = req.user.id;
    const { content } = req.body;

    if (!content?.trim()) {
      return res.status(400).json({ error: 'Comment content is required.' });
    }

    // Get author info
    const { data: userData } = await supabaseAdmin
      .from('users')
      .select('full_name, role, avatar_url')
      .eq('id', userId)
      .single();

    const authorName = userData?.full_name || 'Anonymous';
    const authorRole = userData?.role || '';
    const authorAvatar = userData?.avatar_url || '';

    // Insert comment
    const { data: comment, error } = await supabaseAdmin
      .from('community_comments')
      .insert({
        post_id: postId,
        user_id: userId,
        content: content.trim(),
        author_name: authorName,
        author_role: authorRole,
      })
      .select()
      .single();

    if (error) throw error;
    comment.isOwn = true;
    comment.author_avatar = authorAvatar;

    // Increment comments_count on post
    await supabaseAdmin.rpc('inc_comm_count', { pid: postId });

    const { data: post } = await supabaseAdmin.from('community_posts').select('user_id, title').eq('id', postId).single();
    if (post?.user_id && post.user_id !== userId) {
      await createNotification({
        userId: post.user_id,
        category: 'community',
        type: 'new_comment',
        title: 'New Reply',
        body: `${authorName} commented on your post "${post.title}".`,
      });
    }

    res.status(201).json({ comment });
  } catch (err) {
    console.error('POST /api/community/posts/:id/comments error:', err.message);
    next(err);
  }
});

module.exports = router;
