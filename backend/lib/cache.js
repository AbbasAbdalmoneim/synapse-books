/**
 * Tiny in-memory cache with a time limit (TTL) and a size limit.
 * Used so repeated searches for the same query return instantly.
 */
function createCache({ max = 200, ttlMs = 10 * 60 * 1000 } = {}) {
    const store = new Map();

    return {
        get(key) {
            const entry = store.get(key);
            if (!entry) return undefined;
            if (Date.now() > entry.expires) {
                store.delete(key);
                return undefined;
            }
            return entry.value;
        },
        set(key, value) {
            if (store.size >= max) {
                // Map keeps insertion order → first key is the oldest
                store.delete(store.keys().next().value);
            }
            store.set(key, { value, expires: Date.now() + ttlMs });
        },
        delete(key) {
            store.delete(key);
        },
        clear() {
            store.clear();
        },
    };
}

module.exports = { createCache };
