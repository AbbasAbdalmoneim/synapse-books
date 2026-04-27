const { getBookChunksCollection } = require('../lib/chroma');

async function deleteAll() {
  try {
    const collection = await getBookChunksCollection();
    const result = await collection.get();
    await collection.delete({ ids: result.ids });
    console.log(`Deleted all items from collection`);
  } catch (error) {
    console.error('Error deleting from ChromaDB:', error.message);
  }
}

deleteAll();