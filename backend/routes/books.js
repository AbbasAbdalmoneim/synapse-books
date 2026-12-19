const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');
const { checkDailyQuestCompletion } = require('../lib/quest');
const { S3Client, GetObjectCommand, HeadObjectCommand } = require('@aws-sdk/client-s3');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const pdfParse = require('pdf-parse');
const { getQdrantClient, COLLECTIONS } = require('../lib/qdrant');

const router = express.Router();

// Public, same-for-everyone responses: let Vercel's CDN serve them for a couple
// of minutes (and a stale copy while it refreshes), so visitors don't wait for
// the server to wake up. Each site domain gets its own copy (Vary: Origin).
const cdnCache = (seconds) => (req, res, next) => {
  res.set('Cache-Control', `public, s-maxage=${seconds}, stale-while-revalidate=86400`);
  next();
};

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
router.get('/', cdnCache(120), async (req, res, next) => {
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
router.get('/:id', cdnCache(120), async (req, res, next) => {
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


// ── PDF delivery ──────────────────────────────────────────────
// Books are large (often 20-40 MB). Two ways to get one:
//  1. GET /api/books/:id/pdf-url returns a short-lived signed link straight to
//     R2, so the browser downloads from Cloudflare instead of through this server.
//  2. GET /api/books/:id/pdf streams it through this server, with Range support
//     so the viewer can show the first page before the whole file arrives.
const r2KeyCache = new Map(); // book id -> r2 key (keys don't change)

async function getR2Key(id) {
  if (r2KeyCache.has(id)) return r2KeyCache.get(id);
  const { data: book } = await supabase.from('books').select('r2_key').eq('id', id).single();
  const key = book?.r2_key || null;
  if (key) r2KeyCache.set(id, key);
  return key;
}

const signedUrlCache = new Map(); // r2 key -> { url, expires }
const SIGNED_URL_TTL = 6 * 60 * 60; // seconds

router.get('/:id/pdf-url', async (req, res, next) => {
  try {
    const key = await getR2Key(req.params.id);
    if (!key) return res.status(404).json({ error: 'PDF not found' });

    const cached = signedUrlCache.get(key);
    // Reuse a link while it still has at least an hour left
    if (cached && cached.expires - Date.now() > 60 * 60 * 1000) {
      return res.json({ url: cached.url, size: cached.size });
    }
    // The viewer needs the file size to ask for pieces of it
    const [url, head] = await Promise.all([
      getSignedUrl(
        r2,
        new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key }),
        { expiresIn: SIGNED_URL_TTL }
      ),
      r2.send(new HeadObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key })),
    ]);
    const size = head.ContentLength || null;
    signedUrlCache.set(key, { url, size, expires: Date.now() + SIGNED_URL_TTL * 1000 });
    res.set('Cache-Control', 'private, max-age=1800');
    res.json({ url, size });
  } catch (err) {
    next(err);
  }
});

async function sendPdf(req, res, next) {
  try {
    const key = await getR2Key(req.params.id);
    if (!key) return res.status(404).json({ error: 'PDF not found' });

    const range = req.headers.range;
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Accept-Ranges', 'bytes');
    res.setHeader('Cache-Control', 'public, max-age=86400');

    if (req.method === 'HEAD') {
      const head = await r2.send(new HeadObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key }));
      res.setHeader('Content-Length', head.ContentLength);
      if (head.ETag) res.setHeader('ETag', head.ETag);
      return res.status(200).end();
    }

    const response = await r2.send(new GetObjectCommand({
      Bucket: process.env.R2_BUCKET_NAME,
      Key: key,
      ...(range ? { Range: range } : {}),
    }));

    if (response.ETag) res.setHeader('ETag', response.ETag);
    if (response.ContentLength != null) res.setHeader('Content-Length', response.ContentLength);
    if (range && response.ContentRange) {
      res.setHeader('Content-Range', response.ContentRange);
      res.status(206);
    }
    response.Body.pipe(res);
  } catch (err) {
    if (err?.name === 'InvalidRange' || err?.$metadata?.httpStatusCode === 416) {
      return res.status(416).end();
    }
    next(err);
  }
}
router.head('/:id/pdf', sendPdf);
router.get('/:id/pdf', sendPdf);

// ── GET /api/books/:id/text ───────────────────────────────────
// Extracts text from the PDF in R2
router.get('/:id/text', async (req, res, next) => {
  try {
    const { id } = req.params;
    const key = await getR2Key(id);
    if (!key) return res.status(404).json({ error: 'Text not found' });

    const command = new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: key });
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
router.get('/:id/bookmarks', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('bookmarks')
      .select('*')
      .eq('book_id', id)
      .eq('user_id', req.user.id);
      
    if (error) return res.status(500).json({ error: error.message });
    res.json({ bookmarks: data });
  } catch (err) {
    next(err);
  }
});

// ── POST /api/books/:id/bookmarks ──────────────────────────────
router.post('/:id/bookmarks', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { page_number, note } = req.body;
    
    const { data: existing } = await supabaseAdmin
      .from('bookmarks')
      .select('id')
      .eq('book_id', id)
      .eq('user_id', req.user.id)
      .eq('page_number', page_number)
      .maybeSingle();
      
    if (existing) {
      if (note !== undefined) {
         const { data, error } = await supabaseAdmin.from('bookmarks').update({ note }).eq('id', existing.id).select().single();
         if (error) return res.status(500).json({ error: error.message });
         return res.json({ bookmark: data });
      }
      return res.json({ bookmark: existing });
    }

    const { data, error } = await supabaseAdmin
      .from('bookmarks')
      .insert({
        book_id: id,
        user_id: req.user.id,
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
router.delete('/:id/bookmarks/:page', authenticate, async (req, res, next) => {
  try {
    const { id, page } = req.params;
    
    const { error } = await supabaseAdmin
      .from('bookmarks')
      .delete()
      .eq('book_id', id)
      .eq('user_id', req.user.id)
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
    const { data, error } = await supabaseAdmin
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
    const { data, error } = await supabaseAdmin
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
