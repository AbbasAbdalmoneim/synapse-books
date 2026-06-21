const express = require('express');
const { supabase, supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');
const ai = require('../lib/ai');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from('learning_paths')
      .select('*')
      .eq('is_ai_generated', false)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    res.json({ learningPaths: data });
  } catch (err) {
    next(err);
  }
});

router.get('/my', authenticate, async (req, res, next) => {
  try {
    const { data: paths, error } = await supabaseAdmin
      .from('learning_paths')
      .select(`
        *,
        user_learning_paths!inner (
          status, enrolled_at, completed_at
        )
      `)
      .eq('user_id', req.user.id)
      .eq('is_ai_generated', true)
      .order('created_at', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    const pathsWithProgress = await Promise.all(paths.map(async (path) => {
      const { data: pathBooks } = await supabaseAdmin
        .from('learning_path_books')
        .select('book_id')
        .eq('path_id', path.id);

      const bookIds = pathBooks?.map(pb => pb.book_id) || [];
      const total_count = bookIds.length;

      let completed_count = 0;
      if (bookIds.length > 0) {
        const { data: progressData } = await supabaseAdmin
          .from('user_book_progress')
          .select('book_id, status')
          .eq('user_id', req.user.id)
          .in('book_id', bookIds);

        if (progressData) {
          completed_count = progressData.filter(p => p.status === 'completed').length;
        }
      }

      return {
        ...path,
        total_count,
        completed_count,
        overall_progress: total_count > 0 ? Math.round((completed_count / total_count) * 100) : 0
      };
    }));

    res.json({ learningPaths: pathsWithProgress });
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

    if (path.is_ai_generated && path.user_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Not authorized to view this path' });
    }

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

router.post('/generate', authenticate, async (req, res, next) => {
  try {
    const { topic, difficulty, goal } = req.body;

    if (!topic || !difficulty) {
      return res.status(400).json({ error: 'topic and difficulty are required' });
    }

    const validDifficulties = ['beginner', 'intermediate', 'advanced'];
    if (!validDifficulties.includes(difficulty)) {
      return res.status(400).json({ error: 'difficulty must be beginner, intermediate, or advanced' });
    }

    const { data: books, error: booksError } = await supabaseAdmin
      .from('books')
      .select('id, title, author, description, genres, difficulty_level, tags');

    if (booksError) throw booksError;

    if (!books || books.length === 0) {
      return res.status(400).json({ error: 'No books available in the catalog to build a path' });
    }

    const catalog = books.map(b =>
      `Title: "${b.title}" | Author: ${b.author} | Difficulty: ${b.difficulty_level} | Genres: [${(b.genres || []).join(', ')}] | Tags: [${(b.tags || []).join(', ')}] | Description: ${(b.description || '').substring(0, 120)}`
    ).join('\n');

    const systemPrompt = `You are a curriculum design expert. Given a book catalog and a user's request, create a structured learning path.

Rules:
- Only recommend books from the provided catalog. Do NOT invent or suggest books not in the catalog.
- The title field must exactly match a book title from the catalog (case-insensitive).
- Output valid JSON only, with this exact structure:
{
  "title": "string - a catchy name for this learning path",
  "description": "string - 2-3 sentence description of what the learner will achieve",
  "tags": ["string - 3-5 relevant tags"],
  "sections": [
    {
      "title": "string - section name",
      "description": "string - what this section covers",
      "position": 1,
      "books": [
        { "title": "exact book title from catalog", "position": 1 }
      ]
    }
  ]
}
- Create between 2 and 6 sections, choosing the number that best fits the topic depth.
- Each section should have 1-4 books.
- Order sections and books within sections in a logical learning progression (foundations first, advanced later).
- Return ONLY the JSON, no other text or markdown.`;

    const userPrompt = `User Request:
Topic: ${topic}
Difficulty: ${difficulty}
Goal: ${goal || 'Not specified'}

Available Books Catalog:
${catalog}`;

    const { content } = await ai.chat(systemPrompt, userPrompt, [], { temperature: 0.3 });

    let parsed;
    try {
      parsed = typeof content === 'string' ? JSON.parse(content) : content;
    } catch {
      return res.status(500).json({ error: 'AI response was not valid JSON. Please try again.' });
    }

    if (!parsed.title || !parsed.sections || !Array.isArray(parsed.sections)) {
      return res.status(500).json({ error: 'AI response missing required fields. Please try again.' });
    }

    const sectionsCount = parsed.sections.length;

    const { data: newPath, error: pathInsertError } = await supabaseAdmin
      .from('learning_paths')
      .insert({
        user_id: req.user.id,
        title: parsed.title,
        description: parsed.description || `A learning path about ${topic}`,
        difficulty_level: difficulty,
        tags: parsed.tags || [topic],
        sections: sectionsCount,
        is_ai_generated: true
      })
      .select()
      .single();

    if (pathInsertError) throw pathInsertError;

    const titleLookup = {};
    for (const book of books) {
      titleLookup[book.title.toLowerCase()] = book;
    }

    let position = 0;
    const allPathBooks = [];
    let hasBooks = false;

    for (const section of parsed.sections) {
      if (!section.books || !Array.isArray(section.books)) continue;
      for (const bookEntry of section.books) {
        const matched = titleLookup[bookEntry.title?.toLowerCase()];
        if (matched) {
          position++;
          allPathBooks.push({
            path_id: newPath.id,
            book_id: matched.id,
            position,
            section: section.position
          });
          hasBooks = true;
        }
      }
    }

    if (!hasBooks) {
      await supabaseAdmin.from('learning_paths').delete().eq('id', newPath.id);
      return res.status(500).json({ error: 'No books from the catalog matched the AI recommendations. Try a different topic.' });
    }

    const sectionInserts = parsed.sections.map((s, i) => ({
      path_id: newPath.id,
      title: s.title || `Section ${i + 1}`,
      description: s.description || '',
      position: s.position || i + 1
    }));

    const { error: sectionsInsertError } = await supabaseAdmin
      .from('learning_path_sections')
      .insert(sectionInserts);

    if (sectionsInsertError) throw sectionsInsertError;

    const { error: booksInsertError } = await supabaseAdmin
      .from('learning_path_books')
      .insert(allPathBooks);

    if (booksInsertError) throw booksInsertError;

    const { error: enrollError } = await supabaseAdmin
      .from('user_learning_paths')
      .insert({
        user_id: req.user.id,
        path_id: newPath.id,
        status: 'active'
      });

    if (enrollError && enrollError.code !== '23505') throw enrollError;

    const { data: createdSections } = await supabaseAdmin
      .from('learning_path_sections')
      .select('*')
      .eq('path_id', newPath.id)
      .order('position', { ascending: true });

    const { data: createdBooks } = await supabaseAdmin
      .from('learning_path_books')
      .select(`
        position,
        section,
        books (
          id, title, author, cover_url, description
        )
      `)
      .eq('path_id', newPath.id)
      .order('position', { ascending: true });

    const booksWithProgress = (createdBooks || []).map(pb => ({
      books: pb.books,
      section: pb.section,
      progress: null
    }));

    res.status(201).json({
      path: newPath,
      sections: createdSections || [],
      books: booksWithProgress,
      isEnrolled: true,
      overall_progress: 0,
      current_book_index: 0,
      completed_count: 0,
      total_count: booksWithProgress.length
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

    const { data: path, error: pathFetchError } = await supabaseAdmin
      .from('learning_paths')
      .select('is_ai_generated, user_id')
      .eq('id', id)
      .single();

    if (pathFetchError) throw pathFetchError;

    if (path.is_ai_generated && (path.user_id === req.user.id || req.user.role === 'admin')) {
      await supabaseAdmin.from('learning_path_books').delete().eq('path_id', id);
      await supabaseAdmin.from('learning_path_sections').delete().eq('path_id', id);
      await supabaseAdmin.from('user_learning_paths').delete().eq('path_id', id);
      await supabaseAdmin.from('learning_paths').delete().eq('id', id);

      return res.json({ success: true, deleted: true });
    }

    const { error } = await supabaseAdmin
      .from('user_learning_paths')
      .delete()
      .eq('user_id', req.user.id)
      .eq('path_id', id);

    if (error) throw error;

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
