import { Router } from 'express';
import {
    searchAll,
    getTrends,
    getNotifications,
    markNotificationsRead,
} from '../controllers/exploreController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/search', requireAuth, searchAll);
router.get('/trends', requireAuth, getTrends);
router.get('/notifications', requireAuth, getNotifications);
router.put('/notifications/read', requireAuth, markNotificationsRead);

export default router;