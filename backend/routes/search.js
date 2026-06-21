const express = require('express');
const { supabase } = require('../lib/supabase');
const { embed } = require('../lib/embeddings');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');
const ai = require('../lib/ai'); 
const router = express.Router();

function preClean(text) {
    if (!text) return "";
    return text.replace(/\s+/g, ' ').trim();
}

// ── GET /api/search ───────────────────────────────────────────
// Semantic search: returns books only (no text passages)
router.get('/', async (req, res) => {
    try {
        const { q, limit = 5 } = req.query;

        if (!q) {
            return res.status(400).json({ 
                status: "error", 
                message: "Query parameter 'q' is required" 
            });
        }

        const queryVector = await embed(q);
        await getQdrantClient();

        const results = await client.search(COLLECTIONS.BOOK_CHUNKS, {
            vector: queryVector,
            limit: parseInt(limit),
            with_payload: true
        });

        if (!results || results.length === 0) {
            return res.json({ status: "success", query: q, count: 0, results: [] });
        }

        // Deduplicate by book_id, keep highest score
        const bestMatches = new Map();
        results.forEach(point => {
            const id = point.payload.book_id;
            if (!bestMatches.has(id) || bestMatches.get(id).rawScore < point.score) {
                bestMatches.set(id, {
                    book_id: id,
                    score: point.score.toFixed(3),
                    rawScore: point.score,
                    page_start: point.payload.page_start,
                    chapter_title: point.payload.chapter_title,
                    text: point.payload.text
                });
            }
        });

        const matches = Array.from(bestMatches.values()).sort((a, b) => b.rawScore - a.rawScore);
        const bookIds = matches.map(m => m.book_id);

        const { data: books, error: fetchErr } = await supabase
            .from('books')
            .select('id, title, author, cover_url, description, difficulty_level, genres, total_pages')
            .in('id', bookIds);

        if (fetchErr) {
            return res.status(500).json({ status: "error", message: fetchErr.message });
        }

        const bookMap = Object.fromEntries((books || []).map(b => [b.id, b]));

        const refinedResults = matches.map(m => {
            const book = bookMap[m.book_id];
            return {
                book_id: m.book_id,
                book_title: book?.title || "Unknown Book",
                author: book?.author || "Unknown Author",
                cover_url: book?.cover_url || null,
                description: book?.description || null,
                difficulty_level: book?.difficulty_level || null,
                genres: book?.genres || [],
                total_pages: book?.total_pages || 0,
                score: m.score,
                page_start: m.page_start,
                chapter_title: m.chapter_title,
                text: m.text
            };
        });

        res.json({
            status: "success",
            query: q,
            type: "semantic",
            count: refinedResults.length,
            results: refinedResults
        });

    } catch (err) { 
        console.error("Search Error:", err.stack);
        res.status(500).json({ 
            status: "error", 
            message: "Internal Server Error",
            details: err.message 
        }); 
    }
});

// ── GET /api/search/titles ────────────────────────────────────
// Book name search: searches books by title using ILIKE
router.get('/titles', async (req, res) => {
    try {
        const { q, limit = 20 } = req.query;

        if (!q) {
            return res.status(400).json({ 
                status: "error", 
                message: "Query parameter 'q' is required" 
            });
        }

        const { data: books, error } = await supabase
            .from('books')
            .select('id, title, author, cover_url, description, difficulty_level, genres, total_pages')
            .ilike('title', `%${q}%`)
            .order('title', { ascending: true })
            .limit(parseInt(limit));

        if (error) {
            return res.status(500).json({ status: "error", message: error.message });
        }

        const results = (books || []).map(b => ({
            book_id: b.id,
            book_title: b.title,
            author: b.author,
            cover_url: b.cover_url,
            description: b.description,
            difficulty_level: b.difficulty_level,
            genres: b.genres,
            total_pages: b.total_pages,
            score: null
        }));

        res.json({
            status: "success",
            query: q,
            type: "title",
            count: results.length,
            results
        });

    } catch (err) {
        console.error("Title Search Error:", err.stack);
        res.status(500).json({ 
            status: "error", 
            message: "Internal Server Error",
            details: err.message 
        });
    }
});

module.exports = router;
