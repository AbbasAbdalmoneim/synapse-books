const { getBookChunksCollection } = require('../lib/chroma');

async function check() {
  const collection = await getBookChunksCollection();
  const count = await collection.count();
  console.log(`📊 Total vectors in ChromaDB: ${count}`);
}
check();