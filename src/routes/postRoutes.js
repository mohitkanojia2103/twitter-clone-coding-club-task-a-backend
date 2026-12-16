import { Router } from 'express';
import {
    getFeed,
    createPost,
    getPostThread,
    deletePost,
    toggleLike,
    toggleRepost,
    toggleBookmark,
    replyToPost,
} from '../controllers/postController.js';
import { requireAuth, optionalAuth } from '../middleware/auth.js';

const router = Router();
router.get('/feed', optionalAuth, getFeed);
router.post('/', requireAuth, createPost);
router.get('/:id', optionalAuth, getPostThread);
router.delete('/:id', requireAuth, deletePost);
router.post('/:id/like', requireAuth, toggleLike);
router.post('/:id/repost', requireAuth, toggleRepost);
router.post('/:id/bookmark', requireAuth, toggleBookmark);
router.post('/:id/reply', requireAuth, replyToPost);

export default router;