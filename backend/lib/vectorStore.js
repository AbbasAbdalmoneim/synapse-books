/**
 * Vector store on Supabase (pgvector).
 *
 * The project used to keep its vectors in an external Qdrant cluster.
 * This file stores them in Supabase instead (tables: book_chunks, book_vectors —
 * created by scripts/supabase_scripts/pgvector.sql), but keeps the SAME methods
 * the code was already calling on the Qdrant client:
 *
 *   client.search(collection, { vector, limit, filter })
 *   client.upsert(collection, { points })
 *   client.scroll(collection, { filter, limit, offset, with_vector })
 *   client.retrieve(collection, { ids, with_vector })
 *   client.count(collection, { filter })
 *   client.delete(collection, { filter } | { points })
 *
 * So routes and scripts work without changes.
 * Filters use the Qdrant shape:  { must: [{ key: 'book_id', match: { value } }] }
 */
const { supabaseAdmin } = require('./supabase');

const COLLECTIONS = {
    BOOK_CHUNKS: 'book_chunks',
    BOOK_VECTORS: 'book_vectors',
};

const VECTOR_SIZE = 384; // all-MiniLM-L6-v2

// Supabase returns at most 1000 rows per request, so bigger reads are paged.
const PAGE_SIZE = 1000;

// ── helpers ─────────────────────────────────────────────────

function tableFor(collection) {
    if (collection === COLLECTIONS.BOOK_CHUNKS) return 'book_chunks';
    if (collection === COLLECTIONS.BOOK_VECTORS) return 'book_vectors';
    throw new Error(`Unknown vector collection: ${collection}`);
}

/** Primary-key column of each table. */
function idColumn(table) {
    return table === 'book_vectors' ? 'book_id' : 'id';
}

/** pgvector accepts vectors as text: "[0.1,0.2,...]" */
function toPgVector(vector) {
    if (!Array.isArray(vector) || vector.length !== VECTOR_SIZE) {
        throw new Error(`Expected a vector of ${VECTOR_SIZE} numbers, got ${vector?.length}`);
    }
    return `[${vector.join(',')}]`;
}

/** Supabase returns vectors as text → turn them back into number arrays. */
function fromPgVector(value) {
    if (Array.isArray(value)) return value;
    return typeof value === 'string' ? JSON.parse(value) : null;
}

/** Converts a Qdrant-style filter into { column: value } pairs. */
function readFilter(filter) {
    const conditions = {};
    for (const cond of filter?.must || []) {
        if (!cond?.key || cond.match?.value === undefined) {
            throw new Error(`Unsupported filter condition: ${JSON.stringify(cond)}`);
        }
        conditions[cond.key] = cond.match.value;
    }
    return conditions;
}

function applyFilter(query, filter) {
    for (const [column, value] of Object.entries(readFilter(filter))) {
        query = query.eq(column, value);
    }
    return query;
}

function check(error, action) {
    if (error) throw new Error(`Vector store ${action} failed: ${error.message}`);
}

/** Turns a DB row into the Qdrant "point" shape the code expects. */
function rowToPoint(table, row, withVector) {
    const { embedding, ...payload } = row;
    const point = { id: row[idColumn(table)], payload };
    if (withVector) point.vector = fromPgVector(embedding);
    return point;
}

/** Turns a Qdrant point into a DB row. */
function pointToRow(table, point) {
    const p = point.payload || {};
    if (table === 'book_vectors') {
        return {
            book_id: p.book_id || point.id,
            title: p.title ?? null,
            author: p.author ?? null,
            embedding: toPgVector(point.vector),
            updated_at: new Date().toISOString(),
        };
    }
    return {
        id: point.id,
        book_id: p.book_id,
        chapter_id: p.chapter_id ?? null,
        book_title: p.book_title ?? null,
        chapter_title: p.chapter_title ?? null,
        page_start: p.page_start ?? null,
        text: p.text,
        embedding: toPgVector(point.vector),
    };
}

// ── the client ──────────────────────────────────────────────

const client = {
    /** Nearest neighbours by cosine similarity. Returns [{ id, score, payload }]. */
    async search(collection, { vector, limit = 5, filter } = {}) {
        const table = tableFor(collection);
        const queryEmbedding = toPgVector(vector);

        if (table === 'book_vectors') {
            const { data, error } = await supabaseAdmin.rpc('match_book_vectors', {
                query_embedding: queryEmbedding,
                match_count: limit,
            });
            check(error, 'search');
            return (data || []).map((r) => ({
                id: r.book_id,
                score: r.similarity,
                payload: { book_id: r.book_id, title: r.title, author: r.author },
            }));
        }

        const where = readFilter(filter);
        const { data, error } = await supabaseAdmin.rpc('match_book_chunks', {
            query_embedding: queryEmbedding,
            match_count: limit,
            filter_book_id: where.book_id ?? null,
            filter_chapter_id: where.chapter_id ?? null,
        });
        check(error, 'search');
        return (data || []).map(({ similarity, ...payload }) => ({
            id: payload.id,
            score: similarity,
            payload,
        }));
    },

    /** Insert or update points (in batches). */
    async upsert(collection, { points = [] } = {}) {
        const table = tableFor(collection);
        const rows = points.map((p) => pointToRow(table, p));

        for (let i = 0; i < rows.length; i += 100) {
            const { error } = await supabaseAdmin
                .from(table)
                .upsert(rows.slice(i, i + 100), { onConflict: idColumn(table) });
            check(error, 'upsert');
        }
        return { status: 'completed' };
    },

    /**
     * Read points page by page. `offset` is a row number (Qdrant used a point id,
     * but callers only pass back the next_page_offset we return, so this is fine).
     */
    async scroll(collection, { filter, limit = 10, offset = 0, with_vector = false } = {}) {
        const table = tableFor(collection);
        const columns = with_vector ? '*' : Object.keys(rowColumns(table)).join(',');
        const start = offset || 0;
        const rows = [];

        while (rows.length < limit) {
            const from = start + rows.length;
            const to = from + Math.min(PAGE_SIZE, limit - rows.length) - 1;
            let query = supabaseAdmin.from(table).select(columns).order(idColumn(table)).range(from, to);
            query = applyFilter(query, filter);

            const { data, error } = await query;
            check(error, 'scroll');
            rows.push(...data);
            if (data.length < to - from + 1) break; // no more rows
        }

        const hasMore = rows.length === limit;
        return {
            points: rows.map((r) => rowToPoint(table, r, with_vector)),
            next_page_offset: hasMore ? start + rows.length : null,
        };
    },

    /** Get points by id. */
    async retrieve(collection, { ids = [], with_vector = false } = {}) {
        const table = tableFor(collection);
        if (ids.length === 0) return [];
        const columns = with_vector ? '*' : Object.keys(rowColumns(table)).join(',');

        const { data, error } = await supabaseAdmin.from(table).select(columns).in(idColumn(table), ids);
        check(error, 'retrieve');
        return (data || []).map((r) => rowToPoint(table, r, with_vector));
    },

    async count(collection, { filter } = {}) {
        const table = tableFor(collection);
        let query = supabaseAdmin.from(table).select(idColumn(table), { count: 'exact', head: true });
        query = applyFilter(query, filter);

        const { count, error } = await query;
        check(error, 'count');
        return { count: count || 0 };
    },

    /** Delete by filter ({ filter }) or by ids ({ points: [...] }). */
    async delete(collection, { filter, points } = {}) {
        const table = tableFor(collection);
        let query = supabaseAdmin.from(table).delete();

        if (Array.isArray(points)) {
            query = query.in(idColumn(table), points);
        } else if (filter?.must?.length) {
            query = applyFilter(query, filter);
        } else {
            throw new Error('Refusing to delete without a filter or point ids.');
        }

        const { error } = await query;
        check(error, 'delete');
        return { status: 'completed' };
    },

    /** Info used by the check script: { points_count, status }. */
    async getCollection(collection) {
        const { count } = await client.count(collection);
        return { status: 'green', points_count: count, vectors_count: count };
    },

    /** Removes ALL points of a collection (the table itself stays). */
    async deleteCollection(collection) {
        const table = tableFor(collection);
        const { error } = await supabaseAdmin.from(table).delete().not(idColumn(table), 'is', null);
        check(error, 'deleteCollection');
        return true;
    },

    // Tables are created by pgvector.sql, so these are no-ops kept for compatibility.
    async collectionExists() {
        return { exists: true };
    },
    async createCollection() {
        return true;
    },
    async createPayloadIndex() {
        return true;
    },
};

/** Columns that make up a point's payload (everything except the vector). */
function rowColumns(table) {
    return table === 'book_vectors'
        ? { book_id: 1, title: 1, author: 1 }
        : { id: 1, book_id: 1, chapter_id: 1, book_title: 1, chapter_title: 1, page_start: 1, text: 1 };
}

// Checks once per process that the tables exist (i.e. pgvector.sql was run).
let readyPromise = null;

function getQdrantClient() {
    if (!readyPromise) {
        readyPromise = supabaseAdmin
            .from('book_chunks')
            .select('id', { head: true, count: 'exact' })
            .then(({ error }) => {
                if (error) {
                    readyPromise = null;
                    console.warn(
                        '⚠️ Vector tables not reachable. Did you run scripts/supabase_scripts/pgvector.sql?',
                        error.message
                    );
                }
                return client;
            });
    }
    return readyPromise;
}

/** For the admin "System Health" card. */
async function checkVectorStore() {
    const started = Date.now();
    const { error } = await supabaseAdmin.from('book_chunks').select('id', { head: true, count: 'exact' });
    if (error) throw error;
    return { status: 'Online', latency: `${Date.now() - started}ms` };
}

module.exports = { client, COLLECTIONS, VECTOR_SIZE, getQdrantClient, checkVectorStore };
