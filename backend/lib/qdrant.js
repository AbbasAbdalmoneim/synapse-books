const { QdrantClient } = require('@qdrant/js-client-rest');

const client = new QdrantClient({
    url: process.env.QDRANT_URL,
    apiKey: process.env.QDRANT_API_KEY,
    checkCompatibility: false,
});

const COLLECTIONS = {
    BOOK_CHUNKS: 'book_chunks',
    USER_PROFILES: 'user_interest_profiles',
    BOOK_VECTORS: 'book_vectors',
};

const VECTOR_SIZE = 384; // all-MiniLM-L6-v2

async function ensureCollection(name) {
    try {
        const { exists } = await client.collectionExists(name);
        if (exists) return;

        console.log(`🏗️ Creating Qdrant collection: ${name}`);
        await client.createCollection(name, {
            vectors: { size: VECTOR_SIZE, distance: 'Cosine' },
        });

        if (name === COLLECTIONS.BOOK_CHUNKS) {
            await client.createPayloadIndex(name, { field_name: 'book_id', field_schema: 'keyword' });
            await client.createPayloadIndex(name, { field_name: 'chapter_id', field_schema: 'keyword' });
            console.log(`🏗️ Created payload indexes for ${name}`);
        }
    } catch (err) {
        console.warn(`⚠️ Warning checking/creating collection ${name}:`, err.message);
        throw err;
    }
}

// Checks the collections ONCE per server process.
// (Before: every search/chat request made 3 sequential calls to Qdrant first.)
let readyPromise = null;

function getQdrantClient() {
    if (!readyPromise) {
        readyPromise = Promise.all(Object.values(COLLECTIONS).map(ensureCollection))
            .then(() => client)
            .catch((err) => {
                readyPromise = null; // try again on the next request
                console.warn('⚠️ Qdrant not ready:', err.message);
                return client;
            });
    }
    return readyPromise;
}

module.exports = { client, COLLECTIONS, VECTOR_SIZE, getQdrantClient };
