const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const router = express.Router();

// GET /api/notes
router.get('/', async (req, res) => {
    try {
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

        const token = authHeader.split(' ')[1];
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

        const { data, error } = await supabase
            .from('notes')
            .select('*')
            .eq('user_id', user.id)
            .order('updated_at', { ascending: false });

        if (error) throw error;
        res.json({ notes: data });
    } catch (err) {
        console.error('Error fetching all notes:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/notes/:bookId
router.get('/:bookId', async (req, res) => {
    try {
        const { bookId } = req.params;
        const pageNumber = req.query.page;
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

        const token = authHeader.split(' ')[1];
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

        let query = supabase.from('notes').select('*').eq('user_id', user.id).eq('book_id', bookId);
        if (pageNumber) {
            query = query.eq('page_number', parseInt(pageNumber));
        } else {
            // Get all notes for the book ordered by page
            query = query.order('page_number', { ascending: true });
        }

        const { data, error } = await query;

        if (error) throw error;
        
        // If query was for a specific page, return the first note or null
        if (pageNumber) {
            res.json({ note: data.length > 0 ? data[0] : null });
        } else {
            res.json({ notes: data });
        }

    } catch (err) {
        console.error('Error fetching notes:', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/notes
router.post('/', async (req, res) => {
    try {
        const { bookId, bookTitle, chapterId, chapterTitle, pageNumber, content } = req.body;
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

        const token = authHeader.split(' ')[1];
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

        // Upsert based on user_id, book_id, and page_number to have 1 note per page
        // Wait, Supabase upsert requires unique constraint on the conflict columns.
        // If we don't have a unique constraint, we can check if it exists first.
        const { data: existing } = await supabase.from('notes')
            .select('id')
            .eq('user_id', user.id)
            .eq('book_id', bookId)
            .eq('page_number', pageNumber)
            .single();

        let result;
        if (existing) {
            // Update
            const { data, error } = await supabaseAdmin.from('notes')
                .update({ content, chapter_id: chapterId, chapter_title: chapterTitle, updated_at: new Date() })
                .eq('id', existing.id)
                .select()
                .single();
            if (error) throw error;
            result = data;
        } else {
            // Insert
            const { data, error } = await supabaseAdmin.from('notes')
                .insert({
                    user_id: user.id,
                    book_id: bookId,
                    book_title: bookTitle,
                    chapter_id: chapterId,
                    chapter_title: chapterTitle,
                    page_number: pageNumber,
                    content: content
                })
                .select()
                .single();
            if (error) throw error;
            result = data;
        }

        res.json({ success: true, note: result });

    } catch (err) {
        console.error('Error saving note:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
