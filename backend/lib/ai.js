const Groq = require('groq-sdk');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const MODELS = [
  'llama-3.3-70b-versatile',
  'llama3-8b-8192',
  'mixtral-8x7b-32768',
  'gemma2-9b-it'
];

const ai = {
  chat: async (systemPrompt, userPrompt, conversationHistory = []) => {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: userPrompt }
    ];

    for (let i = 0; i < MODELS.length; i++) {
      try {
        const completion = await groq.chat.completions.create({
          messages,
          model: MODELS[i],
          response_format: { type: 'json_object' },
          temperature: 0.1,
          max_tokens: 4096,
        });

        return JSON.parse(completion.choices[0].message.content);
      } catch (error) {
        if (error.status === 429 || (error.message && (error.message.includes('rate limit') || error.message.includes('tokens')))) {
          console.warn(`⚠️ Model ${MODELS[i]} failed (rate/token limit). Trying next...`);
          if (i === MODELS.length - 1) throw error; 
          continue;
        }
        console.error(`❌ AI Error on ${MODELS[i]}:`, error.message);
        throw error;
      }
    }
  }
};

module.exports = ai;
