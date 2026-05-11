require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');

async function deleteByBookId(bookId) {
    try {
        await getQdrantClient();
        
        console.log(`🗑️ Deleting points for book_id: ${bookId}`);
        
        await client.delete(COLLECTIONS.BOOK_CHUNKS, {
            filter: {
                must: [
                    {
                        key: 'book_id',
                        match: {
                            value: bookId
                        }
                    }
                ]
            }
        });
        
        console.log(`✅ Finished deletion process for book_id: ${bookId}`);
    } catch (error) {
        console.error('Error deleting from Qdrant:', error.message);
    }
}

// Example usage: node delete_specific_book.js <book_id>
const bookId = process.argv[2];
if (!bookId) {
    console.log('Please provide a book_id: node delete_specific_book.js your-uuid-here');
} else {
    deleteByBookId(bookId);
}
