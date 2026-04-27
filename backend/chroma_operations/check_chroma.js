const { getBookChunksCollection } = require('../lib/chroma');

async function checkChroma() {
  try {
    const collection = await getBookChunksCollection();
    
    // Get total count of stored items
    const count = await collection.count();
    console.log(`Total items in 'book_chunks' collection: ${count}`);
    
    if (count > 0) {
      // Peek at the first few items (documents, metadatas, etc.)
      const peek = await collection.peek({ limit: 3 });
      console.log('Sample items:', JSON.stringify(peek, null, 2));
    } else {
      console.log('No data found in the collection.');
    }
  } catch (error) {
    console.error('Error checking ChromaDB:', error.message);
  }
}

checkChroma();