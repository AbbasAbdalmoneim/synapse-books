require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const fs = require('fs');
const path = require('path');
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

async function processBookForQdrant(book) {
    try {
        console.log(`\n========================================`);
        console.log(`📚 Processing Book for Qdrant: ${book.title}`);
        
        console.log(`[STEP 1] 📥 Downloading from R2: ${book.r2_key}`);
        const command = new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: book.r2_key });
        const response = await r2.send(command);
        const chunksBuffer = [];
        for await (const chunk of response.Body) chunksBuffer.push(chunk);
        const buffer = Buffer.concat(chunksBuffer);

        console.log('[STEP 2] 📄 Extracting Text & Chapters...');
        const { chapters, pageTexts, numPages } = await extractChapters(buffer);
        console.log(`   ✅ Found ${chapters.length} chapters, ${numPages} total pages.`);

        console.log('[STEP 3] 🗂️ Fetching/Saving Chapters from Supabase...');
        await supabaseAdmin.from('chapters').delete().eq('book_id', book.id);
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
            }, { onConflict: 'book_id, title' }).select('id').single();

            if (chapError) throw chapError;
            dbChapters.push({ ...ch, dbId: dbChap.id });
        }

        console.log('[STEP 4] 🧠 Ingesting into Qdrant...');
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
                    await client.upsert(COLLECTIONS.BOOK_CHUNKS, { wait: true, points: points });
                    points = [];
                }
            }
            if (points.length > 0) {
                await client.upsert(COLLECTIONS.BOOK_CHUNKS, { wait: true, points: points });
            }
        }
        console.log(`\n🚀 SUCCESS: "${book.title}" completely processed.`);
        return true;
    } catch (err) { 
        console.error(`\n💥 FAILED for "${book.title}":`, err); 
        return false;
    }
}

async function main() {
  try {
    const qdrant = await getQdrantClient();
    const { data: books, error } = await supabaseAdmin.from('books').select('*');
      
    if (error) {
      console.error("Supabase Error:", error);
      process.exit(1);
    }
    
    console.log(`Found ${books.length} books in Supabase.`);
    
    const missingBooks = [];
    for (const book of books) {
      const countRes = await qdrant.count(COLLECTIONS.BOOK_CHUNKS, {
        filter: { must: [{ key: "book_id", match: { value: book.id } }] }
      });
      if (countRes.count === 0) {
        missingBooks.push(book);
      }
    }
    
    console.log(`\nBooks missing from Qdrant: ${missingBooks.length}`);
    
    let successCount = 0;
    let failCount = 0;
    for (const book of missingBooks) {
       if (!book.r2_key) {
           console.error(`Book ${book.title} has no r2_key! Skipping...`);
           failCount++;
           continue;
       }
       const success = await processBookForQdrant(book);
       if (success) successCount++;
       else failCount++;
    }
    
    console.log(`\n🎉 QDRANT SYNC COMPLETE! ✅ Succeeded: ${successCount} ❌ Failed: ${failCount}`);
    process.exit(failCount > 0 ? 1 : 0);
  } catch (err) {
    console.error("Batch processing failed:", err);
    process.exit(1);
  }
}

main();
