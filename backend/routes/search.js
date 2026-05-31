const express = require('express');
const { supabase } = require('../lib/supabase');
const { embed } = require('../lib/embeddings');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');
const ai = require('../lib/ai'); 
const router = express.Router();

/**
 * وظيفة اختيارية لتنظيف أولي سريع بالـ Regex قبل إرسال النص للـ AI
 */
function preClean(text) {
    if (!text) return "";
    return text.replace(/\s+/g, ' ').trim();
}

router.get('/', async (req, res) => {
    try {
        const { q, limit = 3 } = req.query;

        if (!q) {
            return res.status(400).json({ 
                status: "error", 
                message: "Query parameter 'q' is required" 
            });
        }

        console.log(`\n🔍 Searching & Refining: "${q}"`);

        // 1. تحويل السؤال إلى Vector
        const queryVector = await embed(q);

        // 2. الاتصال بـ Qdrant وجلب النتائج
        await getQdrantClient();
        const results = await client.search(COLLECTIONS.BOOK_CHUNKS, {
            vector: queryVector,
            limit: parseInt(limit),
            with_payload: true
        });

        if (!results || results.length === 0) {
            return res.json({ status: "success", query: q, count: 0, results: [] });
        }

        // 3. تجهيز مصفوفة النتائج الأولية واستخراج IDs الكتب
        let matches = results.map((point) => ({
            rawText: preClean(point.payload.text),
            book_id: point.payload.book_id,
            chapter: point.payload.chapter_title || "General Content",
            page: point.payload.page_start || 0,
            score: point.score.toFixed(3),
            rawScore: point.score
        }));

        // Deduplicate by book_id to only return relevant books (highest score first)
        const uniqueMatchesMap = new Map();
        matches.forEach(m => {
            if (!uniqueMatchesMap.has(m.book_id) || uniqueMatchesMap.get(m.book_id).rawScore < m.rawScore) {
                uniqueMatchesMap.set(m.book_id, m);
            }
        });
        matches = Array.from(uniqueMatchesMap.values()).sort((a, b) => b.rawScore - a.rawScore);

        const bookIds = matches.map(m => m.book_id);

        // 4. جلب بيانات الكتب من Supabase (طلب واحد لجميع الكتب)
        const { data: books, error: fetchErr } = await supabase
            .from('books')
            .select('id, title, author')
            .in('id', bookIds);

        if (fetchErr) console.error("⚠️ Supabase Fetch Error:", fetchErr.message);

        // 5. استخدام AI لتنظيف النصوص وفك الكلمات الملتصقة (Refinement)
        // نستخدم Promise.all لمعالجتها بالتوازي لسرعة الأداء
        const refinedResults = await Promise.all(matches.map(async (m) => {
            const bookInfo = books ? books.find(b => b.id === m.book_id) : null;
            
            try {
                // طلب التنظيف من AI مع ذكر كلمة JSON لتجنب خطأ 400
                const aiResponse = await ai.chat(
                    "You are a text processing expert. Your task is to fix spacing and typos in the provided PDF text. Return the output in JSON format with the key 'cleanedText'.",
                    `Clean this text: ${m.rawText}`
                );

                // التأكد من تحليل النتيجة سواء كانت String أو Object
                const parsed = typeof aiResponse === 'string' ? JSON.parse(aiResponse) : aiResponse;
                
                return {
                    book_id: m.book_id,
                    text: parsed.cleanedText || m.rawText,
                    book_title: bookInfo ? bookInfo.title : "Unknown Book",
                    author: bookInfo ? bookInfo.author : "Unknown Author",
                    chapter: m.chapter,
                    page: m.page,
                    score: m.score
                };
            } catch (err) {
                console.error("⚠️ AI Refinement failed for a result, using raw text.");
                return {
                    book_id: m.book_id,
                    text: m.rawText,
                    book_title: bookInfo ? bookInfo.title : "Unknown Book",
                    author: bookInfo ? bookInfo.author : "Unknown Author",
                    chapter: m.chapter,
                    page: m.page,
                    score: m.score
                };
            }
        }));

        // 6. الإرسال النهائي
        res.json({
            status: "success",
            query: q,
            count: refinedResults.length,
            results: refinedResults
        });

    } catch (err) { 
        console.error("💥 Search Error:", err.stack);
        res.status(500).json({ 
            status: "error", 
            message: "Internal Server Error",
            details: err.message 
        }); 
    }
});

module.exports = router;