import 'dotenv/config';
import express from 'express';
import PocketBase from 'pocketbase';
import logger from '../utils/logger.js';

const router = express.Router();
const pb = new PocketBase(process.env.POCKETBASE_URL);

// POST /notifications/send - Send real-time notifications
router.post('/send', async (req, res) => {
  const { userId, type, title, content, relatedId } = req.body;

  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  if (!type) {
    return res.status(400).json({ error: 'Notification type is required' });
  }

  if (!title) {
    return res.status(400).json({ error: 'Title is required' });
  }

  if (!content) {
    return res.status(400).json({ error: 'Content is required' });
  }

  // Create notification record in PocketBase
  const notificationRecord = await pb.collection('notifications').create({
    userId,
    type,
    title,
    content,
    relatedId: relatedId || null,
    isRead: false,
    createdAt: new Date().toISOString(),
  });

  if (!notificationRecord || !notificationRecord.id) {
    throw new Error('Failed to create notification record');
  }

  logger.info(`Notification sent to user ${userId}: ${title}`);

  res.json({
    success: true,
    notificationId: notificationRecord.id,
  });
});

// GET /notifications/:userId - Get user notifications
router.get('/:userId', async (req, res) => {
  const { userId } = req.params;

  if (!userId) {
    return res.status(400).json({ error: 'User ID is required' });
  }

  const notifications = await pb.collection('notifications').getFullList({
    filter: `userId = "${userId}"`,
    sort: '-createdAt',
  });

  res.json({
    notifications,
    count: notifications.length,
  });
});

// PATCH /notifications/:notificationId/read - Mark notification as read
router.patch('/:notificationId/read', async (req, res) => {
  const { notificationId } = req.params;

  if (!notificationId) {
    return res.status(400).json({ error: 'Notification ID is required' });
  }

  const updatedNotification = await pb.collection('notifications').update(notificationId, {
    isRead: true,
  });

  logger.info(`Notification ${notificationId} marked as read`);

  res.json({
    success: true,
    notification: updatedNotification,
  });
});

export default router;