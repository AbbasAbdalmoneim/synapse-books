// Downloads the embedding model into MODEL_CACHE_DIR (default: backend/.model-cache).
// Run during the deploy build:  npm run download-model
const { warmUp } = require('../lib/embeddings');

warmUp()
    .then(() => {
        console.log('✅ Embedding model downloaded and cached.');
        process.exit(0);
    })
    .catch((err) => {
        console.error('❌ Could not download the embedding model:', err.message);
        process.exit(1);
    });
