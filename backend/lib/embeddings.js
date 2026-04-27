const { pipeline } = require('@xenova/transformers');

let embedder = null;

/**
 * تحميل الموديل بنظام Singleton مع معالجة الأخطاء
 */
async function getEmbedder() {
    if (!embedder) {
        try {
            console.log('🔄 Loading all-MiniLM-L6-v2 embedding model...');
            embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');
            console.log('✅ Embedding model ready.');
        } catch (error) {
            console.error('❌ Failed to load embedding model:', error);
            throw new Error('Embedding model initialization failed.');
        }
    }
    return embedder;
}

/**
 * تحويل النص إلى Vector
 */
async function embed(text) {
    try {
        const extractor = await getEmbedder();
        const output = await extractor(text, { pooling: 'mean', normalize: true });
        return Array.from(output.data);
    } catch (error) {
        console.error('❌ Embedding Error:', error);
        throw error;
    }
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

module.exports = { embed, chunkText };