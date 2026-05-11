require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');

async function checkQdrant() {
    try {
        await getQdrantClient();
        
        const info = await client.getCollection(COLLECTIONS.BOOK_CHUNKS);
        console.log(`📊 Collection ${COLLECTIONS.BOOK_CHUNKS} status:`, JSON.stringify(info, null, 2));
        
        const count = info.points_count;
        console.log(`\n✅ Total points in ${COLLECTIONS.BOOK_CHUNKS}: ${count}`);

    } catch (error) {
        console.error('Error checking Qdrant:', error.message);
    }
}

checkQdrant();
