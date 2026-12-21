import { User } from '../models/User.js';
import { Post } from '../models/Post.js';
import { Notification } from '../models/Notification.js';
import { sanitizeUser, hydratePost, hydratePosts } from '../utils/formatters.js';
import { cacheGet, cacheSet } from '../services/redisService.js';

export async function searchAll(req, res) {
    try {
        const q = (req.query.q || '').trim();
        const cleanHandle = q.replace(/^@/, '');
        const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const escapedHandle = cleanHandle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

        const userFilter = q
            ? {
                $or: [
                    { name: { $regex: escapedHandle, $options: 'i' } },
                    { handle: { $regex: escapedHandle, $options: 'i' } },
                    { bio: { $regex: escapedHandle, $options: 'i' } },
                ],
            }
            : {};

        const postFilter = q
            ? { repostOf: null, content: { $regex: escaped, $options: 'i' } }
            : { repostOf: null };

        const [userDocs, postDocs] = await Promise.all([
            User.find(userFilter).limit(20),
            Post.find(postFilter).sort({ createdAt: -1 }).limit(40),
        ]);

        return res.json({
            users: userDocs.map(sanitizeUser),
            posts: await hydratePosts(postDocs),
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function getTrends(req, res) {
    try {

        const trendsKey = 'trending:hashtags';
        const cachedTrends = await cacheGet(trendsKey);
        if(cachedTrends && !cachedTrends.dirty){
            return res.json({trends: cachedTrends.trends});
        }

        const agg = await Post.aggregate([
            { $match: { hashtags: { $exists: true, $ne: [] } } },
            { $unwind: '$hashtags' },
            { $group: { _id: '$hashtags', count: { $sum: 1 } } },
            { $sort: { count: -1, _id: 1 } },
            { $limit: 6 },
        ]);

        const trends = agg.map((item) => ({ tag: item._id, count: item.count }));

        await cacheSet(trendsKey,{trends,dirty:0},300);

        return res.json({ trends });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function getNotifications(req, res) {
    try {
        const docs = await Notification.find({ recipientId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(40)
            .populate('actorId')
            .populate('postId');

        const notifications = await Promise.all(
            docs.map(async (n) => ({
                id: String(n._id),
                recipientId: String(n.recipientId),
                type: n.type,
                read: n.read,
                createdAt: n.createdAt,
                actor: sanitizeUser(n.actorId),
                post: n.postId ? await hydratePost(n.postId) : null,
            }))
        );

        return res.json({ notifications });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function markNotificationsRead(req, res) {
    try {
        await Notification.updateMany(
            { recipientId: req.user._id, read: false },
            { $set: { read: true } }
        );
        return res.json({ ok: true });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}