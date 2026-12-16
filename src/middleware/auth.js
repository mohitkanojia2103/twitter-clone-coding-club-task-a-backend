import { mockData } from '../data/mockData.js';

function resolveUser(req) {
    const userId = req.headers['x-user-id'] || req.body?.userId;
    const userHandle = req.headers['x-user-handle'];

    if (userId) {
        return mockData.users.find((u) => u.id === userId) || null;
    }
    if (userHandle) {
        const clean = String(userHandle).toLowerCase().replace(/^@/, '');
        return mockData.users.find((u) => u.handle.toLowerCase() === clean) || null;
    }
    return null;
}

export function requireAuth(req, res, next) {
    const user = resolveUser(req);
    if (!user) {
        return res.status(401).json({ error: 'Authentication required. Provide x-user-id header.' });
    }
    req.user = user;
    next();
}

export function optionalAuth(req, res, next) {
    req.user = resolveUser(req);
    next();
}