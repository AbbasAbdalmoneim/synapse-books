const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { createClient } = require('@supabase/supabase-js');
const { getQdrantClient, COLLECTIONS } = require('../lib/qdrant');

const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY);

async function run() {
    const qClient = await getQdrantClient();
    console.log('Fetching books from Supabase...');
    const { data: books, error } = await supabase.from('books').select('id, title, author');
    if (error) throw error;

    console.log(`Found ${books.length} books. Calculating average vectors...`);

    for (const book of books) {
        console.log(`Processing: ${book.title}...`);
        try {
            // Get all chunks for this book
            const chunks = await qClient.scroll(COLLECTIONS.BOOK_CHUNKS, {
                filter: {
                    must: [{ key: 'book_id', match: { value: book.id } }]
                },
                limit: 10000,
                with_vector: true
            });

            if (!chunks.points || chunks.points.length === 0) {
                console.log(`  No chunks found for ${book.title}. Skipping.`);
                continue;
            }

            console.log(`  Found ${chunks.points.length} chunks. Averaging...`);
            
            const vectorSize = chunks.points[0].vector.length;
            const avgVector = new Array(vectorSize).fill(0);

            for (const pt of chunks.points) {
                for (let i = 0; i < vectorSize; i++) {
                    avgVector[i] += pt.vector[i];
                }
            }

            for (let i = 0; i < vectorSize; i++) {
                avgVector[i] /= chunks.points.length;
            }

            // Upsert to BOOK_VECTORS
            await qClient.upsert(COLLECTIONS.BOOK_VECTORS, {
                wait: true,
                points: [{
                    id: book.id,
                    vector: avgVector,
                    payload: {
                        book_id: book.id,
                        title: book.title,
                        author: book.author
                    }
                }]
            });
            console.log(`  Saved vector for ${book.title}.`);
        } catch (err) {
            console.error(`  Error processing ${book.title}:`, err.message);
        }
    }

    console.log('Done!');
    process.exit(0);
}

run().catch(console.error);
