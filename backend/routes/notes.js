const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');
const { checkDailyQuestCompletion } = require('../lib/quest');
const router = express.Router();

// GET /api/notes
router.get('/', authenticate, async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('notes')
            .select('*')
            .eq('user_id', req.user.id)
            .order('updated_at', { ascending: false });

        if (error) throw error;
        res.json({ notes: data });
    } catch (err) {
        console.error('Error fetching all notes:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/notes/:bookId
router.get('/:bookId', authenticate, async (req, res) => {
    try {
        const { bookId } = req.params;
        const { data, error } = await supabaseAdmin
            .from('notes')
            .select('*')
            .eq('user_id', req.user.id)
            .eq('book_id', bookId);

        if (error) throw error;
        res.json({ notes: data });
    } catch (err) {
        console.error('Error fetching note:', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/notes
router.post('/', authenticate, async (req, res) => {
    try {
        const { bookId, bookTitle, chapterId, chapterTitle, content } = req.body;
        
        let query = supabase.from('notes')
            .select('id')
            .eq('user_id', req.user.id)
            .eq('book_id', bookId);

        if (chapterId) {
            query = query.eq('chapter_id', chapterId);
        } else {
            query = query.is('chapter_id', null);
        }

        const { data: existing } = await query.maybeSingle();

        let result;
        if (existing) {
            const { data, error } = await supabaseAdmin.from('notes')
                .update({ content, chapter_id: chapterId, chapter_title: chapterTitle, updated_at: new Date() })
                .eq('id', existing.id)
                .select()
                .single();
            if (error) throw error;
            result = data;
        } else {
            const { data, error } = await supabaseAdmin.from('notes')
                .insert({
                    user_id: req.user.id,
                    book_id: bookId,
                    book_title: bookTitle,
                    chapter_id: chapterId,
                    chapter_title: chapterTitle,
                    content: content
                })
                .select()
                .single();
            if (error) throw error;
            result = data;
            await checkDailyQuestCompletion(req.user.id, 'take_note', 1);
        }

        res.json({ success: true, note: result });
    } catch (err) {
        console.error('Error saving note:', err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/notes
router.delete('/', authenticate, async (req, res) => {
    try {
        const { error } = await supabaseAdmin.from('notes')
            .delete()
            .eq('user_id', req.user.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting all notes:', err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/notes/:noteId
router.delete('/:noteId', authenticate, async (req, res) => {
    try {
        const { noteId } = req.params;
        const { error } = await supabaseAdmin.from('notes')
            .delete()
            .eq('id', noteId)
            .eq('user_id', req.user.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting note:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
