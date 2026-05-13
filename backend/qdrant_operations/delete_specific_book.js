require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');

async function ensureBookIdIndex() {
    console.log('📑 Ensuring book_id index exists...');
    await client.createPayloadIndex(COLLECTIONS.BOOK_CHUNKS, {
        field_name: 'book_id',
        field_schema: 'keyword',
        wait: true
    });
    console.log('✅ Index ready.');
}

async function deleteByBookId(bookId) {
    try {
        await getQdrantClient();

        console.log(`📦 Collection: ${COLLECTIONS.BOOK_CHUNKS}`);
        console.log(`🔍 book_id: ${bookId}`);

        // Create index if it doesn't exist (safe to call even if it already exists)
        await ensureBookIdIndex();

        // Count before
        const before = await client.count(COLLECTIONS.BOOK_CHUNKS, {
            filter: { must: [{ key: 'book_id', match: { value: bookId } }] },
            exact: true
        });

        if (before.count === 0) {
            console.log(`⚠️  No points found for book_id: ${bookId}`);
            return;
        }

        console.log(`🔢 Points to delete: ${before.count}`);

        // Delete
        console.log(`🗑️  Deleting...`);
        await client.delete(COLLECTIONS.BOOK_CHUNKS, {
            wait: true,
            filter: { must: [{ key: 'book_id', match: { value: bookId } }] }
        });

        // Confirm
        const after = await client.count(COLLECTIONS.BOOK_CHUNKS, {
            filter: { must: [{ key: 'book_id', match: { value: bookId } }] },
            exact: true
        });

        if (after.count === 0) {
            console.log(`✅ Successfully deleted all ${before.count} points for book_id: ${bookId}`);
        } else {
            console.log(`⚠️  Deletion incomplete. ${after.count} points still remain.`);
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
        console.error('Full error:', JSON.stringify(error?.data ?? error, null, 2));
    }
}

const bookId = process.argv[2];
if (!bookId) {
    console.log('Usage: node delete_specific_book.js <book_id>');
    console.log('Example: node delete_specific_book.js 8b334144-b183-4986-ab23-15ba95c74d9f');
} else {
    deleteByBookId(bookId);
}