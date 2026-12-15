-- ════════════════════════════════════════════════════════════════
-- Synapse — vector search inside Supabase (pgvector)
-- Replaces the external Qdrant cluster.
--
-- Run ONCE in: Supabase Dashboard → SQL Editor → New query → Run
-- Safe to run again (everything is "if not exists" / "or replace").
-- ════════════════════════════════════════════════════════════════

-- 1. Enable the pgvector extension
create extension if not exists vector with schema extensions;

-- 2. Book chunks: one row per text chunk of a chapter (used by search, chat, quizzes)
create table if not exists public.book_chunks (
  id            uuid primary key,
  book_id       uuid not null references public.books(id) on delete cascade,
  chapter_id    uuid,
  book_title    text,
  chapter_title text,
  page_start    integer,
  text          text not null,
  embedding     extensions.vector(384) not null,  -- all-MiniLM-L6-v2 → 384 numbers
  created_at    timestamptz not null default now()
);

create index if not exists book_chunks_book_id_idx    on public.book_chunks (book_id);
create index if not exists book_chunks_chapter_id_idx on public.book_chunks (chapter_id);

-- HNSW = fast approximate nearest-neighbour index (cosine distance)
create index if not exists book_chunks_embedding_idx
  on public.book_chunks using hnsw (embedding extensions.vector_cosine_ops);

-- 3. Book vectors: one average vector per book (used by "For You" and "Similar books")
create table if not exists public.book_vectors (
  book_id    uuid primary key references public.books(id) on delete cascade,
  title      text,
  author     text,
  embedding  extensions.vector(384) not null,
  updated_at timestamptz not null default now()
);

create index if not exists book_vectors_embedding_idx
  on public.book_vectors using hnsw (embedding extensions.vector_cosine_ops);

-- 4. Security: only the backend (service role key) can read/write these tables.
--    RLS on + no policies = the public anon key gets nothing.
alter table public.book_chunks  enable row level security;
alter table public.book_vectors enable row level security;

-- 5. Search functions (called from the backend with supabase.rpc)
--    similarity = 1 - cosine distance  → same meaning as Qdrant's "score"
create or replace function public.match_book_chunks(
  query_embedding   extensions.vector(384),
  match_count       integer default 5,
  filter_book_id    uuid    default null,
  filter_chapter_id uuid    default null
)
returns table (
  id            uuid,
  book_id       uuid,
  chapter_id    uuid,
  book_title    text,
  chapter_title text,
  page_start    integer,
  text          text,
  similarity    double precision
)
language sql
stable
set search_path = public, extensions
as $$
  select c.id, c.book_id, c.chapter_id, c.book_title, c.chapter_title, c.page_start, c.text,
         1 - (c.embedding <=> query_embedding) as similarity
  from public.book_chunks c
  where (filter_book_id    is null or c.book_id    = filter_book_id)
    and (filter_chapter_id is null or c.chapter_id = filter_chapter_id)
  order by c.embedding <=> query_embedding
  limit match_count;
$$;

create or replace function public.match_book_vectors(
  query_embedding extensions.vector(384),
  match_count     integer default 10
)
returns table (
  book_id    uuid,
  title      text,
  author     text,
  similarity double precision
)
language sql
stable
set search_path = public, extensions
as $$
  select v.book_id, v.title, v.author,
         1 - (v.embedding <=> query_embedding) as similarity
  from public.book_vectors v
  order by v.embedding <=> query_embedding
  limit match_count;
$$;

-- Only the backend may call the search functions
revoke execute on function public.match_book_chunks(extensions.vector, integer, uuid, uuid) from public, anon, authenticated;
revoke execute on function public.match_book_vectors(extensions.vector, integer) from public, anon, authenticated;
grant  execute on function public.match_book_chunks(extensions.vector, integer, uuid, uuid) to service_role;
grant  execute on function public.match_book_vectors(extensions.vector, integer) to service_role;
