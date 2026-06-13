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

async function ensureCollection(name) {
    try {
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
            
            if (name === COLLECTIONS.BOOK_CHUNKS) {
                await client.createPayloadIndex(name, {
                    field_name: "book_id",
                    field_schema: "keyword"
                });
                await client.createPayloadIndex(name, {
                    field_name: "chapter_id",
                    field_schema: "keyword"
                });
                console.log(`\n🏗️ Created payload indexes for ${name}`);
            }
        }
    } catch (err) {
        console.warn(`⚠️ Warning checking/creating collection ${name}:`, err.message);
    }
}

async function getQdrantClient() {
    await ensureCollection(COLLECTIONS.BOOK_CHUNKS);
    await ensureCollection(COLLECTIONS.USER_PROFILES);
    await ensureCollection(COLLECTIONS.BOOK_VECTORS);
    return client;
}

module.exports = { client, COLLECTIONS, getQdrantClient };
