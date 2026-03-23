import express from 'express';
import OpenAI from 'openai';
import logger from '../utils/logger.js';

const router = express.Router();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// POST /sentiment/analyze - Text-based emotion detection from chatbot interactions
router.post('/analyze', async (req, res) => {
  const { text, studentId } = req.body;

  if (!text) {
    return res.status(400).json({ error: 'Text is required' });
  }

  if (!studentId) {
    return res.status(400).json({ error: 'Student ID is required' });
  }

  const response = await openai.chat.completions.create({
    model: 'gpt-4',
    messages: [
      {
        role: 'system',
        content: `You are an emotion detection expert analyzing student sentiment from text interactions.
Analyze the emotional state and provide supportive recommendations.
Respond in JSON format with exactly these fields:
{
  "emotion": "one of: happy, sad, angry, frustrated, anxious, confused, neutral, motivated",
  "confidence": number between 0 and 1,
  "recommendation": "a supportive recommendation or action to take"
}`,
      },
      {
        role: 'user',
        content: `Analyze this student message for emotional state: "${text}"`,
      },
    ],
    temperature: 0.5,
    max_tokens: 300,
  });

  if (!response.choices || response.choices.length === 0) {
    throw new Error('No response from OpenAI API');
  }

  const responseText = response.choices[0].message.content;

  // Parse JSON response from OpenAI
  let sentimentData;
  try {
    // Extract JSON from the response (it might be wrapped in markdown code blocks)
    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    sentimentData = JSON.parse(jsonMatch[0]);
  } catch (parseError) {
    logger.error('Failed to parse OpenAI sentiment response:', responseText);
    throw new Error('Failed to parse sentiment analysis response');
  }

  // Validate response structure
  if (!sentimentData.emotion || sentimentData.confidence === undefined || !sentimentData.recommendation) {
    throw new Error('Invalid sentiment analysis response structure');
  }

  logger.info(`Sentiment analyzed for student ${studentId}: ${sentimentData.emotion} (confidence: ${sentimentData.confidence})`);

  res.json({
    emotion: sentimentData.emotion,
    confidence: sentimentData.confidence,
    recommendation: sentimentData.recommendation,
  });
});

export default router;