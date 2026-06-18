const Groq = require('groq-sdk');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { supabaseAdmin } = require('./supabase');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const FALLBACK_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'llama3-8b-8192',
  'mixtral-8x7b-32768',
  'gemma2-9b-it'
];

async function loadAIConfig() {
  try {
    const { data } = await supabaseAdmin
      .from('settings')
      .select('value')
      .eq('key', 'ai')
      .single();
    return data?.value || {};
  } catch {
    return {};
  }
}

const ai = {
  chat: async (systemPrompt, userPrompt, conversationHistory = []) => {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: userPrompt }
    ];

    const config = await loadAIConfig();
    const preferredModel = config.model || FALLBACK_MODELS[0];
    const models = [preferredModel, ...FALLBACK_MODELS.filter(m => m !== preferredModel)];
    const temperature = config.temperature ?? 0.1;
    const max_tokens = config.max_tokens || 4096;

    for (let i = 0; i < models.length; i++) {
      try {
        const completion = await groq.chat.completions.create({
          messages,
          model: models[i],
          response_format: { type: 'json_object' },
          temperature,
          max_tokens,
        });

        return JSON.parse(completion.choices[0].message.content);
      } catch (error) {
        if (error.status === 429 || (error.message && (error.message.includes('rate limit') || error.message.includes('tokens')))) {
          console.warn(`⚠️ Model ${models[i]} failed (rate/token limit). Trying next...`);
          if (i === models.length - 1) throw error; 
          continue;
        }
        console.error(`❌ AI Error on ${models[i]}:`, error.message);
        throw error;
      }
    }
  }
};

module.exports = ai;
