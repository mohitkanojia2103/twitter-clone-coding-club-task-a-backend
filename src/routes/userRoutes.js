import { Router } from 'express';
import {
    completeOnboarding,
    getUserByHandle,
    updateProfile,
    toggleFollow,
    listSuggestedUsers,
} from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.get('/',  requireAuth,listSuggestedUsers);
router.put('/onboarding', requireAuth, completeOnboarding);
router.put('/profile', requireAuth, updateProfile);
router.get('/:handle',  requireAuth,getUserByHandle);
router.post('/:id/follow', requireAuth, toggleFollow);

export default router;