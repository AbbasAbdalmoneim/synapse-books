const express = require('express');
const { supabase } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');
const { checkDailyQuestCompletion } = require('../lib/quest');
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const pdfParse = require('pdf-parse');
const { getQdrantClient, COLLECTIONS } = require('../lib/qdrant');

const router = express.Router();

const r2 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});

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
      .select('id, title, author, description, cover_url, genres, tags, difficulty_level, total_pages, avg_rating, total_ratings')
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
      .select('id, title, author, description, cover_url, genres, tags, difficulty_level, total_pages, avg_rating, total_ratings')
      .eq('difficulty_level', profile.reading_level)
      .overlaps('genres', profile.interests) // at least one genre matches an interest
      .limit(20);

    if (error) return res.status(500).json({ error: error.message });

    res.json({ books: data });
  } catch (err) {
    next(err);
  }
});
// ── GET /api/books/for-you ────────────────────────────────
// Semantic recommendations based on user's reading history
router.get('/for-you', authenticate, async (req, res, next) => {
  try {
    const { data: history } = await supabase
      .from('user_book_progress')
      .select('book_id')
      .eq('user_id', req.user.id)
      .limit(5);

    if (!history || history.length === 0) return res.json({ books: [] });

    const qClient = await getQdrantClient();
    const bookIds = history.map(h => h.book_id);
    
    const vecs = await qClient.retrieve(COLLECTIONS.BOOK_VECTORS, { ids: bookIds, with_vector: true });
    if (!vecs || vecs.length === 0) return res.json({ books: [] });

    const avgVec = new Array(384).fill(0);
    vecs.forEach(v => {
      for(let i=0; i<384; i++) avgVec[i] += v.vector[i];
    });
    for(let i=0; i<384; i++) avgVec[i] /= vecs.length;

    const searchRes = await qClient.search(COLLECTIONS.BOOK_VECTORS, {
      vector: avgVec,
      limit: 10
    });

    const recIds = searchRes.map(h => h.payload.book_id).filter(id => !bookIds.includes(id));
    if (recIds.length === 0) {
      console.log('For-You: recIds is empty after filter');
      return res.json({ books: [] });
    }

    const { data: books } = await supabase.from('books').select('id, title, author, description, cover_url, genres, tags, difficulty_level, total_pages').in('id', recIds);
    const sorted = recIds.map(id => books.find(b => b.id === id)).filter(Boolean);
    
    console.log('For-You: returning books', sorted.length);
    res.json({ books: sorted });
  } catch (err) {
    console.error('For-You Error:', err);
    next(err);
  }
});

// ── GET /api/books/:id/similar ────────────────────────────────
// Semantic recommendations based on a specific book
router.get('/:id/similar', async (req, res, next) => {
  try {
    const { id } = req.params;
    const qClient = await getQdrantClient();
    
    const vecs = await qClient.retrieve(COLLECTIONS.BOOK_VECTORS, { ids: [id], with_vector: true });
    if (!vecs || vecs.length === 0 || !vecs[0].vector) return res.json({ books: [] });

    const searchRes = await qClient.search(COLLECTIONS.BOOK_VECTORS, {
      vector: vecs[0].vector,
      limit: 6
    });

    const recIds = searchRes.map(h => h.payload.book_id).filter(bid => bid !== id);
    if (recIds.length === 0) return res.json({ books: [] });

    const { data: books } = await supabase.from('books').select('id, title, author, description, cover_url, genres, tags, difficulty_level, total_pages').in('id', recIds);
    const sorted = recIds.map(bid => books.find(b => b.id === bid)).filter(Boolean);
    
    res.json({ books: sorted });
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


// ── GET /api/books/:id/pdf ────────────────────────────────────
// Streams the PDF from R2
router.get('/:id/pdf', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: book } = await supabase.from('books').select('r2_key').eq('id', id).single();
    if (!book || !book.r2_key) return res.status(404).json({ error: 'PDF not found' });

    const command = new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: book.r2_key });
    const response = await r2.send(command);
    
    res.setHeader('Content-Type', 'application/pdf');
    response.Body.pipe(res);
  } catch (err) {
    next(err);
  }
});

// ── GET /api/books/:id/text ───────────────────────────────────
// Extracts text from the PDF in R2
router.get('/:id/text', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: book } = await supabase.from('books').select('r2_key').eq('id', id).single();
    if (!book || !book.r2_key) return res.status(404).json({ error: 'Text not found' });

    const command = new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: book.r2_key });
    const response = await r2.send(command);
    
    const chunksBuffer = [];
    for await (const chunk of response.Body) chunksBuffer.push(chunk);
    const buffer = Buffer.concat(chunksBuffer);
    
    const pdfData = await pdfParse(buffer);
    res.json({ text: pdfData.text });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/books/:id/bookmarks ───────────────────────────────
router.get('/:id/bookmarks', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: users } = await supabase.from('users').select('id').limit(1);
    const userId = users?.[0]?.id;
    if (!userId) return res.json({ bookmarks: [] });

    const { data, error } = await supabase
      .from('bookmarks')
      .select('*')
      .eq('book_id', id)
      .eq('user_id', userId);
      
    if (error) return res.status(500).json({ error: error.message });
    res.json({ bookmarks: data });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/books/:id/bookmarks ──────────────────────────────
router.post('/:id/bookmarks', async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page_number, note } = req.body;
    
    const { data: users } = await supabase.from('users').select('id').limit(1);
    const userId = users?.[0]?.id;
    if (!userId) return res.status(400).json({ error: 'No mock user found' });

    const { data: existing } = await supabase
      .from('bookmarks')
      .select('id')
      .eq('book_id', id)
      .eq('user_id', userId)
      .eq('page_number', page_number)
      .maybeSingle();
      
    if (existing) {
      if (note !== undefined) {
         const { data, error } = await supabase.from('bookmarks').update({ note }).eq('id', existing.id).select().single();
         if (error) return res.status(500).json({ error: error.message });
         return res.json({ bookmark: data });
      }
      return res.json({ bookmark: existing });
    }

    const { data, error } = await supabase
      .from('bookmarks')
      .insert({
        book_id: id,
        user_id: userId,
        page_number,
        note
      })
      .select()
      .single();
      
    if (error) return res.status(500).json({ error: error.message });
    res.json({ bookmark: data });
  } catch (err) {
    next(err);
  }
});

// ── DELETE /api/books/:id/bookmarks/:page ──────────────────────
router.delete('/:id/bookmarks/:page', async (req, res, next) => {
  try {
    const { id, page } = req.params;
    
    const { data: users } = await supabase.from('users').select('id').limit(1);
    const userId = users?.[0]?.id;
    if (!userId) return res.status(400).json({ error: 'No mock user found' });

    const { error } = await supabase
      .from('bookmarks')
      .delete()
      .eq('book_id', id)
      .eq('user_id', userId)
      .eq('page_number', page);
      
    if (error) return res.status(500).json({ error: error.message });
    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

// ── GET /api/books/:id/rating ────────────────────────────────
// Get the current user's rating for a specific book
router.get('/:id/rating', authenticate, async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('book_ratings')
      .select('rating')
      .eq('book_id', req.params.id)
      .eq('user_id', req.user.id)
      .single();

    if (error && error.code !== 'PGRST116') { // PGRST116 is "no rows returned"
      return res.status(500).json({ error: error.message });
    }

    res.json({ rating: data ? data.rating : null });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/books/:id/rate ─────────────────────────────────
// Submit or update a user's rating for a book
router.post('/:id/rate', authenticate, async (req, res, next) => {
  try {
    const { rating } = req.body;
    
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Upsert rating using conflict resolution on (book_id, user_id)
    const { data, error } = await supabase
      .from('book_ratings')
      .upsert({
        book_id: req.params.id,
        user_id: req.user.id,
        rating: rating
      }, {
        onConflict: 'book_id, user_id'
      })
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });

    await checkDailyQuestCompletion(req.user.id, 'rate_book', 1);

    res.json({ message: 'Rating saved', rating: data });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
