// Vectors now live in Supabase (pgvector) — see lib/vectorStore.js.
// This file is kept so existing `require('../lib/qdrant')` calls keep working.
module.exports = require('./vectorStore');
