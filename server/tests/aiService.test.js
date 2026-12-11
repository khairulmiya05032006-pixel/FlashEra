const { generateText, AIError } = require('../services/aiService');
const { GoogleGenAI } = require('@google/genai');

const mockGenerateContent = jest.fn();

jest.mock('@google/genai', () => {
  return {
    GoogleGenAI: jest.fn().mockImplementation(() => ({
      models: {
        generateContent: (...args) => mockGenerateContent(...args)
      }
    }))
  };
});
jest.mock('../config/environment', () => ({
  GEMINI_API_KEY: 'test_key',
  GEMINI_MODEL: 'gemini-1.5-flash'
}));

describe('aiService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('generateText returns text on success', async () => {
    mockGenerateContent.mockResolvedValue({ text: 'mocked response' });
    const aiService = require('../services/aiService');
    const result = await aiService.generateText({ system: 'sys', prompt: 'hello' });
    expect(result).toBe('mocked response');
  });

  it('generateText throws on rate limit', async () => {
    mockGenerateContent.mockRejectedValue(new Error('429 Too Many Requests'));
    const aiService = require('../services/aiService');

    await expect(aiService.generateText({ system: 'sys', prompt: 'hello' })).rejects.toMatchObject({
      status: 429,
      message: 'Too many requests. Wait a moment.'
    });
  });

  it('generateText throws on invalid response', async () => {
    mockGenerateContent.mockResolvedValue({ somethingElse: 'hi' });
    const aiService = require('../services/aiService');

    await expect(aiService.generateText({ system: 'sys', prompt: 'hello' })).rejects.toMatchObject({
      status: 502,
      message: 'AI returned an unexpected response.'
    });
  });

  it('generateText throws on timeout', async () => {
    jest.useFakeTimers();
    mockGenerateContent.mockImplementation(() => new Promise(resolve => setTimeout(resolve, 60000)));
    const aiService = require('../services/aiService');
    
    const promise = aiService.generateText({ system: 'sys', prompt: 'hello' });
    jest.advanceTimersByTime(31000);
    
    await expect(promise).rejects.toMatchObject({
      status: 504,
      message: 'AI request timed out. Try again.'
    });
    
    jest.useRealTimers();
  });
});
