import mongoose from 'mongoose';
import { User } from '../models/User.js';

async function resolveUser(req) {
    const userId = req.headers['x-user-id'] || req.body?.userId;
    const userHandle = req.headers['x-user-handle'];

    if (userId && mongoose.Types.ObjectId.isValid(userId)) {
        const byId = await User.findById(userId);
        if (byId) return byId;
    }
    if (userHandle) {
        const clean = String(userHandle).toLowerCase().replace(/^@/, '');
        return User.findOne({ handle: clean });
    }
    return null;
}

export async function requireAuth(req, res, next) {
    try {
        const user = await resolveUser(req);
        if (!user) {
            return res.status(401).json({ error: 'Authentication required. Provide x-user-id header.' });
        }
        req.user = user;
        next();
    } catch (err) {
        next(err);
    }
}

export async function optionalAuth(req, res, next) {
    try {
        req.user = await resolveUser(req);
        next();
    } catch (err) {
        next(err);
    }
}