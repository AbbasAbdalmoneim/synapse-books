const express = require('express');
const { embed } = require('../lib/embeddings');
const { client, COLLECTIONS, getQdrantClient } = require('../lib/qdrant');
const ai = require('../lib/ai');
const { supabaseAdmin } = require('../lib/supabase');
const { authenticate } = require('../middleware/authenticate');
const { checkDailyQuestCompletion } = require('../lib/quest');
const router = express.Router();

function normalizeQuestion(q) {
  return q.toLowerCase().trim().replace(/[^\w\s]/g, '').replace(/\s+/g, ' ');
}

router.get('/history/:bookId', authenticate, async (req, res) => {
  try {
    const { bookId } = req.params;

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

router.delete('/history/:bookId', authenticate, async (req, res) => {
  try {
    const { bookId } = req.params;

    const { data: session } = await supabaseAdmin
      .from('chat_sessions')
      .select('id')
      .eq('user_id', req.user.id)
      .eq('book_id', bookId)
      .order('started_at', { ascending: false })
      .limit(1)
      .single();

    if (!session) return res.json({ status: 'success' });

    await supabaseAdmin
      .from('chat_messages')
      .delete()
      .eq('session_id', session.id);

    await supabaseAdmin
      .from('chat_sessions')
      .delete()
      .eq('id', session.id);

    res.json({ status: 'success' });
  } catch (err) {
    console.error('Clear chat history error:', err.message);
    res.status(500).json({ error: 'Failed to clear history' });
  }
});

router.post('/', authenticate, async (req, res) => {
    try {
        const { message, bookId, chapterId, bookTitle, chapterTitle, stream, provider, model } = req.body;

        if (!message) {
            return res.status(400).json({ error: "Message is required" });
        }

        console.log(`\n🤖 Synapse AI processing: "${message}"`);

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

        await supabaseAdmin.from('chat_messages').insert({
            session_id: sessionId,
            role: 'user',
            content: message
        });

        const normalized = normalizeQuestion(message);
        const { data: cachedMessages } = await supabaseAdmin
            .from('chat_messages')
            .select('content, session_id, created_at')
            .eq('role', 'user')
            .order('created_at', { ascending: false })
            .limit(200);

        let cachedAnswer = null;
        if (cachedMessages) {
            for (const cm of cachedMessages) {
                if (cm.session_id === sessionId) continue;
                if (normalizeQuestion(cm.content) === normalized) {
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

        if (cachedAnswer) {
            await checkDailyQuestCompletion(req.user.id, 'chat_session', 1);
            return res.json({
                status: "success",
                answer: cachedAnswer,
                found_in_books: true,
                cached: true,
                provider: null,
                switched: false
            });
        }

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
        const foundInBooks = searchResults.length > 0 && searchResults.some(r => r.payload?.text);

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

        const systemPrompt = `
        You are 'Synapse AI', a professional polyglot educational assistant.

        INSTRUCTIONS:
        1. Respond in the SAME LANGUAGE as the user's message (Arabic or English).
        2. Base your answer ONLY on the provided context from textbooks.
        3. If the context is helpful, be detailed and academic.
        4. If the answer isn't in the context, mention that based on the books you can't find it, then give a general answer.
        5. ${stream
            ? "Respond naturally in plain text — do NOT use JSON format."
            : 'Return the output in a valid JSON format with the following keys: "answer": (The explanation), "found_in_books": (boolean)'
          }

        CURRENT BOOK CONTEXT:
        Book Title: ${bookTitle || "Unknown"}
        Chapter Title: ${chapterTitle || "Unknown"}

        CONTEXT FROM BOOKS:
        ${context || "No context available."}
        `;

        if (stream) {
            res.setHeader('Content-Type', 'text/event-stream');
            res.setHeader('Cache-Control', 'no-cache');
            res.setHeader('Connection', 'keep-alive');
            res.setHeader('X-Accel-Buffering', 'no');

            try {
                const result = await ai.chatStream(systemPrompt, message, conversationHistory, { provider, model });
                console.log(`🤖 ${result.provider}/${result.model || 'unknown'} → "${message.slice(0, 60)}..."`);
                const aiStream = result.stream;
                let fullAnswer = '';

                if (result.switched) {
                    res.write(`data: ${JSON.stringify({ type: 'provider_switched', provider: result.provider })}\n\n`);
                }

                for await (const chunk of aiStream) {
                    const content = chunk.choices[0]?.delta?.content || '';
                    if (content) {
                        fullAnswer += content;
                        res.write(`data: ${JSON.stringify({ type: 'token', content })}\n\n`);
                    }
                }

                await supabaseAdmin.from('chat_messages').insert({
                    session_id: sessionId,
                    role: 'assistant',
                    content: fullAnswer
                });

                await checkDailyQuestCompletion(req.user.id, 'chat_session', 1);

                res.write(`data: ${JSON.stringify({
                    type: 'done',
                    found_in_books: foundInBooks,
                    provider: result.provider,
                    switched: result.switched
                })}\n\n`);
                res.end();
            } catch (err) {
                console.error("💥 Streaming error:", err.message);
                res.write(`data: ${JSON.stringify({ type: 'error', message: "Something went wrong. Please try again." })}\n\n`);
                res.end();
            }
        } else {
            try {
                const result = await ai.chat(systemPrompt, message, conversationHistory, { provider, model });
                console.log(`🤖 ${result.provider}/${result.model || 'unknown'} → "${message.slice(0, 60)}..."`);
                const parsedResponse = result.content;
                const answer = parsedResponse.answer || (typeof parsedResponse === 'string' ? parsedResponse : '');
                const found = parsedResponse.found_in_books || false;

                await supabaseAdmin.from('chat_messages').insert({
                    session_id: sessionId,
                    role: 'assistant',
                    content: answer
                });

                await checkDailyQuestCompletion(req.user.id, 'chat_session', 1);

                res.json({
                    status: "success",
                    answer,
                    found_in_books: found,
                    cached: false,
                    provider: result.provider,
                    switched: result.switched
                });
            } catch (err) {
                console.error("💥 Chatbot Error:", err.message);
                res.status(500).json({
                    status: "error",
                    message: "Something went wrong. Please try again."
                });
            }
        }

    } catch (err) {
        console.error("💥 Chatbot Error:", err.message);
        res.status(500).json({ 
            status: "error", 
            message: "Something went wrong. Please try again." 
        });
    }
});

module.exports = router;
