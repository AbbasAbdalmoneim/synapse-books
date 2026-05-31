const express = require('express');
const { embed } = require('../lib/embeddings');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');
const ai = require('../lib/ai');
const router = express.Router();

router.post('/', async (req, res) => {
    try {
        const { message, bookId, chapterId, bookTitle, chapterTitle } = req.body;

        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        console.log(`\n🤖 Synapse AI processing: "${message}"`);

        // 1. البحث في Qdrant لجلب السياق من الكتب
        const queryVector = await embed(message);
        await getQdrantClient();
        
        const filterConditions = [];
        if (bookId) {
            filterConditions.push({ key: "book_id", match: { value: bookId } });
        }
        if (chapterId) {
            filterConditions.push({ key: "chapter_id", match: { value: chapterId } });
        }
        const filter = filterConditions.length > 0 ? { must: filterConditions } : undefined;

        const searchResults = await client.search(COLLECTIONS.BOOK_CHUNKS, {
            vector: queryVector,
            limit: 3,
            filter: filter,
            with_payload: true
        });

        const context = searchResults.map(r => r.payload.text).join("\n\n");

        // 2. تحديث الـ System Prompt ليكون مرناً لغوياً
        const systemPrompt = `
        You are 'Synapse AI', a professional polyglot educational assistant.
        
        INSTRUCTIONS:
        1. Respond in the SAME LANGUAGE as the user's message (Arabic or English).
        2. Base your answer ONLY on the provided context from textbooks.
        3. If the context is helpful, be detailed and academic.
        4. If the answer isn't in the context, mention that based on the books you can't find it, then give a general answer.
        5. Return the output in a valid JSON format with the following keys:
           "answer": (The explanation in the user's language),
           "found_in_books": (boolean)

        CURRENT BOOK CONTEXT:
        Book Title: ${bookTitle || "Unknown"}
        Chapter Title: ${chapterTitle || "Unknown"}

        CONTEXT FROM BOOKS:
        ${context || "No context available."}
        `;

        // 3. طلب الإجابة من Groq AI
        const aiResponse = await ai.chat(systemPrompt, message);

        // 4. معالجة النتيجة والتأكد من أنها JSON سليم
        let parsedResponse;
        try {
            parsedResponse = typeof aiResponse === 'string' ? JSON.parse(aiResponse) : aiResponse;
        } catch (parseErr) {
            console.error("⚠️ AI didn't return valid JSON, fixing...");
            parsedResponse = { answer: aiResponse, found_in_books: false };
        }

        res.json({
            status: "success",
            ...parsedResponse,
            sourcesCount: searchResults.length
        });

    } catch (err) {
        console.error("💥 Chatbot Error:", err.message);
        res.status(500).json({ 
            status: "error", 
            message: "Something went wrong. Please try again." 
        });
    }
});

module.exports = router;