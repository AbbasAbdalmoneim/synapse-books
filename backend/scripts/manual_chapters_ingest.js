require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const fs = require('fs');
const path = require('path');
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const crypto = require('crypto');
const { supabaseAdmin } = require('../lib/supabase');
const { embed, chunkText } = require('../lib/embeddings');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');
const pdfParse = require('pdf-parse');

const r2 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});

async function processBook(config) {
    const bookTitle = config.bookTitle;
    const chapters = config.chapters; 

    console.log(`\n========================================`);
    console.log(`📚 Manual Ingestion for: "${bookTitle}"`);
    console.log(`========================================`);

    console.log(`\n[STEP 1] 🔍 Looking up book in Supabase...`);
    const { data: book, error: bookError } = await supabaseAdmin.from('books').select('*').eq('title', bookTitle).single();
    if (bookError || !book) {
        console.error("❌ Book not found in Supabase:", bookError?.message || 'No matching title');
        return false;
    }
    console.log(`   ✅ Found book ID: ${book.id}`);
    console.log(`   ✅ R2 Key: ${book.r2_key}`);

    console.log(`\n[STEP 2] 📥 Downloading PDF from R2...`);
    const command = new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: book.r2_key });
    const response = await r2.send(command);
    const chunksBuffer = [];
    for await (const chunk of response.Body) chunksBuffer.push(chunk);
    const buffer = Buffer.concat(chunksBuffer);

    console.log(`\n[STEP 3] 📄 Extracting text from PDF...`);
    let pageTexts = [];
    await pdfParse(buffer, {
        pagerender: function(pageData) {
            return pageData.getTextContent().then(function(textContent) {
                let lastY, text = '';
                for (let item of textContent.items) {
                    if (lastY == item.transform[5] || !lastY) text += item.str;
                    else text += '\n' + item.str;
                    lastY = item.transform[5];
                }
                pageTexts.push(text);
                return text;
            });
        }
    });
    console.log(`   ✅ Extracted ${pageTexts.length} pages.`);

    console.log(`\n[STEP 4] 🗑️ Deleting old chapters from Supabase...`);
    await supabaseAdmin.from('chapters').delete().eq('book_id', book.id);
    console.log(`   ✅ Cleared old chapters.`);

    console.log(`\n[STEP 5] 🗂️ Saving manual chapters to Supabase...`);
    let dbChapters = [];
    for (let idx = 0; idx < chapters.length; idx++) {
        const ch = chapters[idx];
        const { data: dbChap, error: chapError } = await supabaseAdmin.from('chapters').upsert({ 
            book_id: book.id, 
            title: ch.title, 
            page_start: ch.pageStart,
            page_end: ch.pageEnd || (chapters[idx + 1] ? chapters[idx + 1].pageStart - 1 : pageTexts.length),
            chapter_number: idx + 1
        }, { onConflict: 'book_id, title' }).select('id').single();

        if (chapError) throw chapError;
        dbChapters.push({ ...ch, dbId: dbChap.id });
    }
    console.log(`   ✅ Saved ${dbChapters.length} manual chapters.`);

    console.log(`\n[STEP 6] 🧠 Ingesting into Qdrant...`);
    await getQdrantClient();

    for (let idx = 0; idx < chapters.length; idx++) {
        const ch = dbChapters[idx];
        const startIndex = ch.pageStart - 1;
        const endIndex = ch.pageEnd ? ch.pageEnd : pageTexts.length;
        
        let chapterText = pageTexts.slice(startIndex, endIndex).join('\n').trim();
        if (!chapterText) chapterText = "Empty chapter";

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
                await client.upsert(COLLECTIONS.BOOK_CHUNKS, { wait: true, points });
                points = [];
            }
        }
        if (points.length > 0) {
            await client.upsert(COLLECTIONS.BOOK_CHUNKS, { wait: true, points });
        }
    }
    
    console.log(`\n🎉 SUCCESS: Manual ingestion for "${bookTitle}" complete.`);
    return true;
}

async function main() {
    const configPath = path.resolve(__dirname, 'manual_book.json');
    if (!fs.existsSync(configPath)) {
        console.error("❌ Missing manual_book.json. Please create it with an array of book objects.");
        process.exit(1);
    }

    let booksConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    if (!Array.isArray(booksConfig)) {
        booksConfig = [booksConfig]; // Wrap in array if single object
    }

    console.log(`Found ${booksConfig.length} book(s) to process manually.`);
    let successCount = 0;
    let failCount = 0;

    for (const config of booksConfig) {
        try {
            const success = await processBook(config);
            if (success) successCount++;
            else failCount++;
        } catch (err) {
            console.error(`❌ Failed processing "${config.bookTitle}":`, err.message);
            failCount++;
        }
    }

    console.log(`\n✅ Finished manual ingest. Succeeded: ${successCount}, Failed: ${failCount}`);
    process.exit(failCount > 0 ? 1 : 0);
}

main().catch(err => {
    console.error("\n❌ Fatal Error:", err);
    process.exit(1);
});
