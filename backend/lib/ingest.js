const pdfParse = require('pdf-parse');
const ai = require('./ai'); 
const { chunkText } = require('./embeddings');
const PDFJS = require('pdf-parse/lib/pdf.js/v1.10.100/build/pdf.js');

async function extractChapters(buffer) {
    let chapters = [];
    let pageTexts = [];

    try {
        const loadingTask = PDFJS.getDocument({ 
            data: new Uint8Array(buffer), 
            disableWorker: true,
            disableFontFace: true
        });
        const pdfDoc = await loadingTask.promise;
        const outline = await pdfDoc.getOutline();
        
        if (outline && outline.length > 0) {
            const excludeList = /^(index|copyright|references|dedication|cover|title page|acknowledgments|contents|frontmatter|backmatter|frontpage|notes|about the author|colophon|exercises|exercise)/i;
            let seenTitles = {};
            
            const traverseOutline = async (items, depth = 0, parentPartTitle = "") => {
                for (const item of items) {
                    if (typeof item !== 'object' || Array.isArray(item)) continue;
                    const title = item.title.trim();
                    const isPart = /^part\b/i.test(title);
                    const isExcluded = excludeList.test(title);

                    const isChapter = !isExcluded && (
                        (depth === 0 && !isPart) ||
                        (depth === 1 && parentPartTitle !== "")
                    );

                    if (isPart) {
                        if (item.items && item.items.length > 0) {
                            await traverseOutline(item.items, depth + 1, title);
                        }
                        continue;
                    }

                    if (isChapter && item.dest) {
                        let dest = item.dest;
                        if (typeof dest === 'string') dest = await pdfDoc.getDestination(dest);
                        const pageIndex = await pdfDoc.getPageIndex(dest[0]);
                        const pageNum = pageIndex + 1;

                        let fullTitle = parentPartTitle
                            ? parentPartTitle + " - " + title
                            : title;

                        if (seenTitles[fullTitle]) {
                            seenTitles[fullTitle]++;
                            fullTitle = fullTitle + " (" + seenTitles[fullTitle] + ")";
                        } else {
                            seenTitles[fullTitle] = 1;
                        }

                        console.log("   📍 Found Chapter: \"" + fullTitle + "\" at Page " + pageNum);
                        chapters.push({ title: fullTitle, pageStart: pageNum });
                    }
                }
            };

            await traverseOutline(outline, 0, "");
            chapters.sort((a, b) => a.pageStart - b.pageStart);
        }

        const looksFlat = chapters.length > 30; 
        if (chapters.length === 0 || looksFlat) {
            chapters = []; 
        }
        await pdfDoc.destroy();
    } catch (err) {
        console.error("Outline extraction failed:", err.message);
    }

    const pdfData = await pdfParse(buffer, {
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

    if (chapters.length === 0) {
        try {
            const tocContext = pdfData.text.slice(0, 10000); 
            const aiResponse = await ai.chat(
                'Return ONLY JSON: {"chapters": ["Title 1", "Title 2"]}', 
                'Identify chapter titles from TOC:\n' + tocContext
            );
            const chapterTitles = Array.isArray(aiResponse.chapters) ? aiResponse.chapters : [];
            
            let lastFoundPage = 0;
            let seenFallbackTitles = {};
            for (let title of chapterTitles) {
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
                if (foundPage !== -1) {
                    if (seenFallbackTitles[title]) {
                        seenFallbackTitles[title]++;
                        title = title + " (" + seenFallbackTitles[title] + ")";
                    } else {
                        seenFallbackTitles[title] = 1;
                    }
                    chapters.push({ title, pageStart: foundPage });
                }
            }
        } catch (err) {
            console.error("AI Fallback failed:", err.message);
        }
    }

    return { chapters, pageTexts, numPages: pdfData.numpages };
}

module.exports = { extractChapters };
