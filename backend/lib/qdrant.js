const { QdrantClient } = require('@qdrant/js-client-rest');

const client = new QdrantClient({
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
});

const COLLECTIONS = {
    BOOK_CHUNKS: 'book_chunks',
    USER_PROFILES: 'user_interest_profiles',
};

/**
 * Ensures a collection exists with the correct configuration for all-MiniLM-L6-v2 (384 dimensions)
 */
async function ensureCollection(name) {
    const collections = await client.getCollections();
    const exists = collections.collections.some(c => c.name === name);

    if (!exists) {
        console.log(`\n🏗️ Creating Qdrant collection: ${name}`);
        await client.createCollection(name, {
            vectors: {
                size: 384,
                distance: 'Cosine',
            }
        });
    }
}

/**
 * Returns the client and ensures collections are ready
 */
async function getQdrantClient() {
    await ensureCollection(COLLECTIONS.BOOK_CHUNKS);
    await ensureCollection(COLLECTIONS.USER_PROFILES);
    return client;
}

module.exports = { client, COLLECTIONS, getQdrantClient };
