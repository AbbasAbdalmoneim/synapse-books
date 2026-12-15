const path = require('path');
const { pipeline, env } = require('@xenova/transformers');

// Keep the downloaded model (~90 MB) in a fixed folder so it is NOT
// re-downloaded on every deploy/restart. Point MODEL_CACHE_DIR at a
// persistent disk on the server if the project folder is wiped on deploy.
env.cacheDir = process.env.MODEL_CACHE_DIR || path.resolve(__dirname, '../.model-cache');

let embedderPromise = null;

/** Loads the model once; concurrent callers share the same promise. */
function getEmbedder() {
    if (!embedderPromise) {
        console.log('🔄 Loading all-MiniLM-L6-v2 embedding model...');
        embedderPromise = pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2')
            .then((model) => {
                console.log('✅ Embedding model ready.');
                return model;
            })
            .catch((error) => {
                embedderPromise = null;
                console.error('❌ Failed to load embedding model:', error.message);
                throw new Error('Embedding model initialization failed.');
            });
    }
    return embedderPromise;
}

/** Converts text into a 384-dimensional vector. */
async function embed(text) {
    const extractor = await getEmbedder();
    const output = await extractor(text, { pooling: 'mean', normalize: true });
    return Array.from(output.data);
}

/**
 * تقسيم النص إلى قطع (Chunks) مع تداخل (Overlap) لضمان عدم فقدان السياق
 */
function chunkText(text, chunkSize = 250, overlap = 40) {
    if (!text) return [];
    const words = text.split(/\s+/);
    const chunks = [];
    
    for (let i = 0; i < words.length; i += (chunkSize - overlap)) {
        const chunk = words.slice(i, i + chunkSize).join(' ');
        if (chunk.trim()) chunks.push(chunk);
        if (i + chunkSize >= words.length) break;
    }
    return chunks;
}

module.exports = { embed, chunkText, warmUp: getEmbedder };