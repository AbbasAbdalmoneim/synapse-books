const Groq = require('groq-sdk');
const OpenAI = require('openai');
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../.env') });
const { supabaseAdmin } = require('./supabase');

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const openai = new OpenAI({
  apiKey: process.env.OPEN_ROUTER_API_KEY,
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': 'https://synapse.app',
    'X-Title': 'Synapse',
  },
});

const PROVIDERS = {
  groq: {
    client: groq,
    defaultModel: 'llama-3.3-70b-versatile',
    fallbackModels: ['llama-3.1-8b-instant', 'mixtral-8x7b-32768', 'gemma2-9b-it'],
  },
  openrouter: {
    client: openai,
    defaultModel: 'openrouter/free',
    fallbackModels: [],
  },
};

const DEFAULT_PROVIDER = 'groq';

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

async function resolveProvider(requestedProvider, requestedModel) {
  const config = await loadAIConfig();
  const provider = requestedProvider || config.provider || DEFAULT_PROVIDER;
  const info = PROVIDERS[provider];
  const primaryModel = requestedModel || config.model || info.defaultModel;
  const models = [primaryModel, ...info.fallbackModels];
  return { provider, models, config };
}

async function tryModels(client, messages, models, createOptions) {
  let lastError;
  for (const model of models) {
    try {
      const completion = await client.chat.completions.create({
        messages,
        model,
        ...createOptions,
      });
      return completion;
    } catch (error) {
      lastError = error;
      console.warn(`Model ${model} failed (${error.status || 'network'}), trying next...`);
    }
  }
  throw lastError || new Error('All models exhausted');
}

const ai = {
  chat: async (systemPrompt, userPrompt, conversationHistory = [], options = {}) => {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: userPrompt }
    ];

    const { provider: providerName, models, config } = await resolveProvider(options.provider, options.model);
    const { client } = PROVIDERS[providerName];
    const temperature = config.temperature ?? 0.1;
    const max_tokens = config.max_tokens || 4096;

    const makeCall = async (provider, modelList) => {
      const prov = PROVIDERS[provider];
      const opts = { temperature, max_tokens };
      if (provider === 'groq') opts.response_format = { type: 'json_object' };
      const completion = await tryModels(prov.client, messages, modelList, opts);
      return completion;
    };

    try {
      const completion = await makeCall(providerName, models);
      let content;
      try {
        content = JSON.parse(completion.choices[0].message.content);
      } catch (e) {
        content = { answer: completion.choices[0].message.content, found_in_books: false };
      }
      return { content, provider: providerName, switched: false };
    } catch (error) {
      const fallbackProvider = providerName === 'groq' ? 'openrouter' : 'groq';
      console.warn(`${providerName} failed, falling back to ${fallbackProvider}`);
      const fallbackInfo = PROVIDERS[fallbackProvider];
      const fallbackModels = [fallbackInfo.defaultModel, ...fallbackInfo.fallbackModels];

      try {
        const completion = await makeCall(fallbackProvider, fallbackModels);
        let content;
        try {
          content = JSON.parse(completion.choices[0].message.content);
        } catch (e) {
          content = { answer: completion.choices[0].message.content, found_in_books: false };
        }
        return { content, provider: fallbackProvider, switched: true };
      } catch (fallbackError) {
        console.error(`AI Error (both providers exhausted):`, fallbackError.message);
        throw fallbackError;
      }
    }
  },

  chatStream: async (systemPrompt, userPrompt, conversationHistory = [], options = {}) => {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: userPrompt }
    ];

    const { provider: providerName, models, config } = await resolveProvider(options.provider, options.model);
    const { client } = PROVIDERS[providerName];
    const temperature = config.temperature ?? 0.1;
    const max_tokens = config.max_tokens || 4096;

    const makeStream = async (provider, modelList) => {
      const prov = PROVIDERS[provider];
      const stream = await tryModels(prov.client, messages, modelList, {
        stream: true,
        temperature,
        max_tokens,
      });
      return stream;
    };

    try {
      const stream = await makeStream(providerName, models);
      return { stream, provider: providerName, switched: false };
    } catch (error) {
      const fallbackProvider = providerName === 'groq' ? 'openrouter' : 'groq';
      console.warn(`${providerName} stream failed, falling back to ${fallbackProvider}`);
      const fallbackInfo = PROVIDERS[fallbackProvider];
      const fallbackModels = [fallbackInfo.defaultModel, ...fallbackInfo.fallbackModels];

      const stream = await makeStream(fallbackProvider, fallbackModels);
      return { stream, provider: fallbackProvider, switched: true };
    }
  }
};

module.exports = ai;
