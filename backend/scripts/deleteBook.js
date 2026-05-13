require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { supabaseAdmin } = require('../lib/supabase');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');

async function ensureBookIdIndex() {
    console.log('   📑 Ensuring book_id index exists...');
    try {
        await client.createPayloadIndex(COLLECTIONS.BOOK_CHUNKS, {
            field_name: 'book_id',
            field_schema: 'keyword',
            wait: true
        });
        console.log('      ✅ Index ready.');
    } catch (err) {
        // If it already exists, Qdrant might throw an error or handle it
        console.log('      ℹ️ Index check complete.');
    }
}

async function deleteBook(bookId) {
    try {
        console.log(`\n🗑️ Starting comprehensive deletion for Book ID: ${bookId}`);

        // 1. Qdrant Deletion logic from delete_specific_book.js
        console.log('   💎 Processing Qdrant...');
        await getQdrantClient();
        await ensureBookIdIndex();

        const countQuery = {
            filter: { must: [{ key: 'book_id', match: { value: bookId } }] },
            exact: true
        };

        const before = await client.count(COLLECTIONS.BOOK_CHUNKS, countQuery);

        if (before.count > 0) {
            console.log(`      🔢 Points found to delete: ${before.count}`);
            await client.delete(COLLECTIONS.BOOK_CHUNKS, {
                wait: true,
                filter: countQuery.filter
            });
            
            const after = await client.count(COLLECTIONS.BOOK_CHUNKS, countQuery);
            if (after.count === 0) {
                console.log(`      ✅ Successfully deleted all chunks from Qdrant.`);
            } else {
                console.warn(`      ⚠️ Deletion incomplete. ${after.count} chunks still remain in Qdrant.`);
            }
        } else {
            console.log('      ℹ️ No chunks found in Qdrant for this book.');
        }

        // 2. Supabase Deletion
        console.log('   🗄️ Processing Supabase...');
        
        // Delete chapters
        const { error: chapError } = await supabaseAdmin
            .from('chapters')
            .delete()
            .eq('book_id', bookId);
        
        if (chapError) console.warn('      ⚠️ Chapter deletion note:', chapError.message);
        else console.log('      ✅ Chapters removed.');

        // Delete book
        const { error: bookError } = await supabaseAdmin
            .from('books')
            .delete()
            .eq('id', bookId);

        if (bookError) {
            throw new Error(`Supabase: ${bookError.message}`);
        }
        
        console.log('      ✅ Book record removed.');
        console.log(`\n✨ Successfully deleted book: ${bookId}`);

    } catch (err) {
        console.error(`\n💥 Delete failed:`, err.message);
        if (err.data) console.error('Full error data:', JSON.stringify(err.data, null, 2));
    }
}

const id = process.argv[2];
if (!id) {
    console.log('\n❌ Usage: node backend/scripts/deleteBook.js <BOOK_UUID>');
    process.exit(1);
}

deleteBook(id);
