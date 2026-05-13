require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { client, COLLECTIONS } = require('../lib/qdrant');
const { supabaseAdmin } = require('../lib/supabase');

/**
 * Counts unique books in Qdrant and fetches their names from Supabase
 */
async function countUniqueBooks() {
    try {
        console.log(`\n🔍 Scanning Qdrant collection: ${COLLECTIONS.BOOK_CHUNKS}...`);
        
        let uniqueBookIds = new Set();
        let offset = null;
        let totalPoints = 0;

        while (true) {
            const response = await client.scroll(COLLECTIONS.BOOK_CHUNKS, {
                limit: 1000,
                offset: offset,
                with_payload: true,
                with_vector: false
            });

            response.points.forEach(point => {
                if (point.payload && point.payload.book_id) {
                    uniqueBookIds.add(point.payload.book_id);
                }
                totalPoints++;
            });

            offset = response.next_page_offset;
            if (!offset) break;
        }

        console.log(`\n📊 Qdrant Statistics:`);
        console.log(`   - Total Chunks: ${totalPoints}`);
        console.log(`   - Unique Books: ${uniqueBookIds.size}`);
        
        if (uniqueBookIds.size > 0) {
            console.log(`\n📚 Books in Database:`);
            
            // Fetch names from Supabase
            const { data: books, error } = await supabaseAdmin
                .from('books')
                .select('id, title')
                .in('id', Array.from(uniqueBookIds));

            if (error) {
                console.error(`   ⚠️ Failed to fetch book titles: ${error.message}`);
                uniqueBookIds.forEach(id => console.log(`   - ID: ${id}`));
            } else {
                const bookMap = Object.fromEntries(books.map(b => [b.id, b.title]));
                uniqueBookIds.forEach(id => {
                    const title = bookMap[id] || 'Unknown Title';
                    console.log(`   - ${title} (ID: ${id})`);
                });
            }
        }

    } catch (err) {
        console.error(`\n💥 Error:`, err.message);
    }
}

countUniqueBooks();