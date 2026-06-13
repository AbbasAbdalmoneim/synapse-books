const Groq = require('groq-sdk');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const ai = {
  chat: async (systemPrompt, userPrompt, conversationHistory = []) => {
    try {
      const messages = [
        { role: 'system', content: systemPrompt },
        ...conversationHistory,
        { role: 'user', content: userPrompt }
      ];

      const completion = await groq.chat.completions.create({
        messages,
        model: 'llama-3.3-70b-versatile',
        response_format: { type: 'json_object' },
        temperature: 0.1,
        max_tokens: 4096,
      });

      return JSON.parse(completion.choices[0].message.content);
    } catch (error) {
      console.error("❌ AI Error:", error.message);
      throw error;
    }
  }
};

module.exports = ai;
