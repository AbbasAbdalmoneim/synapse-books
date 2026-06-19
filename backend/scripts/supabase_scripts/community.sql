-- =============================================================
-- Community Hub: posts + voting
-- Run this in Supabase SQL Editor after the core schema.
-- =============================================================

-- 1. community_posts
CREATE TABLE IF NOT EXISTS community_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  code TEXT DEFAULT '',
  code_language TEXT DEFAULT 'text',
  author_name TEXT NOT NULL,
  author_role TEXT DEFAULT '',
  upvotes INT DEFAULT 0,
  comments_count INT DEFAULT 0,
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add code/code_language columns if missing (migration)
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS code TEXT DEFAULT '';
ALTER TABLE community_posts ADD COLUMN IF NOT EXISTS code_language TEXT DEFAULT 'text';

-- 2. community_votes
CREATE TABLE IF NOT EXISTS community_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type INT NOT NULL CHECK (vote_type IN (1, -1)),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- 3. Indexes
CREATE INDEX IF NOT EXISTS idx_community_posts_created_at ON community_posts(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_community_posts_upvotes ON community_posts(upvotes DESC);
CREATE INDEX IF NOT EXISTS idx_community_votes_post_id ON community_votes(post_id);
CREATE INDEX IF NOT EXISTS idx_community_votes_user_id ON community_votes(user_id);

-- 4. Row Level Security
ALTER TABLE community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_votes ENABLE ROW LEVEL SECURITY;

-- community_posts policies
DROP POLICY IF EXISTS "Anyone can read posts" ON community_posts;
CREATE POLICY "Anyone can read posts"
  ON community_posts FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can create posts" ON community_posts;
CREATE POLICY "Authenticated users can create posts"
  ON community_posts FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own posts" ON community_posts;
CREATE POLICY "Users can update own posts"
  ON community_posts FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own posts" ON community_posts;
CREATE POLICY "Users can delete own posts"
  ON community_posts FOR DELETE USING (auth.uid() = user_id);

-- community_votes policies
DROP POLICY IF EXISTS "Anyone can read votes" ON community_votes;
CREATE POLICY "Anyone can read votes"
  ON community_votes FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can vote" ON community_votes;
CREATE POLICY "Authenticated users can vote"
  ON community_votes FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can update own votes" ON community_votes;
CREATE POLICY "Users can update own votes"
  ON community_votes FOR UPDATE USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own votes" ON community_votes;
CREATE POLICY "Users can delete own votes"
  ON community_votes FOR DELETE USING (auth.uid() = user_id);

-- =============================================================
-- Community Hub: comments + saved posts
-- =============================================================

-- 5. community_comments
CREATE TABLE IF NOT EXISTS community_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  author_name TEXT NOT NULL,
  author_role TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. community_saves
CREATE TABLE IF NOT EXISTS community_saves (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES community_posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(post_id, user_id)
);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_community_comments_post_id ON community_comments(post_id);
CREATE INDEX IF NOT EXISTS idx_community_comments_user_id ON community_comments(user_id);
CREATE INDEX IF NOT EXISTS idx_community_saves_user_id ON community_saves(user_id);

-- RLS
ALTER TABLE community_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE community_saves ENABLE ROW LEVEL SECURITY;

-- community_comments policies
DROP POLICY IF EXISTS "Anyone can read comments" ON community_comments;
CREATE POLICY "Anyone can read comments"
  ON community_comments FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can create comments" ON community_comments;
CREATE POLICY "Authenticated users can create comments"
  ON community_comments FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own comments" ON community_comments;
CREATE POLICY "Users can delete own comments"
  ON community_comments FOR DELETE USING (auth.uid() = user_id);

-- community_saves policies
DROP POLICY IF EXISTS "Anyone can read saves" ON community_saves;
CREATE POLICY "Anyone can read saves"
  ON community_saves FOR SELECT USING (true);

DROP POLICY IF EXISTS "Authenticated users can save posts" ON community_saves;
CREATE POLICY "Authenticated users can save posts"
  ON community_saves FOR INSERT WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "Users can delete own saves" ON community_saves;
CREATE POLICY "Users can delete own saves"
  ON community_saves FOR DELETE USING (auth.uid() = user_id);

-- =============================================================
-- Helper functions for atomic comment count updates
-- =============================================================
CREATE OR REPLACE FUNCTION inc_comm_count(pid UUID)
RETURNS void AS $$
  UPDATE community_posts SET comments_count = comments_count + 1 WHERE id = pid;
$$ LANGUAGE sql;

CREATE OR REPLACE FUNCTION dec_comm_count(pid UUID)
RETURNS void AS $$
  UPDATE community_posts SET comments_count = GREATEST(comments_count - 1, 0) WHERE id = pid;
$$ LANGUAGE sql;
