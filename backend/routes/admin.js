const express = require('express');
const multer = require('multer');
const { clearMaintenanceCache } = require('../middleware/maintenanceMode');
const { clearAuthCache } = require('../middleware/authenticate');
const { S3Client, PutObjectCommand } = require('@aws-sdk/client-s3');
const pdfParse = require('pdf-parse');
const crypto = require('crypto');
const ai = require('../lib/ai');
const { supabaseAdmin } = require('../lib/supabase');
const { embed, chunkText } = require('../lib/embeddings');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');
const { extractChapters } = require('../lib/ingest');

const router = express.Router();

// Any change to users (create, edit, block, role) → forget cached logins,
// so a blocked user or a new role takes effect immediately.
router.use('/users', (req, res, next) => {
    if (req.method !== 'GET') res.on('finish', clearAuthCache);
    next();
});
const storage = multer.memoryStorage();
const upload = multer({ 
    storage: storage,
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB
});

// Initialize R2 Client
const r2 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
        accessKeyId: process.env.R2_ACCESS_KEY_ID,
        secretAccessKey: process.env.R2_SECRET_ACCESS_KEY
    },
});

router.post('/ingest-book', upload.single('pdf'), async (req, res, next) => {
    try {
        const {
            title,
            author,
            description,
            genres,
            tags,
            level,
            language,
            isbn,
            published_in,
            bucket_name: userInputBucket,
            folder_path: userInputFolder,
            skipR2,
            skipSupabase,
            skipQdrant,
            cover_url
        } = req.body;

        const file = req.file;

        if (!file) {
            return res.status(400).json({ error: 'No PDF file uploaded' });
        }

        const skipR2Flag = skipR2 === 'true';
        const skipSupabaseFlag = skipSupabase === 'true';
        const skipQdrantFlag = skipQdrant === 'true';

        // Determine target bucket and key
        const targetBucket = userInputBucket || process.env.R2_BUCKET_NAME;
        const folderPath = userInputFolder || 'general';
        const r2Key = `${folderPath}/${file.originalname}`;

        if (!skipR2Flag) {
            console.log(`[STEP 1/5] 📤 Uploading to R2 | Bucket: ${targetBucket} | Key: ${r2Key}`);
            
            const uploadCommand = new PutObjectCommand({
                Bucket: targetBucket,
                Key: r2Key,
                Body: file.buffer,
                ContentType: 'application/pdf',
            });

            try {
                await r2.send(uploadCommand);
            } catch (r2Error) {
                console.error('❌ R2 Upload Failed:', r2Error);
                throw new Error(`R2 Upload Failed (Bucket: ${targetBucket}): ${r2Error.message}`);
            }
        } else {
            console.log(`[STEP 1/5] ⏭️ Skipping R2 Upload for Key: ${r2Key}`);
        }

        console.log('[STEP 2/5] 📄 Extracting Text & Chapters...');
        let chapters = [];
        let pageTexts = [];
        let numPages = 0;

        try {
            // New Ingestion Logic (Bookmarks -> AI Fallback)
            const extractionResult = await extractChapters(file.buffer);
            chapters = extractionResult.chapters;
            pageTexts = extractionResult.pageTexts;
            numPages = extractionResult.numPages;
        } catch (extractionError) {
            console.warn('⚠️ New ingestion logic failed, falling back to legacy logic:', extractionError.message);
            // Legacy Logic Fallback
            const pdfData = await pdfParse(file.buffer);
            const fullText = pdfData.text.replace(/\t/g, ' ');
            numPages = pdfData.numpages;

            const tocContext = fullText.slice(0, 10000);
            const aiResponse = await ai.chat(
                `Return ONLY JSON: {"chapters": [{"title": "Exact Title", "pageStart": 1}]}`,
                `Identify chapters and their START PAGE numbers from this Table of Contents:\n${tocContext}`
            );
            
            // Map legacy response to new format
            chapters = aiResponse.chapters.map(ch => ({ title: ch.title, pageStart: ch.pageStart }));
            pageTexts = [fullText]; 
        }

        console.log(`   ✅ Found ${chapters.length} chapters.`);

        console.log('[STEP 4/5] 🗄️ Saving Book to Supabase...');
        let book;
        if (!skipSupabaseFlag) {
            const { data: b, error: bookError } = await supabaseAdmin.from('books').upsert(
                {
                    title,
                    author,
                    description,
                    genres: genres ? JSON.parse(genres) : [],
                    tags: tags ? JSON.parse(tags) : [],
                    difficulty_level: level,
                    language,
                    isbn,
                    published_in: parseInt(published_in),
                    total_pages: numPages,
                    r2_key: r2Key,
                    cover_url: cover_url || ''
                },
                { onConflict: 'title' }
            ).select('id, title').single();

            if (bookError) throw bookError;
            book = b;
        } else {
            console.log('   ⏭️ Skipping Supabase Upsert, fetching existing book...');
            const { data: b, error: fetchError } = await supabaseAdmin.from('books').select('id, title').eq('title', title).single();
            if (fetchError) throw new Error(`Could not find book in Supabase to skip upsert: ${fetchError.message}`);
            book = b;
        }

        let dbChapters = [];
        if (!skipSupabaseFlag) {
            console.log('   🗄️ Saving Chapters to Supabase...');
            for (let idx = 0; idx < chapters.length; idx++) {
                const ch = chapters[idx];
                const nextCh = chapters[idx + 1];
                const pageEnd = nextCh ? nextCh.pageStart - 1 : numPages;

                const { data: dbChap, error: chapError } = await supabaseAdmin.from('chapters').upsert({
                    book_id: book.id,
                    title: ch.title,
                    page_start: ch.pageStart,
                    page_end: pageEnd,
                    chapter_number: idx + 1
                }, { onConflict: 'book_id, chapter_number' }).select('id').single();

                if (chapError) throw chapError;
                dbChapters.push({ ...ch, dbId: dbChap.id });
            }
        } else if (!skipQdrantFlag) {
            console.log('   ⏭️ Fetching existing Chapters from Supabase...');
            for (let idx = 0; idx < chapters.length; idx++) {
                const ch = chapters[idx];
                const { data: dc, error: fetchChapError } = await supabaseAdmin.from('chapters')
                    .select('id').eq('book_id', book.id).eq('chapter_number', idx + 1).single();
                if (fetchChapError) {
                    console.warn(`Warning: Chapter ${ch.title} not found. Fallback ID used.`);
                    dbChapters.push({ ...ch, dbId: crypto.randomUUID() });
                } else {
                    dbChapters.push({ ...ch, dbId: dc.id });
                }
            }
        }

        if (!skipQdrantFlag) {
            console.log('[STEP 5/5] 🧠 Chunking & Indexing into Qdrant...');
            await getQdrantClient();
            let bookVectorAvg = new Array(384).fill(0);
            let totalBookChunks = 0;

            for (let idx = 0; idx < chapters.length; idx++) {
                const ch = dbChapters.length > 0 ? dbChapters[idx] : chapters[idx];
                const nextCh = chapters[idx + 1];

                let chapterText = "";
                if (pageTexts.length > 1) {
                    const startIndex = ch.pageStart - 1;
                    const endIndex = nextCh ? nextCh.pageStart - 1 : pageTexts.length;
                    chapterText = pageTexts.slice(startIndex, endIndex).join('\n').trim();
                } else {
                    chapterText = pageTexts[0] || "";
                }

                if (chapterText.length < 100 && chapters.length === 1) {
                    chapterText = pageTexts.join('\n');
                }

                const textChunks = chunkText(chapterText);
                console.log(`   👉 Processing: ${ch.title} (${textChunks.length} chunks)`);

                let points = [];
                for (let i = 0; i < textChunks.length; i++) {
                    const vector = await embed(textChunks[i]);
                    
                    for (let v = 0; v < 384; v++) bookVectorAvg[v] += vector[v];
                    totalBookChunks++;

                    points.push({
                        id: crypto.randomUUID(),
                        vector: vector,
                        payload: {
                            text: textChunks[i],
                            book_id: book.id,
                            book_title: book.title,
                            chapter_id: ch.dbId || crypto.randomUUID(),
                            chapter_title: ch.title,
                            page_start: ch.pageStart
                        }
                    });

                    if (points.length >= 50) {
                        await client.upsert(COLLECTIONS.BOOK_CHUNKS, {
                            wait: true,
                            points: points
                        });
                        points = [];
                        console.log(`      ✓ Embedded and upserted ${i + 1}/${textChunks.length} chunks...`);
                    }
                }
                if (points.length > 0) {
                    await client.upsert(COLLECTIONS.BOOK_CHUNKS, {
                        wait: true,
                        points: points
                    });
                    console.log(`      ✓ Embedded and upserted ${textChunks.length}/${textChunks.length} chunks...`);
                }
            }

            if (totalBookChunks > 0) {
                for (let v = 0; v < 384; v++) bookVectorAvg[v] /= totalBookChunks;
                await client.upsert(COLLECTIONS.BOOK_VECTORS, {
                    wait: true,
                    points: [{
                        id: book.id,
                        vector: bookVectorAvg,
                        payload: { book_id: book.id, title: book.title, author: book.author }
                    }]
                });
                console.log(`   ✓ Saved average book vector.`);
            }
        } else {
            console.log('[STEP 5/5] ⏭️ Skipping Qdrant Indexing...');
        }

        console.log(`\n🚀 SUCCESS: Book "${title}" ingested successfully!`);

        res.json({
            success: true,
            message: `Book "${title}" ingested successfully`,
            bookId: book.id,
            chaptersFound: chapters.length
        });

    } catch (err) {
        console.error('Ingestion Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/users
router.get('/users', async (req, res) => {
    try {
        const { data: publicUsers, error } = await supabaseAdmin
            .from('users')
            .select('id, email, full_name, level, xp_points, created_at, blocked')
            .order('email');
        if (error) throw error;

        const providerMap = {};
        try {
            const { data: identities } = await supabaseAdmin.rpc('get_user_providers');
            (identities || []).forEach(id => {
                providerMap[id.user_id] = id.provider;
            });
        } catch (authErr) {
            console.warn('Could not fetch auth identities:', authErr.message);
        }

        const enriched = (publicUsers || []).map(u => ({
            id: u.id,
            email: u.email,
            full_name: u.full_name,
            level: u.level,
            xp_points: u.xp_points,
            created_at: u.created_at,
            provider: providerMap[u.id] || 'email',
            blocked: u.blocked || false
        }));

        res.json({ users: enriched });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/admin/users/:id
router.delete('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        
        // Delete from auth.users first
        const { error: authError } = await supabaseAdmin.auth.admin.deleteUser(id);
        if (authError) throw authError;

        // Also delete from public.users just in case cascade is missing
        await supabaseAdmin
            .from('users')
            .delete()
            .eq('id', id);
        
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/admin/users
router.post('/users', async (req, res) => {
    try {
        const { email, username, full_name, avatar_url, bio, phone } = req.body;
        
        // Use Supabase Auth Admin to create the user in auth.users
        const { data: authData, error: authError } = await supabaseAdmin.auth.admin.createUser({
            email: email,
            phone: phone || undefined,
            user_metadata: {
                username,
                full_name,
                avatar_url,
                bio
            },
            email_confirm: true
        });

        if (authError) throw authError;

        // The trigger should create the row in public.users automatically.
        // We will then update the row with username, bio, phone if we're storing them there.
        // Or we can just wait and return the created auth user.
        
        // Wait a tiny bit for the trigger to fire
        await new Promise(r => setTimeout(r, 500));
        
        const { data: publicUser, error: pubError } = await supabaseAdmin
            .from('users')
            .update({ 
               full_name: full_name,
               avatar_url: avatar_url,
               username: username,
               bio: bio,
               phone: phone
            })
            .eq('id', authData.user.id)
            .select()
            .single();
            
        if (pubError) {
            console.error("Public user update error:", pubError);
            // It might fail if schema isn't updated yet, but we return auth user anyway
            return res.json({ success: true, user: { id: authData.user.id, email, full_name, level: 1, xp_points: 0, created_at: authData.user.created_at } });
        }

        res.json({ success: true, user: publicUser });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/admin/users/:id
router.put('/users/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { full_name, level, xp_points } = req.body;
        
        const updates = {};
        if (full_name !== undefined) updates.full_name = full_name;
        if (level !== undefined) updates.level = level;
        if (xp_points !== undefined) updates.xp_points = xp_points;

        const { data, error } = await supabaseAdmin
            .from('users')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, user: data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/admin/users/:id/block
router.put('/users/:id/block', async (req, res) => {
    try {
        const { id } = req.params;
        const { blocked } = req.body;

        const { data, error } = await supabaseAdmin
            .from('users')
            .update({ blocked: !!blocked })
            .eq('id', id)
            .select('id, email, full_name, blocked')
            .single();

        if (error) throw error;
        res.json({ success: true, user: data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/books
router.get('/books', async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('books')
            .select('*')
            .order('title');
        if (error) throw error;
        res.json({ books: data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/admin/books/:id
router.put('/books/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;
        const { data, error } = await supabaseAdmin
            .from('books')
            .update(updates)
            .eq('id', id)
            .select()
            .single();

        if (error) throw error;
        res.json({ success: true, book: data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/admin/books/:id
router.delete('/books/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabaseAdmin
            .from('books')
            .delete()
            .eq('id', id);

        if (error) throw error;
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/admin/learning-path
router.post('/learning-path', async (req, res) => {
    try {
        const { title, description, difficulty_level, target_interests, tags, cover_url, sections } = req.body;

        if (!title) {
            return res.status(400).json({ error: 'Title is required' });
        }

        // Insert learning path
        const { data: path, error: pathError } = await supabaseAdmin.from('learning_paths').insert({
            title,
            description,
            difficulty_level: difficulty_level || 'beginner',
            target_interests: Array.isArray(target_interests) ? target_interests : [],
            tags: Array.isArray(tags) ? tags : [],
            cover_url: cover_url || '',
            sections: Array.isArray(sections) ? sections.length : 0,
            enrolled_count: 0
        }).select('id').single();

        if (pathError) throw pathError;

        // Flatten and insert unique books into learning_path_books
        const seenBooks = new Set();
        const booksData = [];
        let position = 1;

        const sectionsData = [];
        let sectionPosition = 1;
        const sectionMapping = {};

        if (sections && Array.isArray(sections)) {
            sections.forEach(section => {
                const currentSecPos = sectionPosition++;
                sectionsData.push({
                    path_id: path.id,
                    title: section.title || `Section ${currentSecPos}`,
                    description: section.description || null,
                    position: currentSecPos
                });
                sectionMapping[section.title] = currentSecPos;

                if (section.books && Array.isArray(section.books)) {
                    section.books.forEach(b => {
                        if (b.book_id && !seenBooks.has(b.book_id)) {
                            seenBooks.add(b.book_id);
                            booksData.push({
                                path_id: path.id,
                                book_id: b.book_id,
                                position: position++,
                                section: currentSecPos
                            });
                        }
                    });
                }
            });
        }

        if (sectionsData.length > 0) {
            const { error: sectionsError } = await supabaseAdmin.from('learning_path_sections').insert(sectionsData);
            if (sectionsError) throw sectionsError;
        }

        if (booksData.length > 0) {
            const { error: booksError } = await supabaseAdmin.from('learning_path_books').insert(booksData);
            if (booksError) throw booksError;
        }

        res.json({
            success: true,
            message: `Learning path "${title}" created successfully`,
            pathId: path.id
        });
    } catch (err) {
        console.error('Learning Path Creation Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/admin/learning-path/:id
router.put('/learning-path/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { title, description, difficulty_level, tags, target_interests, cover_url, sections } = req.body;

        // 1. Update path metadata
        const { error: pathError } = await supabaseAdmin.from('learning_paths').update({
            title,
            description,
            difficulty_level: difficulty_level.toLowerCase(),
            tags: Array.isArray(tags) ? tags : [tags],
            target_interests: Array.isArray(target_interests) ? target_interests : [target_interests],
            cover_url: cover_url || null,
            sections: Array.isArray(sections) ? sections.length : 0
        }).eq('id', id);

        if (pathError) throw pathError;

        // 2. Wipe existing sections and books for this path
        await supabaseAdmin.from('learning_path_sections').delete().eq('path_id', id);
        await supabaseAdmin.from('learning_path_books').delete().eq('path_id', id);

        // 3. Re-insert sections and books
        const seenBooks = new Set();
        const booksData = [];
        let position = 1;

        const sectionsData = [];
        let sectionPosition = 1;

        if (sections && Array.isArray(sections)) {
            sections.forEach(section => {
                const currentSecPos = sectionPosition++;
                sectionsData.push({
                    path_id: id,
                    title: section.title || `Section ${currentSecPos}`,
                    description: section.description || null,
                    position: currentSecPos
                });

                if (section.books && Array.isArray(section.books)) {
                    section.books.forEach(b => {
                        if (b.book_id && !seenBooks.has(b.book_id)) {
                            seenBooks.add(b.book_id);
                            booksData.push({
                                path_id: id,
                                book_id: b.book_id,
                                position: position++,
                                section: currentSecPos
                            });
                        }
                    });
                }
            });
        }

        if (sectionsData.length > 0) {
            const { error: sectionsError } = await supabaseAdmin.from('learning_path_sections').insert(sectionsData);
            if (sectionsError) throw sectionsError;
        }

        if (booksData.length > 0) {
            const { error: booksError } = await supabaseAdmin.from('learning_path_books').insert(booksData);
            if (booksError) throw booksError;
        }

        res.json({ success: true, pathId: id });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/learning-paths
router.get('/learning-paths', async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('learning_paths')
            .select('*')
            .order('created_at', { ascending: false });
        if (error) throw error;
        res.json({ learningPaths: data });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// DELETE /api/admin/learning-paths/:id
router.delete('/learning-paths/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { error } = await supabaseAdmin
            .from('learning_paths')
            .delete()
            .eq('id', id);

        if (error) throw error;
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/learning-path/:id
router.get('/learning-path/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { data: path, error: pathError } = await supabaseAdmin
            .from('learning_paths')
            .select('*')
            .eq('id', id)
            .single();
            
        if (pathError) throw pathError;

        // Fetch associated books
        const { data: pathBooks, error: booksError } = await supabaseAdmin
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

        const { data: pathSections, error: sectionsError } = await supabaseAdmin
            .from('learning_path_sections')
            .select('*')
            .eq('path_id', id)
            .order('position', { ascending: true });
            
        if (sectionsError) throw sectionsError;

        res.json({ 
            path: path,
            sections: pathSections,
            books: pathBooks 
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/stats
router.get('/stats', async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

        const now = new Date();
        const startOfThisMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
        const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1).toISOString();
        const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59).toISOString();

        const [usersReq, booksReq, pathsReq, todayReq, yesterdayReq, thisMonthUsersReq, lastMonthUsersReq] = await Promise.all([
            supabaseAdmin.from('users').select('*', { count: 'exact', head: true }),
            supabaseAdmin.from('books').select('*', { count: 'exact', head: true }),
            supabaseAdmin.from('learning_paths').select('*', { count: 'exact', head: true }),
            supabaseAdmin.from('user_daily_activity')
                .select('*', { count: 'exact', head: true })
                .eq('activity_date', today),
            supabaseAdmin.from('user_daily_activity')
                .select('*', { count: 'exact', head: true })
                .eq('activity_date', yesterday),
            supabaseAdmin.from('users')
                .select('*', { count: 'exact', head: true })
                .gte('created_at', startOfThisMonth),
            supabaseAdmin.from('users')
                .select('*', { count: 'exact', head: true })
                .gte('created_at', startOfLastMonth)
                .lt('created_at', startOfThisMonth)
        ]);

        const todayCount = todayReq.count || 0;
        const yesterdayCount = yesterdayReq.count || 0;
        let dailyVisitsChange = '+0%';
        if (yesterdayCount > 0) {
            const pct = Math.round(((todayCount - yesterdayCount) / yesterdayCount) * 100);
            dailyVisitsChange = pct >= 0 ? `+${pct}%` : `${pct}%`;
        }

        const thisMonthUsers = thisMonthUsersReq.count || 0;
        const lastMonthUsers = lastMonthUsersReq.count || 0;
        let usersChange = '+0%';
        if (lastMonthUsers > 0) {
            const pct = Math.round(((thisMonthUsers - lastMonthUsers) / lastMonthUsers) * 100);
            usersChange = pct >= 0 ? `+${pct}%` : `${pct}%`;
        }

        res.json({
            users: usersReq.count || 0,
            usersChange,
            books: booksReq.count || 0,
            learningPaths: pathsReq.count || 0,
            dailyVisits: todayCount,
            dailyVisitsChange
        });
    } catch (err) {
        console.error('Stats Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/health
router.get('/health', async (req, res) => {
    try {
        const results = await Promise.allSettled([
            checkDatabase(),
            checkR2(),
            checkGroq(),
            checkOpenRouter(),
            checkQdrant()
        ]);

        const [dbResult, r2Result, groqResult, openrouterResult, qdrantResult] = results;

        const db = dbResult.status === 'fulfilled' ? dbResult.value : { status: 'Offline', latency: '—' };
        const r2 = r2Result.status === 'fulfilled' ? r2Result.value : { status: 'Offline', latency: '—' };
        const groq = groqResult.status === 'fulfilled' ? groqResult.value : { status: 'Offline', latency: '—' };
        const openrouter = openrouterResult.status === 'fulfilled' ? openrouterResult.value : { status: 'Offline', latency: '—' };
        const qdrant = qdrantResult.status === 'fulfilled' ? qdrantResult.value : { status: 'Offline', latency: '—' };

        res.json({
            database: db.status,
            databaseLatency: db.latency,
            groq: groq.status,
            groqLatency: groq.latency,
            openrouter: openrouter.status,
            openrouterLatency: openrouter.latency,
            storage: r2.status,
            storageLatency: r2.latency,
            qdrant: qdrant.status,
            qdrantLatency: qdrant.latency,
            uptime: process.uptime()
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

async function checkDatabase() {
    const start = Date.now();
    const { error } = await supabaseAdmin.from('users').select('id').limit(1);
    if (error) return { status: 'Offline', latency: `${Date.now() - start}ms` };
    return { status: 'Healthy', latency: `${Date.now() - start}ms` };
}

async function checkR2() {
    const { HeadBucketCommand } = require('@aws-sdk/client-s3');
    const start = Date.now();
    await r2.send(new HeadBucketCommand({ Bucket: process.env.R2_BUCKET_NAME }));
    return { status: 'Healthy', latency: `${Date.now() - start}ms` };
}

async function checkGroq() {
    const start = Date.now();
    const resp = await fetch('https://api.groq.com/openai/v1/models', {
        headers: { Authorization: `Bearer ${process.env.GROQ_API_KEY}` }
    });
    if (!resp.ok) return { status: 'Offline', latency: `${Date.now() - start}ms` };
    return { status: 'Healthy', latency: `${Date.now() - start}ms` };
}

async function checkOpenRouter() {
    const start = Date.now();
    const resp = await fetch('https://openrouter.ai/api/v1/models', {
        headers: { Authorization: `Bearer ${process.env.OPEN_ROUTER_API_KEY}` }
    });
    if (!resp.ok) return { status: 'Offline', latency: `${Date.now() - start}ms` };
    return { status: 'Healthy', latency: `${Date.now() - start}ms` };
}

async function checkQdrant() {
    const start = Date.now();
    const resp = await fetch(`${process.env.QDRANT_URL}/collections`, {
        headers: process.env.QDRANT_API_KEY
            ? { 'api-key': process.env.QDRANT_API_KEY }
            : {}
    });
    if (!resp.ok) return { status: 'Offline', latency: `${Date.now() - start}ms` };
    return { status: 'Healthy', latency: `${Date.now() - start}ms` };
}

// GET /api/admin/logs
router.get('/logs', async (req, res) => {
    try {
        const [users, books, quizzes] = await Promise.all([
            supabaseAdmin.from('users').select('id, email, created_at').order('created_at', { ascending: false }).limit(50),
            supabaseAdmin.from('books').select('id, title, created_at').order('created_at', { ascending: false }).limit(50),
            supabaseAdmin.from('quiz_attempts').select('id, user_id, score, created_at').order('created_at', { ascending: false }).limit(50)
        ]);

        const logs = [];

        (users.data || []).forEach(u => {
            logs.push({ event: 'New user registered', service: 'Auth', time: u.created_at, type: 'success' });
        });

        (books.data || []).forEach(b => {
            logs.push({ event: `Book added: ${b.title}`, service: 'Database', time: b.created_at, type: 'success' });
        });

        (quizzes.data || []).forEach(q => {
            logs.push({ event: `Quiz completed (score: ${q.score}%)`, service: 'AI Engine', time: q.created_at, type: 'success' });
        });

        logs.sort((a, b) => new Date(b.time) - new Date(a.time));

        res.json(logs.slice(0, 100).map((l, i) => ({
            id: i + 1,
            event: l.event,
            service: l.service,
            time: formatRelativeTime(l.time),
            type: l.type
        })));
    } catch (err) {
        console.error('Logs Error:', err);
        res.status(500).json({ error: err.message });
    }
});

// GET /api/admin/settings
router.get('/settings', async (req, res) => {
    try {
        const { data, error } = await supabaseAdmin
            .from('settings')
            .select('key, value');
        if (error) throw error;
        const settings = {};
        (data || []).forEach(s => { settings[s.key] = s.value; });
        res.json(settings);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// PUT /api/admin/settings
router.put('/settings', async (req, res) => {
    try {
        const updates = req.body;
        for (const [key, value] of Object.entries(updates)) {
            const { error } = await supabaseAdmin
                .from('settings')
                .upsert({ key, value, updated_at: new Date().toISOString() },
                    { onConflict: 'key' });
            if (error) throw error;
        }
        clearMaintenanceCache(); // apply maintenance on/off immediately
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

function formatRelativeTime(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
}

module.exports = router;
