require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const crypto = require('crypto');
const { supabaseAdmin } = require('../lib/supabase');
const { embed, chunkText } = require('../lib/embeddings');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');
const { extractChapters } = require('../lib/ingest');

const r2 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});

async function main(config) {
    try {
        console.log(`\n[STEP 1/5] 📥 Downloading: ${config.r2Key}`);
        const command = new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: config.r2Key });
        const response = await r2.send(command);
        const chunksBuffer = [];
        for await (const chunk of response.Body) chunksBuffer.push(chunk);
        const buffer = Buffer.concat(chunksBuffer);

        console.log('[STEP 2/5] 📄 Extracting Text & Chapters...');
        const { chapters, pageTexts, numPages } = await extractChapters(buffer);
        console.log(`   ✅ Found ${chapters.length} chapters.`);

        console.log('[STEP 3/5] 🗄️ Saving Book & Chapters...');
        const { data: book, error: bookError } = await supabaseAdmin.from('books').upsert(
            { title: config.title, author: config.author, total_pages: numPages, r2_key: config.r2Key },
            { onConflict: 'title' }
        ).select('id, title').single();

        if (bookError) throw bookError;

        let dbChapters = [];
        for (let idx = 0; idx < chapters.length; idx++) {
            const ch = chapters[idx];
            const nextCh = chapters[idx + 1];
            const pageEnd = nextCh ? nextCh.pageStart - 1 : numPages;

            const { data: dbChap, error: chapError } = await supabaseAdmin.from('chapters').upsert({ 
                book_id: book.id, 
                title: ch.title, 
                page_start: ch.pageStart,
                page_end: pageEnd,
                chapter_number: idx + 1
            }, { onConflict: 'book_id, chapter_number' }).select('id').single();

            if (chapError) throw chapError;
            dbChapters.push({ ...ch, dbId: dbChap.id });
        }

        console.log('[STEP 5/5] 🧠 Ingesting into Qdrant...');
        await getQdrantClient();

        for (let idx = 0; idx < chapters.length; idx++) {
            const ch = dbChapters[idx];
            const nextCh = chapters[idx + 1];

            let chapterText = "";
            if (pageTexts.length > 1) {
                const startIndex = ch.pageStart - 1;
                const endIndex = nextCh ? nextCh.pageStart - 1 : pageTexts.length;
                chapterText = pageTexts.slice(startIndex, endIndex).join('\n').trim();
            } else {
                chapterText = pageTexts[0] || "";
            }

            if (chapterText.length < 100 && chapters.length === 1) {
                chapterText = pageTexts.join('\n');
            }

            const textChunks = chunkText(chapterText);
            console.log(`   👉 Processing: ${ch.title} (${textChunks.length} chunks)`);

            let points = [];
            for (let i = 0; i < textChunks.length; i++) {
                const vector = await embed(textChunks[i]);
                
                points.push({
                    id: crypto.randomUUID(),
                    vector: vector,
                    payload: {
                        text: textChunks[i],
                        book_id: book.id,
                        book_title: book.title,
                        chapter_id: ch.dbId,
                        chapter_title: ch.title,
                        page_start: ch.pageStart
                    }
                });

                if (points.length >= 50) {
                    await client.upsert(COLLECTIONS.BOOK_CHUNKS, {
                        wait: true,
                        points: points
                    });
                    points = [];
                }
            }
            if (points.length > 0) {
                await client.upsert(COLLECTIONS.BOOK_CHUNKS, {
                    wait: true,
                    points: points
                });
            }
        }
        console.log(`\n🚀 SUCCESS: "${config.title}" processed.`);
    } catch (err) { console.error(`\n💥 FAILED:`, err); }
}

const args = process.argv.slice(2);
if (args.length >= 2) {
    main({ r2Key: args[0], title: args[1], author: args[2] || 'Unknown' });
} else {
    console.log("Usage: node scripts/ingestFromR2.js <r2Key> <title> [author]");
}
