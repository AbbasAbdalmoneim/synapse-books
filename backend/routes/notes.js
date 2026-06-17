const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { checkDailyQuestCompletion } = require('../lib/quest');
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
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

        const token = authHeader.split(' ')[1];
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

        const { data, error } = await supabase
            .from('notes')
            .select('*')
            .eq('user_id', user.id)
            .eq('book_id', bookId);

        if (error) throw error;
        res.json({ note: data.length > 0 ? data[0] : null });
    } catch (err) {
        console.error('Error fetching note:', err);
        res.status(500).json({ error: err.message });
    }
});

// POST /api/notes
router.post('/', async (req, res) => {
    try {
        const { bookId, bookTitle, chapterId, chapterTitle, content } = req.body;
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

        const token = authHeader.split(' ')[1];
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

        const { data: existing } = await supabase.from('notes')
            .select('id')
            .eq('user_id', user.id)
            .eq('book_id', bookId)
            .single();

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
                    user_id: user.id,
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
            await checkDailyQuestCompletion(user.id, 'take_note', 1);
        }

        res.json({ success: true, note: result });
    } catch (err) {
        console.error('Error saving note:', err);
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/notes/:noteId
router.delete('/:noteId', async (req, res) => {
    try {
        const { noteId } = req.params;
        const authHeader = req.headers.authorization;
        if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

        const token = authHeader.split(' ')[1];
        const { data: { user }, error: authError } = await supabase.auth.getUser(token);
        if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

        const { error } = await supabaseAdmin.from('notes')
            .delete()
            .eq('id', noteId)
            .eq('user_id', user.id);

        if (error) throw error;
        res.json({ success: true });
    } catch (err) {
        console.error('Error deleting note:', err);
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
