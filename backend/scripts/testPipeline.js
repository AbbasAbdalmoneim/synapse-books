require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const { S3Client, GetObjectCommand } = require('@aws-sdk/client-s3');
const pdfParse = require('pdf-parse');
const ai = require('../lib/ai');
const { embed, chunkText } = require('../lib/embeddings');

// Access underlying PDFJS from pdf-parse
const PDFJS = require('pdf-parse/lib/pdf.js/v1.10.100/build/pdf.js');

const r2 = new S3Client({
    region: 'auto',
    endpoint: "https://" + process.env.R2_ACCOUNT_ID + ".r2.cloudflarestorage.com",
    credentials: { accessKeyId: process.env.R2_ACCESS_KEY_ID, secretAccessKey: process.env.R2_SECRET_ACCESS_KEY },
});

async function testPipeline(config) {
    try {
        console.log("\n[DRY RUN] 📥 Downloading: " + config.r2Key);
        const command = new GetObjectCommand({ Bucket: process.env.R2_BUCKET_NAME, Key: config.r2Key });
        const response = await r2.send(command);
        const chunksBuffer = [];
        for await (const chunk of response.Body) chunksBuffer.push(chunk);
        const buffer = Buffer.concat(chunksBuffer);

        console.log('[DRY RUN] 🔍 Checking PDF Outlines (Bookmarks)...');
        const loadingTask = PDFJS.getDocument({ data: new Uint8Array(buffer), disableWorker: true });
        const pdfDoc = await loadingTask.promise;
        const outline = await pdfDoc.getOutline();

        let chapters = [];
        if (outline && outline.length > 0) {
            console.log("   ✅ PDF Outlines found! Extracting major chapters only...");

            const excludeList = /^(index|copyright|references|dedication|cover|title page|acknowledgments|contents|Table of Contents|frontmatter|backmatter|frontpage|notes|about the author|colophon|exercises|exercise)/i;

            // 🧠 The bulletproof fix: (?!\d+\.\d) checks the whole number up front and rejects it if a dot-number follows
            const includePattern = /^(chapter|part|module|intro|preface|(?!\d+\.\d)\d+)/i;

            const traverseOutline = async (items, depth = 0, parentPartTitle = "") => {
                for (const item of items) {
                    if (typeof item !== 'object' || Array.isArray(item)) continue;
                    const title = item.title.trim();
                    const isPart = /^part\b/i.test(title);
                    const isExcluded = excludeList.test(title);

                    // A real chapter is either:
                    // (a) depth 0 and NOT a Part header, OR
                    // (b) depth 1 whose parent was a Part
                    const isChapter = !isExcluded && (
                        (depth === 0 && !isPart) ||
                        (depth === 1 && parentPartTitle !== "")
                    );

                    if (isPart) {
                        // Don't add as a chapter — just pass its title down as context
                        if (item.items?.length > 0) {
                            await traverseOutline(item.items, depth + 1, title);
                        }
                        continue;
                    }

                    if (isChapter && item.dest) {
                        let dest = item.dest;
                        if (typeof dest === 'string') dest = await pdfDoc.getDestination(dest);
                        const pageIndex = await pdfDoc.getPageIndex(dest[0]);

                        const fullTitle = parentPartTitle
                            ? `${parentPartTitle} - ${title}`
                            : title;

                        chapters.push({ title: fullTitle, pageStart: pageIndex + 1 });
                        console.log("   📍 Accepted Chapter: " + fullTitle + " on Page " + (pageIndex + 1));
                    } else if (!isChapter && item.dest) {
                        console.log("   ⏭️  Skipped: " + title);
                    }

                    // Only recurse into Part children (already handled above),
                    // NOT into chapter children (those are sections)
                }
            };

            await traverseOutline(outline, 0, "");
            chapters.sort((a, b) => a.pageStart - b.pageStart);
        }

        const looksFlat = chapters.length > 30; // suspiciously many "chapters"
        if (chapters.length === 0 || looksFlat) {
            chapters = []; // reset
            console.log("   ⚠️ Outline unreliable. Falling back to AI + Page Scan.");
        } else {
            console.log("   📍 Final selection: " + chapters.length + " chapters.");
        }

        
        console.log('[DRY RUN] 📄 Extracting Text...');
        let pageTexts = [];
        const pdfData = await pdfParse(buffer, {
            pagerender: function (pageData) {
                return pageData.getTextContent().then(function (textContent) {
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

        if (chapters.length === 0) {
            console.log('[DRY RUN] 🧠 Identifying Chapter Titles from TOC...');
            const tocContext = pdfData.text.slice(0, 10000);
            const aiResponse = await ai.chat(
                'Return ONLY JSON: {"chapters": ["Title 1", "Title 2"]}',
                'Identify chapter titles from TOC:\n' + tocContext
            );
            const chapterTitles = typeof aiResponse === 'string' ? JSON.parse(aiResponse).chapters : aiResponse.chapters;

            let lastFoundPage = 0;
            for (const title of chapterTitles) {
                let foundPage = -1;
                const cleanTitle = title.toLowerCase().replace(/[^a-z0-9]/g, '');
                for (let i = lastFoundPage; i < pageTexts.length; i++) {
                    const header = pageTexts[i].slice(0, 500).toLowerCase().replace(/[^a-z0-9]/g, '');
                    if (header.includes(cleanTitle)) {
                        foundPage = i + 1;
                        lastFoundPage = i;
                        break;
                    }
                }
                if (foundPage !== -1) chapters.push({ title, pageStart: foundPage });
            }
        }

        console.log('\n--- 🧪 Pipeline Test Results ---');
        for (let idx = 0; idx < chapters.length; idx++) {
            const ch = chapters[idx];
            const nextCh = chapters[idx + 1];
            const startIndex = ch.pageStart - 1;
            const endIndex = nextCh ? nextCh.pageStart - 1 : pageTexts.length;

            const chapterText = pageTexts.slice(startIndex, endIndex).join('\n').trim();
            const textChunks = chunkText(chapterText);

            console.log("\n📖 Chapter: " + ch.title + " (Page " + ch.pageStart + ")");
            console.log("   - Chunk Count: " + textChunks.length);
            if (textChunks.length > 0) {
                const vector = await embed(textChunks[0]);
                console.log("   - ✅ Vector Size: " + vector.length);
            }
        }
        pdfDoc.destroy();
        console.log("\n🚀 DRY RUN COMPLETE.");
    } catch (err) {
        console.error("\n💥 DRY RUN FAILED:", err);
    }
}

const args = process.argv.slice(2);
const r2Key = args[0] || "books/ML_AI/5/Building LLMs for Production Enhancing LLM Abilities and Reliability (Louis-François Bouchard, Louie Peters).pdf";
const title = args[1] || "Building LLMs for Production Enhancing LLM Abilities and Reliability";

testPipeline({ r2Key, title });