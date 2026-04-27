const { getBookChunksCollection } = require('../lib/chroma');

async function deleteByBookId(bookId) {
  try {
    const collection = await getBookChunksCollection();
    
    // Delete items where metadata.book_id matches
    const deletedCount = await collection.delete({
      where: { book_id: bookId }
    });
    
    console.log(`Deleted ${deletedCount} items for book_id: ${bookId}`);
  } catch (error) {
    console.error('Error deleting from ChromaDB:', error.message);
  }
}

// Example usage: replace with actual book_id
deleteByBookId('your-book-id-here');