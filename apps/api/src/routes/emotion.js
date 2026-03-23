import 'dotenv/config';
import express from 'express';
import { GoogleGenAI } from '@google/genai';
import logger from '../utils/logger.js';

const router = express.Router();
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

// POST /emotion/detect - Facial emotion detection using Gemini vision
router.post('/detect', async (req, res) => {
  const { imageBase64, mimeType } = req.body;

  if (!imageBase64) {
    return res.status(400).json({ error: 'Image base64 data is required' });
  }

  const imageMimeType = mimeType || 'image/jpeg';

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      {
        text: `Analyze the facial expression in this image and detect the emotion. 
Respond in JSON format with exactly these fields:
{
  "emotion": "one of: happy, sad, angry, surprised, fearful, disgusted, neutral, confused",
  "confidence": number between 0 and 1,
  "suggestions": ["array", "of", "supportive", "suggestions"]
}

Be concise and supportive in suggestions.`,
      },
      {
        inlineData: {
          mimeType: imageMimeType,
          data: imageBase64,
        },
      },
    ],
  });

  if (!response.candidates || response.candidates.length === 0) {
    throw new Error('No response from Gemini API');
  }

  const content = response.candidates[0].content;
  if (!content || !content.parts || content.parts.length === 0) {
    throw new Error('Invalid response format from Gemini API');
  }

  const textPart = content.parts.find(part => part.text);
  if (!textPart || !textPart.text) {
    throw new Error('No text response from Gemini API');
  }

  // Parse JSON response from Gemini
  let emotionData;
  try {
    // Extract JSON from the response (it might be wrapped in markdown code blocks)
    const jsonMatch = textPart.text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('No JSON found in response');
    }
    emotionData = JSON.parse(jsonMatch[0]);
  } catch (parseError) {
    logger.error('Failed to parse Gemini response:', textPart.text);
    throw new Error('Failed to parse emotion detection response');
  }

  // Validate response structure
  if (!emotionData.emotion || emotionData.confidence === undefined || !Array.isArray(emotionData.suggestions)) {
    throw new Error('Invalid emotion detection response structure');
  }

  logger.info(`Emotion detected: ${emotionData.emotion} with confidence ${emotionData.confidence}`);

  res.json({
    emotion: emotionData.emotion,
    confidence: emotionData.confidence,
    suggestions: emotionData.suggestions,
  });
});

export default router;