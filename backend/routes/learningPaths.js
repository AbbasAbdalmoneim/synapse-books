const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('learning_paths')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    res.json({ learningPaths: data });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data: path, error: pathError } = await supabase
      .from('learning_paths')
      .select('*')
      .eq('id', id)
      .single();

    if (pathError) throw pathError;

    const { data: pathBooks, error: booksError } = await supabase
      .from('learning_path_books')
      .select(`
        position,
        section,
        books (
          id, title, author, cover_url, description
        )
      `)
      .eq('path_id', id)
      .order('position', { ascending: true });

    if (booksError) throw booksError;

    const { data: pathSections, error: sectionsError } = await supabase
      .from('learning_path_sections')
      .select('*')
      .eq('path_id', id)
      .order('position', { ascending: true });
      
    if (sectionsError) throw sectionsError;

    const bookIds = pathBooks.map(pb => pb.books.id);

    let isEnrolled = false;
    const { data: enrollment } = await supabaseAdmin
      .from('user_learning_paths')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('path_id', id)
      .single();
    if (enrollment) isEnrolled = true;

    let progressMap = {};
    if (isEnrolled && bookIds.length > 0) {
      const { data: progressData } = await supabaseAdmin
        .from('user_book_progress')
        .select('book_id, completion_pct, status, current_page')
        .eq('user_id', req.user.id)
        .in('book_id', bookIds);

      if (progressData) {
        for (const p of progressData) {
          progressMap[p.book_id] = {
            completion_pct: p.completion_pct,
            status: p.status,
            current_page: p.current_page
          };
        }
      }
    }

    const books = pathBooks.map(pb => ({
      books: pb.books,
      section: pb.section,
      progress: progressMap[pb.books.id] || null
    }));

    const total_count = books.length;
    const completed_count = books.filter(b => b.progress && b.progress.status === 'completed').length;
    const overall_progress = total_count > 0
      ? Math.round((books.reduce((sum, b) => sum + (b.progress?.completion_pct || 0), 0) / total_count) * 10000) / 100
      : 0;
    const current_book_index = books.findIndex(b => !b.progress || b.progress.status !== 'completed');

    res.json({
      path: path,
      sections: pathSections,
      books,
      isEnrolled,
      overall_progress,
      current_book_index,
      completed_count,
      total_count
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/enroll', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { data, error } = await supabaseAdmin
      .from('user_learning_paths')
      .insert({
        user_id: req.user.id,
        path_id: id,
        status: 'active'
      })
      .select()
      .single();

    if (error) {
      if (error.code === '23505') {
        return res.status(400).json({ error: 'Already enrolled in this path' });
      }
      throw error;
    }

    res.json({ success: true, enrollment: data });
  } catch (err) {
    next(err);
  }
});
router.delete('/:id/unenroll', authenticate, async (req, res, next) => {
  try {
    const { id } = req.params;
    const { error } = await supabaseAdmin
      .from('user_learning_paths')
      .delete()
      .eq('user_id', req.user.id)
      .eq('path_id', id);

    if (error) throw error;

    // Decrement the enrolled count
    const { data: pathData } = await supabaseAdmin
      .from('learning_paths')
      .select('enrolled_count')
      .eq('id', id)
      .single();
      
    if (pathData && pathData.enrolled_count > 0) {
      await supabaseAdmin
        .from('learning_paths')
        .update({ enrolled_count: pathData.enrolled_count - 1 })
        .eq('id', id);
    }

    res.json({ success: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
