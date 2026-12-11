const { GoogleGenAI } = require('@google/genai');
const env = require('../config/environment');

let ai;
if (env.GEMINI_API_KEY && env.GEMINI_API_KEY !== 'your_gemini_api_key_here') {
  ai = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
}

const summarizeContent = async (content) => {
  if (!ai) throw new Error('Gemini API key is not configured.');
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Please summarize the following text into a clear, concise bulleted list. Do not include any conversational filler.\n\nText:\n${content}`,
  });
  return response.text;
};

const extractTasks = async (content) => {
  if (!ai) throw new Error('Gemini API key is not configured.');

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: `Extract all actionable tasks or to-dos from the following text. Output ONLY a strict JSON array of strings. Do not use markdown blocks or backticks. Example: ["Review PR", "Send email"].\n\nText:\n${content}`,
  });
  
  let text = response.text.trim();
  // Attempt to parse just in case it returns markdown blocks despite instructions
  if (text.startsWith('```json')) text = text.replace(/```json/g, '').replace(/```/g, '').trim();
  
  return JSON.parse(text);
};

module.exports = { summarizeContent, extractTasks };
