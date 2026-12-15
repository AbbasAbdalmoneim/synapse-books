const fs = require('fs');
const path = require('path');

// Where the model is cached. It is downloaded once (npm run download-model)
// so the server doesn't fetch it from the internet on every start.
// On Vercel the deployment is read-only: the model is bundled at build time,
// and if it's somehow missing we fall back to the writable /tmp folder.
const bundledCache = path.resolve(__dirname, '../.model-cache');
const cacheDir =
    process.env.MODEL_CACHE_DIR ||
    (process.env.VERCEL && !fs.existsSync(bundledCache) ? '/tmp/model-cache' : bundledCache);

// @xenova/transformers is an ES module, so it's loaded with import() (require()
// of ES modules isn't supported everywhere, e.g. on Vercel).
async function loadTransformers() {
    const { pipeline, env } = await import('@xenova/transformers');
    env.cacheDir = cacheDir;
    return pipeline;
}

let embedderPromise = null;

/** Loads the model once; concurrent callers share the same promise. */
function getEmbedder() {
    if (!embedderPromise) {
        console.log('🔄 Loading all-MiniLM-L6-v2 embedding model...');
        embedderPromise = loadTransformers()
            .then((pipeline) => pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2'))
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