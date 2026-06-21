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

const qwen = new OpenAI({
  apiKey: process.env.ALIBABA_API_KEY,
  baseURL: 'https://dashscope-intl.aliyuncs.com/compatible-mode/v1',
});

const PROVIDERS = {
  qwen: {
    client: qwen,
    defaultModel: 'qwen-plus',
    fallbackModels: ['qwen-turbo', 'qwen-max'],
  },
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

const PROVIDER_ORDER = ['qwen', 'groq', 'openrouter'];
const DEFAULT_PROVIDER = 'qwen';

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

async function resolveProvider(requestedProvider, _requestedModel) {
  const config = await loadAIConfig();
  const provider = requestedProvider || config.provider || DEFAULT_PROVIDER;
  return { provider, config };
}

async function tryModels(client, messages, models, createOptions) {
  let lastError;
  for (const model of models) {
    const t0 = Date.now();
    console.log(`[AI] → ${model} sending ${messages.length} messages at ${new Date(t0).toISOString()}`);
    try {
      const completion = await client.chat.completions.create({
        messages,
        model,
        ...createOptions,
      });
      const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
      console.log(`[AI] ← ${model} replied in ${elapsed}s (${completion.choices?.[0]?.finish_reason || '?'})`);
      return { completion, model };
    } catch (error) {
      const elapsed = ((Date.now() - t0) / 1000).toFixed(2);
      lastError = error;
      console.warn(`[AI] ✗ ${model} failed after ${elapsed}s (${error.status || 'network'}), trying next...`);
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

    const { provider: providerName, config } = await resolveProvider(options.provider, options.model);
    const temperature = config.temperature ?? 0.1;
    const max_tokens = config.max_tokens || 4096;

    const makeCall = async (provider, modelList) => {
      const prov = PROVIDERS[provider];
      const opts = { temperature, max_tokens };
      if (provider === 'groq') opts.response_format = { type: 'json_object' };
      const { completion, model } = await tryModels(prov.client, messages, modelList, opts);
      return { completion, model };
    };

    function getModels(provName) {
      const info = PROVIDERS[provName];
      return [info.defaultModel, ...info.fallbackModels];
    }

    let lastError;
    const reqId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const overallT0 = Date.now();
    console.log(`[AI:${reqId}] chat request — provider:${providerName} temperature:${temperature}`);
    for (const fallbackProvider of PROVIDER_ORDER) {
      try {
        const fallbackModels = getModels(fallbackProvider);
        const { completion, model } = await makeCall(fallbackProvider, fallbackModels);
        let content;
        try {
          content = JSON.parse(completion.choices[0].message.content);
        } catch {
          content = { answer: completion.choices[0].message.content, found_in_books: false };
        }
        const totalElapsed = ((Date.now() - overallT0) / 1000).toFixed(2);
        console.log(`[AI:${reqId}] chat done — ${totalElapsed}s total, provider:${fallbackProvider} model:${model}`);
        return { content, provider: fallbackProvider, model, switched: fallbackProvider !== providerName };
      } catch (error) {
        lastError = error;
        console.warn(`[AI:${reqId}] ${fallbackProvider} failed (${error.status || 'network'}), trying next provider...`);
      }
    }
    throw lastError || new Error('All AI providers exhausted');
  },

  chatStream: async (systemPrompt, userPrompt, conversationHistory = [], options = {}) => {
    const messages = [
      { role: 'system', content: systemPrompt },
      ...conversationHistory,
      { role: 'user', content: userPrompt }
    ];

    const { provider: providerName, config } = await resolveProvider(options.provider, options.model);
    const temperature = config.temperature ?? 0.1;
    const max_tokens = config.max_tokens || 4096;

    const makeStream = async (provider, modelList) => {
      const prov = PROVIDERS[provider];
      const { completion: stream, model } = await tryModels(prov.client, messages, modelList, {
        stream: true,
        temperature,
        max_tokens,
      });
      return { stream, model };
    };

    function getModels(provName) {
      const info = PROVIDERS[provName];
      return [info.defaultModel, ...info.fallbackModels];
    }

    let lastError;
    const reqId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const overallT0 = Date.now();
    console.log(`[AI:${reqId}] chatStream request — provider:${providerName} temperature:${temperature}`);
    for (const fallbackProvider of PROVIDER_ORDER) {
      try {
        const fallbackModels = getModels(fallbackProvider);
        const { stream, model } = await makeStream(fallbackProvider, fallbackModels);
        const totalElapsed = ((Date.now() - overallT0) / 1000).toFixed(2);
        console.log(`[AI:${reqId}] chatStream started — ${totalElapsed}s to first byte, provider:${fallbackProvider} model:${model}`);
        return { stream, provider: fallbackProvider, model, switched: fallbackProvider !== providerName };
      } catch (error) {
        lastError = error;
        console.warn(`[AI:${reqId}] ${fallbackProvider} stream failed (${error.status || 'network'}), trying next provider...`);
      }
    }
    throw lastError || new Error('All AI providers exhausted');
  }
};

module.exports = ai;
