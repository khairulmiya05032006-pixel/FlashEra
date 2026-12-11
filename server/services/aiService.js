const { GoogleGenAI } = require('@google/genai');
const env = require('../config/environment');

let ai;
if (env.GEMINI_API_KEY && env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
  ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
}

class AIError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

/**
 * Centralized Gemini text generation wrapper.
 */
const generateText = async ({ system, prompt, maxTokens = 1024, temperature = 0.7 }) => {
  if (!ai) {
    throw new AIError(503, 'AI is not configured');
  }

  if (!prompt || typeof prompt !== 'string') {
    throw new AIError(400, 'Nothing to process.');
  }

  if (prompt.length > 20000) {
    throw new AIError(400, 'Input too long. Max 20,000 characters.');
  }

  const modelName = env.GEMINI_MODEL || 'gemini-1.5-flash';

  const timeoutPromise = new Promise((_, reject) =>
    setTimeout(() => reject(new AIError(504, 'AI request timed out. Try again.')), 30000)
  );

  const fetchPromise = async () => {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: prompt,
        config: {
          systemInstruction: system,
          maxOutputTokens: maxTokens,
          temperature: temperature,
        }
      });

      if (!response || !response.text) {
        throw new AIError(502, 'AI returned an unexpected response.');
      }

      return response.text;
    } catch (error) {
      if (error instanceof AIError) throw error;
      
      const msg = error.message?.toLowerCase() || '';
      if (error.status === 429 || msg.includes('429') || msg.includes('quota') || msg.includes('rate limit')) {
        throw new AIError(429, 'You have exceeded your AI quota. Please try again later.');
      }
      throw new AIError(502, 'AI returned an unexpected response.');
    }
  };

  return Promise.race([fetchPromise(), timeoutPromise]);
};

/**
 * Streams Gemini text generation.
 * Yields chunks of text.
 */
const streamText = async function* ({ system, messages, temperature = 0.7 }) {
  if (!ai) {
    throw new AIError(503, 'AI is not configured');
  }
  
  const modelName = env.GEMINI_MODEL || 'gemini-1.5-flash';
  
  try {
    const stream = await ai.models.generateContentStream({
      model: modelName,
      contents: messages,
      config: {
        systemInstruction: system,
        temperature: temperature,
      }
    });

    for await (const chunk of stream) {
      if (chunk.text) {
        yield chunk.text;
      }
    }
  } catch (error) {
    console.error('[AI Stream Error]:', error.message ? (error.message.length > 200 ? error.message.substring(0, 200) + '...' : error.message) : error);
    if (error.status === 429 || error.message?.toLowerCase().includes('429') || error.message?.toLowerCase().includes('quota') || error.message?.toLowerCase().includes('rate limit')) {
      throw new AIError(429, 'You have exceeded your AI quota. Please try again later.');
    }
    throw new AIError(502, 'AI returned an unexpected response.');
  }
};

module.exports = { generateText, streamText, AIError };





