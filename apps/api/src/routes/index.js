import { Router } from 'express';
import healthCheck from './health-check.js';
import aiRouter from './ai.js';
import emotionRouter from './emotion.js';
import sentimentRouter from './sentiment.js';
import notificationsRouter from './notifications.js';

const router = Router();

export default () => {
    router.get('/health', healthCheck);
    router.use('/ai', aiRouter);
    router.use('/emotion', emotionRouter);
    router.use('/sentiment', sentimentRouter);
    router.use('/notifications', notificationsRouter);

    return router;
};