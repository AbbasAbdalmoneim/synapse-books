const express = require('express');
const { supabase } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();

// ── GET /api/books ────────────────────────────────────────────
// Returns all books, with optional filtering.
// Query params:
//   ?difficulty=beginner
//   ?genre=science
//   ?tag=physics
//   ?limit=20&offset=0
router.get('/', async (req, res, next) => {
  try {
    const { difficulty, genre, tag, limit = 20, offset = 0 } = req.query;

    let query = supabase
      .from('books')
      .select('id, title, author, description, cover_url, genres, tags, difficulty_level, total_pages')
      .range(Number(offset), Number(offset) + Number(limit) - 1)
      .order('title');

    // Apply optional filters
    if (difficulty) query = query.eq('difficulty_level', difficulty);
    if (genre) {
      const lower = genre.toLowerCase();
      query = query.or(`genres.cs.{"${genre}"},tags.cs.{"${genre}"},genres.cs.{"${lower}"},tags.cs.{"${lower}"}`);
    }
    if (tag)        query = query.contains('tags', [tag]);

    const { data, error } = await query;

    if (error) return res.status(500).json({ error: error.message });

    res.json({ books: data, count: data.length });
  } catch (err) {
    next(err);
  }
});


// ── GET /api/books/recommended ────────────────────────────────
// Returns books filtered to match the user's reading level and interests.
router.get('/recommended', authenticate, async (req, res, next) => {
  try {
    // 1. Fetch the user's profile
    const { data: profile, error: profileError } = await supabase
      .from('user_profiles')
      .select('interests, reading_level')
      .eq('user_id', req.user.id)
      .single();

    if (profileError) return res.status(404).json({ error: 'User profile not found.' });

    // 2. Query books matching their level, with overlap on interests
    const { data, error } = await supabase
      .from('books')
      .select('id, title, author, description, cover_url, genres, tags, difficulty_level, total_pages')
      .eq('difficulty_level', profile.reading_level)
      .overlaps('genres', profile.interests) // at least one genre matches an interest
      .limit(20);

    if (error) return res.status(500).json({ error: error.message });

    res.json({ books: data });
  } catch (err) {
    next(err);
  }
});


// ── GET /api/books/:id ────────────────────────────────────────
// Returns a single book with all its chapters and the user's progress.
router.get('/:id', async (req, res, next) => {
  try {
    const { id } = req.params;

    // Fetch the book + chapters in one query
    const { data: book, error: bookError } = await supabase
      .from('books')
      .select(`
        *,
        chapters (
          id,
          chapter_number,
          title,
          page_start,
          page_end
        )
      `)
      .eq('id', id)
      .order('chapter_number', { referencedTable: 'chapters' })
      .single();

    if (bookError) return res.status(404).json({ error: 'Book not found.' });

    // Fetch the user's reading progress for this book (if any)
    let progress = null;
    if (req.user && req.user.id) {
      const { data } = await supabase
        .from('user_book_progress')
        .select('current_page, completion_pct, status, last_read_at')
        .eq('user_id', req.user.id)
        .eq('book_id', id)
        .single();
      progress = data;
    }

    res.json({ book, progress });
  } catch (err) {
    next(err);
  }
});


module.exports = router;
