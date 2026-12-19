require('dotenv').config();
const express = require('express');
const cors = require('cors');
const fileupload = require('express-fileupload');
const compression = require('compression');
const { warmUp } = require('./lib/embeddings');
const { getQdrantClient } = require('./lib/qdrant');

// استيراد المسارات (تأكد أن الملفات موجودة في مجلد routes)
const chatRoutes   = require('./routes/chat');
const searchRoutes = require('./routes/search');
const progressRoutes = require('./routes/progress');
const gamificationRoutes = require('./routes/gamification');
const notesRoutes = require('./routes/notes');
const adminRoutes = require('./routes/admin');
const booksRoutes = require('./routes/books');
const learningPathsRoutes = require('./routes/learningPaths');
const authRoutes = require('./routes/auth');
const codeRoutes = require('./routes/code');
const quizzesRoutes = require('./routes/quizzes');
const communityRoutes = require('./routes/community');
const visitRoutes = require('./routes/visit');
const settingsRoutes = require('./routes/settings');
const analyticsRoutes = require('./routes/analytics');
const uploadRoutes = require('./routes/upload');
const notificationsRoutes = require('./routes/notifications');
const ttsRoutes = require('./routes/tts');
const contactRoutes = require('./routes/contact');
const { supabaseAdmin } = require('./lib/supabase');
const { authenticate } = require('./middleware/authenticate');
const { requireAdmin } = require('./middleware/requireAdmin');
const { maintenanceMode } = require('./middleware/maintenanceMode');

const app = express();

// Render/Vercel put a proxy in front of the app. Trusting it makes req.protocol
// "https" (so uploaded image URLs aren't blocked as mixed content) and req.ip the real client IP.
app.set('trust proxy', 1);

// ── Middleware ────────────────────────────────────────────────
// FRONTEND_URL may hold several comma-separated addresses
// (e.g. "https://synapse.lat,https://synapse-books.vercel.app").
const allowedOrigins = [
    ...(process.env.FRONTEND_URL || '').split(',').map((u) => u.trim().replace(/\/$/, '')),
    'http://localhost:3000',
    'http://localhost:5173'
].filter(Boolean);

app.use(compression()); // gzip JSON responses

app.use(cors({
    origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin) || allowedOrigins.includes('*')) {
            return callback(null, true);
        }
        if (origin.startsWith('http://localhost:')) {
            return callback(null, true);
        }
        // Refuse quietly: no CORS headers, instead of throwing a 500 error
        return callback(null, false);
    },
    // Let the PDF viewer read these on cross-origin range requests
    exposedHeaders: ['Accept-Ranges', 'Content-Range', 'Content-Length', 'ETag'],
}));
app.use(express.json({ limit: '50mb' })); // مهم جداً لاستقبال الـ Body من الـ Chatbot
app.use(express.urlencoded({ limit: '50mb', extended: true }));
// Reject uploads bigger than 10 MB before they fill the server's memory
app.use(fileupload({ limits: { fileSize: 10 * 1024 * 1024 }, abortOnLimit: true }));
app.use('/uploads', express.static('uploads'));

// ── Request counter for traffic metric ─────────────────────
let requestCount = 0;
let windowStart = Date.now();
app.use((req, res, next) => {
  requestCount++;
  next();
});
// Admin-only (this used to be reachable by anyone, because it was registered
// before the authenticate/requireAdmin middleware on /api/admin)
app.get('/api/admin/traffic', authenticate, requireAdmin, (req, res) => {
  const elapsed = (Date.now() - windowStart) / 1000;
  const rps = elapsed > 0 ? requestCount / elapsed : 0;
  res.json({ requestsPerMin: Math.round(rps * 60) });
});

// ── Welcome Route (للتأكد من عمل السيرفر) ──────────────────────
app.get('/', (req, res) => {
    res.send(`
        <div style="font-family: sans-serif; text-align: center; padding-top: 100px; background: #f9fafb; height: 100vh;">
            <h1 style="color: #2563eb; font-size: 3rem; margin-bottom: 10px;">🚀 Synapse Server</h1>
            <p style="color: #4b5563; font-size: 1.2rem;">نظام البحث الذكي والبوت التعليمي يعمل الآن بنجاح</p>
            <div style="margin-top: 30px; display: inline-block; text-align: left; background: white; padding: 20px; border-radius: 12px; shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);">
                <p>✅ <b>البحث:</b> <a href="/api/search?q=vector" style="color: #2563eb;">/api/search?q=vector</a></p>
                <p>🤖 <b>البوت:</b> <span style="color: #059669;">/api/chat</span> (استخدم Postman - POST)</p>
            </div>
        </div>
    `);
});

// ── Maintenance Mode ─────────────────────────────────────────
app.use(maintenanceMode);

// ── Routes ────────────────────────────────────────────────────
app.use('/api/auth',   authRoutes);
app.use('/api/chat',   chatRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/gamification', gamificationRoutes);
app.use('/api/admin', authenticate, requireAdmin, adminRoutes);
app.use('/api/learningPaths', learningPathsRoutes);
app.use('/api/books', booksRoutes);
app.use('/api/notes', notesRoutes);
app.use('/api/progress', progressRoutes);
app.use('/api/code', codeRoutes);
app.use('/api/quizzes', quizzesRoutes);
app.use('/api/community/posts', communityRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/visit', visitRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin/analytics', authenticate, requireAdmin, analyticsRoutes);
app.use('/api', uploadRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/tts', ttsRoutes);

// ── Notification Cron: Daily reading reminders ───────────────
const cron = require('node-cron');
const { createNotification, getUsersWithCategoryEnabled } = require('./lib/notifications');

cron.schedule('0 14 * * *', async () => {
  try {
    const today = new Date().toISOString().split('T')[0];
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const tomorrowStr = tomorrow.toISOString().split('T')[0];

    const { data: inactiveStreaks } = await supabaseAdmin
      .from('streaks')
      .select('user_id')
      .lt('last_activity_date', today);

    if (!inactiveStreaks || inactiveStreaks.length === 0) return;

    const rawIds = [...new Set(inactiveStreaks.map(u => u.user_id))];

    if (rawIds.length === 0) return;

    // Only send to users who have push notifications enabled
    const userIds = await getUsersWithCategoryEnabled(rawIds, 'push');

    if (userIds.length === 0) return;

    const { data: existingNotifs } = await supabaseAdmin
      .from('notifications')
      .select('user_id')
      .eq('type', 'reading_reminder')
      .gte('created_at', today)
      .lt('created_at', tomorrowStr);

    const alreadyNotified = new Set((existingNotifs || []).map(n => n.user_id));

    for (const userId of userIds) {
      if (alreadyNotified.has(userId)) continue;

      await createNotification({
        userId,
        category: 'push',
        skipPrefCheck: true,
        type: 'reading_reminder',
        title: '📚 Time to Read!',
        body: 'You haven\'t read today. Keep your streak alive and earn XP!',
      });
    }

    console.log(`Reading reminders: ${userIds.length} eligible, ${[...alreadyNotified].filter(id => userIds.includes(id)).length} already notified`);
  } catch (err) {
    console.error('Reading reminder cron error:', err);
  }
});

// ── Notification Cron: Weekly progress reports ───────────────
cron.schedule('0 9 * * 1', async () => {
  try {
    const lastWeek = new Date();
    lastWeek.setDate(lastWeek.getDate() - 7);
    const lastWeekStr = lastWeek.toISOString();

    const { data: xpLogs } = await supabaseAdmin
      .from('xp_transactions')
      .select('user_id, total')
      .eq('source', 'reading')
      .gte('created_at', lastWeekStr);

    if (!xpLogs || xpLogs.length === 0) return;

    const xpByUser = {};
    for (const log of xpLogs) {
      xpByUser[log.user_id] = (xpByUser[log.user_id] || 0) + log.total;
    }

    const rawIds = Object.keys(xpByUser);
    const userIds = await getUsersWithCategoryEnabled(rawIds, 'progress');

    if (userIds.length === 0) return;

    for (const userId of userIds) {
      await createNotification({
        userId,
        category: 'progress',
        skipPrefCheck: true,
        type: 'weekly_report',
        title: '📊 Weekly Progress Report',
        body: `Great job! You earned ${xpByUser[userId]} reading XP this past week. Keep the momentum going!`,
      });
    }

    console.log(`Weekly progress reports sent: ${userIds.length}`);
  } catch (err) {
    console.error('Weekly progress cron error:', err);
  }
});

// ── Health Check ──────────────────────────────────────────────
app.get('/api/health', (req, res) => {
    res.json({ 
        status: 'ok', 
        timestamp: new Date().toISOString(),
        services: {
            database: "Supabase Connected",
            vectorStore: "Supabase pgvector",
            ai: "Groq + OpenRouter Ready"
        }
    });
});

// ── Global Error Handler ──────────────────────────────────────
app.use((err, req, res, next) => {
    console.error('💥 Unhandled error:', err.stack);
    res.status(err.status || 500).json({ 
        error: err.message || 'Internal server error' 
    });
});

// ── Port Listening ───────────────────────────────────────────
const PORT = process.env.PORT || 4000;

// حل مشكلة EADDRINUSE (إغلاق المنفذ قبل المحاولة مرة أخرى)
// On Vercel the app runs as a serverless function (see api/index.js), which
// imports `app` instead of starting a server. Locally, `node server.js` listens.
if (require.main === module) {
    const server = app.listen(PORT, () => {
        console.log(`
        ╔═════════════════════════════════════════════════════╗
        ║                                                     ║
        ║   🚀  Synapse Backend is soaring on Port: ${PORT}      ║
        ║                                                     ║
        ║   🔍  Search: http://localhost:${PORT}/api/search      ║
        ║   🤖  Chat:   http://localhost:${PORT}/api/chat        ║
        ║                                                     ║
        ╚═════════════════════════════════════════════════════╝
        `);

        // Load the AI model and check the vector tables now, so the FIRST user
        // request doesn't have to wait for them.
        warmUp().catch(() => {});
        getQdrantClient();
    });

    // Prevent server socket timeouts on long ingestion tasks
    server.timeout = 600000; // 10 minutes
    server.headersTimeout = 600000;
    server.keepAliveTimeout = 600000;

    // التعامل مع الإغلاق المفاجئ للسيرفر
    process.on('SIGTERM', () => {
        server.close(() => {
            console.log('Server process terminated');
        });
    });
}

module.exports = app;
