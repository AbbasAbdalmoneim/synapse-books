const express = require('express');
const { embed } = require('../lib/embeddings');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');
const ai = require('../lib/ai');
const { supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');
const { checkDailyQuestCompletion } = require('../lib/quest');
const router = express.Router();

// Normalize question for cache matching
function normalizeQuestion(q) {
  return q.toLowerCase().trim().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ');
}

// ── GET /api/chat/history/:bookId ────────────────────────────
// Load chat history for a user + book
router.get('/history/:bookId', authenticate, async (req, res) => {
  try {
    const { bookId } = req.params;

    // Find existing session
    const { data: session } = await supabaseAdmin
      .from('chat_sessions')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('book_id', bookId)
      .order('started_at', { ascending: false })
      .limit(1)
      .single();

    if (!session) return res.json({ messages: [] });

    const { data: messages } = await supabaseAdmin
      .from('chat_messages')
      .select('role, content, created_at')
      .eq('session_id', session.id)
      .order('created_at', { ascending: true });

    res.json({ messages: messages || [], sessionId: session.id });
  } catch (err) {
    console.error('Chat history error:', err.message);
    res.json({ messages: [] });
  }
});

// ── POST /api/chat ───────────────────────────────────────────
router.post('/', authenticate, async (req, res) => {
    try {
        const { message, bookId, chapterId, bookTitle, chapterTitle } = req.body;

        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        console.log(`\n🤖 Synapse AI processing: "${message}"`);

        // 1. Get or create session
        let sessionId;
        const { data: existingSession } = await supabaseAdmin
            .from('chat_sessions')
            .select('id')
            .eq('user_id', req.user.id)
            .eq('book_id', bookId)
            .order('started_at', { ascending: false })
            .limit(1)
            .single();

        if (existingSession) {
            sessionId = existingSession.id;
        } else {
            const { data: newSession } = await supabaseAdmin
                .from('chat_sessions')
                .insert({
                    user_id: req.user.id,
                    book_id: bookId,
                    chapter_id: chapterId || null,
                    page_context: null
                })
                .select('id')
                .single();
            sessionId = newSession.id;
        }

        // 2. Save user message
        await supabaseAdmin.from('chat_messages').insert({
            session_id: sessionId,
            role: 'user',
            content: message
        });

        // 3. Check cache — look for same normalized question on same book
        const normalized = normalizeQuestion(message);
        const { data: cachedMessages } = await supabaseAdmin
            .from('chat_messages')
            .select('content, session_id')
            .eq('role', 'user')
            .order('created_at', { ascending: false })
            .limit(200);

        let cachedAnswer = null;
        if (cachedMessages) {
            for (const cm of cachedMessages) {
                if (cm.session_id === sessionId) continue; // skip current session
                if (normalizeQuestion(cm.content) === normalized) {
                    // Found matching question — get the assistant reply that followed
                    const { data: sessionForBook } = await supabaseAdmin
                        .from('chat_sessions')
                        .select('book_id')
                        .eq('id', cm.session_id)
                        .single();

                    if (sessionForBook && sessionForBook.book_id === bookId) {
                        const { data: reply } = await supabaseAdmin
                            .from('chat_messages')
                            .select('content')
                            .eq('session_id', cm.session_id)
                            .eq('role', 'assistant')
                            .gt('created_at', cm.created_at || '1970-01-01')
                            .order('created_at', { ascending: true })
                            .limit(1)
                            .single();

                        if (reply) {
                            cachedAnswer = reply.content;
                            console.log('✅ Cache hit! Returning saved answer.');
                            break;
                        }
                    }
                }
            }
        }

        let answer;
        let foundInBooks = false;

        if (cachedAnswer) {
            answer = cachedAnswer;
            foundInBooks = true;
        } else {
            // 4. Search Qdrant for context
            const queryVector = await embed(message);
            await getQdrantClient();
            
            const filterConditions = [];
            if (bookId) filterConditions.push({ key: "book_id", match: { value: bookId } });
            if (chapterId) filterConditions.push({ key: "chapter_id", match: { value: chapterId } });
            const filter = filterConditions.length > 0 ? { must: filterConditions } : undefined;

            const searchResults = await client.search(COLLECTIONS.BOOK_CHUNKS, {
                vector: queryVector,
                limit: 3,
                filter: filter,
                with_payload: true
            });

            const context = searchResults.map(r => r.payload.text).join("\n\n");

            // 5. Fetch last 5 messages for conversation context
            const { data: recentMessages } = await supabaseAdmin
                .from('chat_messages')
                .select('role, content')
                .eq('session_id', sessionId)
                .order('created_at', { ascending: false })
                .limit(10);

            const conversationHistory = (recentMessages || []).reverse().map(m => ({
                role: m.role === 'assistant' ? 'assistant' : 'user',
                content: m.content
            }));

            // 6. Build system prompt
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

            // 7. Call LLM with conversation history
            const aiResponse = await ai.chat(systemPrompt, message, conversationHistory);

            let parsedResponse;
            try {
                parsedResponse = typeof aiResponse === 'string' ? JSON.parse(aiResponse) : aiResponse;
            } catch (parseErr) {
                console.error("⚠️ AI didn't return valid JSON, fixing...");
                parsedResponse = { answer: aiResponse, found_in_books: false };
            }

            answer = parsedResponse.answer;
            foundInBooks = parsedResponse.found_in_books || false;
        }

        // 8. Save assistant message
        await supabaseAdmin.from('chat_messages').insert({
            session_id: sessionId,
            role: 'assistant',
            content: answer
        });

        await checkDailyQuestCompletion(req.user.id, 'chat_session', 1);

        res.json({
            status: "success",
            answer,
            found_in_books: foundInBooks,
            cached: !!cachedAnswer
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