require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const pdfParse = require('pdf-parse');
const crypto = require('crypto');
const ai = require('../lib/ai'); 
const { supabaseAdmin } = require('../lib/supabase');
const { embed, chunkText } = require('../lib/embeddings');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');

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

        console.log('[STEP 2/5] 📄 Extracting Text...');
        const pdfData = await pdfParse(buffer);
        // تنظيف النص وضمان وجود محتوى
        const fullText = pdfData.text.replace(/\t/g, ' '); 

        console.log('[STEP 3/5] 🧠 Identifying Chapters...');
        const tocContext = fullText.slice(0, 10000); 
        const aiResponse = await ai.chat(
            `Return ONLY JSON: {"chapters": [{"title": "Exact Title", "pageStart": 1}]}`, 
            `Identify chapters and their START PAGE numbers from this Table of Contents:\n${tocContext}`
        );
        const result = typeof aiResponse === 'string' ? JSON.parse(aiResponse) : aiResponse;

        console.log('[STEP 4/5] 🗄️ Saving Book...');
        const { data: book } = await supabaseAdmin.from('books').upsert(
            { title: config.title, author: config.author, total_pages: pdfData.numpages, r2_key: config.r2Key },
            { onConflict: 'title' }
        ).select('id').single();

        console.log('[STEP 5/5] 🧠 Ingesting into Qdrant...');
        await getQdrantClient();
        
        // تقسيم النص الكامل بناءً على عدد الصفحات التقريبي لضمان توزيع الـ chunks
        const totalChars = fullText.length;
        const charPerPage = Math.floor(totalChars / pdfData.numpages);

        for (let idx = 0; idx < result.chapters.length; idx++) {
            const ch = result.chapters[idx];
            const nextCh = result.chapters[idx + 1];
            
            const startChar = (ch.pageStart - 1) * charPerPage;
            const endChar = nextCh ? (nextCh.pageStart - 1) * charPerPage : totalChars;
            
            let chapterText = fullText.slice(startChar, endChar).trim();

            // إذا فشل التقسيم الحسابي، نستخدم النص كاملاً كمرجع احتياطي
            if (chapterText.length < 500 && result.chapters.length === 1) {
                chapterText = fullText;
            }

            const { data: dbChap } = await supabaseAdmin.from('chapters').upsert({ 
                book_id: book.id, 
                title: ch.title, 
                page_start: ch.pageStart,
                chapter_number: idx + 1
            }, { onConflict: 'book_id, title' }).select('id').single();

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
                        chapter_id: dbChap.id,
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

main({ r2Key: 'programming-books/CI_CD/CICD_with_Docker_and_Kubernetes.pdf', title: 'CI_CD with Docker and Kubernetes', author: 'Semaphore' });