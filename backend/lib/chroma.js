const { ChromaClient } = require('chromadb');

const chroma = new ChromaClient({ path: process.env.CHROMA_URL });

// Collection names — centralised here so they never go out of sync
const COLLECTIONS = {
  BOOK_CHUNKS:     'book_chunks',       // Book text split into chunks + embedded
  USER_PROFILES:   'user_interest_profiles', // Embedded user interest summaries
};

// Returns (or creates) the book_chunks collection.
// Called lazily — no need to pre-create collections at startup.
// NOTE: all-MiniLM-L6-v2 produces 384-dimensional vectors (not 1536).
// ChromaDB infers the dimension from the first upsert automatically.
async function getBookChunksCollection() {
  return chroma.getOrCreateCollection({
    name: COLLECTIONS.BOOK_CHUNKS,
    metadata: { 'hnsw:space': 'cosine' }, // cosine similarity — required for normalized MiniLM vectors
  });
}

async function getUserProfilesCollection() {
  return chroma.getOrCreateCollection({
    name: COLLECTIONS.USER_PROFILES,
    metadata: { 'hnsw:space': 'cosine' },
  });
}

module.exports = { chroma, COLLECTIONS, getBookChunksCollection, getUserProfilesCollection };
