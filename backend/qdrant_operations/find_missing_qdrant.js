require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { supabaseAdmin } = require('../lib/supabase.js');
const { getQdrantClient, COLLECTIONS } = require('../lib/qdrant.js');

async function main() {
  try {
    const qdrant = await getQdrantClient();
    
    // 1. Get all books from supabase
    const { data: books, error } = await supabaseAdmin
      .from('books')
      .select('id, title');
      
    if (error) {
      console.error("Supabase Error:", error);
      process.exit(1);
    }
    
    console.log(`Found ${books.length} books in Supabase.`);
    
    const missingBooks = [];
    
    // 2. Check each book in Qdrant
    for (const book of books) {
      const countRes = await qdrant.count(COLLECTIONS.BOOK_CHUNKS, {
        filter: {
          must: [
            { key: "book_id", match: { value: book.id } }
          ]
        }
      });
      
      if (countRes.count === 0) {
        missingBooks.push(book);
      }
    }
    
    console.log(`\nBooks in Supabase but NOT in Qdrant: ${missingBooks.length}`);
    missingBooks.forEach((b, i) => {
      console.log(`${i + 1}. ${b.title} (ID: ${b.id})`);
    });
    
  } catch (err) {
    console.error("Error:", err);
  } finally {
    process.exit(0);
  }
}

main();
