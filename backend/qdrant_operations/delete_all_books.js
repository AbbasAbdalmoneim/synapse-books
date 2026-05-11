require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');

async function deleteAllPoints() {
    try {
        await getQdrantClient();
        
        console.log(`⚠️  Wiping all points from ${COLLECTIONS.BOOK_CHUNKS}...`);
        
        // Deleting all points by filtering for everything (or just recreate collection)
        // In Qdrant, we can delete by filter. Empty filter matches all? 
        // Actually, to delete all, we can just delete and recreate the collection.
        await client.deleteCollection(COLLECTIONS.BOOK_CHUNKS);
        await getQdrantClient(); // This will recreate it
        
        console.log('✅ Successfully wiped all points.');
    } catch (error) {
        console.error('Error deleting from Qdrant:', error.message);
    }
}

deleteAllPoints();
