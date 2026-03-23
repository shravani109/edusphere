import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: 'C:/Users/LAB307/Desktop/finalproj/apps/api/.env' });
import express from 'express';
import OpenAI from 'openai';
import logger from '../utils/logger.js';

const router = express.Router();

// Initialize OpenAI client only if API key exists
let openai = null;
let openaiAvailable = false;

if (process.env.OPENAI_API_KEY) {
  openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  openaiAvailable = true;
  logger.info('OpenAI client initialized successfully');
} else {
  logger.warn('OPENAI_API_KEY not found in environment variables. AI endpoints will return 503 Service Unavailable.');
}

// POST /ai/ask-doubt - Educational doubt resolution using GPT-4
router.post('/ask-doubt', async (req, res) => {
  if (!openaiAvailable) {
    return res.status(503).json({
      status: 'unavailable',
      message: 'AI service is being configured. Please try again later.',
    });
  }

  const { question, context, studentId } = req.body;

  if (!question) {
    return res.status(400).json({ error: 'Question is required' });
  }

  if (!studentId) {
    return res.status(400).json({ error: 'Student ID is required' });
  }

  const systemPrompt = `You are an empathetic educational assistant helping students understand concepts. 
${context ? `Context: ${context}` : ''}
Provide clear, encouraging explanations. Be supportive and patient.`;

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: systemPrompt,
      },
      {
        role: 'user',
        content: question,
      },
    ],
    temperature: 0.7,
    max_tokens: 1000,
  });

  if (!response.choices || response.choices.length === 0) {
    throw new Error('No response from OpenAI API');
  }

  const educationalResponse = response.choices[0].message.content;

  // Simple emotion detection based on question keywords
  const emotionKeywords = {
    confused: ['confused', 'don\'t understand', 'unclear', 'lost', 'stuck'],
    frustrated: ['frustrated', 'annoyed', 'angry', 'fed up', 'tired'],
    anxious: ['worried', 'anxious', 'nervous', 'scared', 'afraid'],
    curious: ['curious', 'interested', 'want to know', 'how', 'why'],
  };

  let emotionDetected = null;
  const lowerQuestion = question.toLowerCase();

  for (const [emotion, keywords] of Object.entries(emotionKeywords)) {
    if (keywords.some(keyword => lowerQuestion.includes(keyword))) {
      emotionDetected = emotion;
      break;
    }
  }

  logger.info(`Doubt resolved for student ${studentId}. Emotion detected: ${emotionDetected}`);

  res.json({
    response: educationalResponse,
    emotionDetected,
  });
});

export default router;