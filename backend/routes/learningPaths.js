const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');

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

router.get('/:id', async (req, res, next) => {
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

    let isEnrolled = false;
    const authHeader = req.headers.authorization;
    if (authHeader) {
      const token = authHeader.split(' ')[1];
      const { data: { user } } = await supabase.auth.getUser(token);
      if (user) {
        const { data: enrollment } = await supabaseAdmin
          .from('user_learning_paths')
          .select('id')
          .eq('user_id', user.id)
          .eq('path_id', id)
          .single();
        if (enrollment) isEnrolled = true;
      }
    }

    res.json({
      path: path,
      sections: pathSections,
      books: pathBooks,
      isEnrolled
    });
  } catch (err) {
    next(err);
  }
});

router.post('/:id/enroll', async (req, res, next) => {
  try {
    const { id } = req.params;
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

    const token = authHeader.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

    const { data, error } = await supabaseAdmin
      .from('user_learning_paths')
      .insert({
        user_id: user.id,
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
router.delete('/:id/unenroll', async (req, res, next) => {
  try {
    const { id } = req.params;
    const authHeader = req.headers.authorization;
    if (!authHeader) return res.status(401).json({ error: 'Unauthorized' });

    const token = authHeader.split(' ')[1];
    const { data: { user }, error: authError } = await supabase.auth.getUser(token);
    if (authError || !user) return res.status(401).json({ error: 'Unauthorized' });

    const { error } = await supabaseAdmin
      .from('user_learning_paths')
      .delete()
      .eq('user_id', user.id)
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
