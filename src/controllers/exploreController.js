import { mockData, sanitizeUser, hydratePost } from '../data/mockData.js';

export function searchAll(req, res) {
    const q = (req.query.q || '').trim().toLowerCase();
    const cleanHandle = q.replace(/^@/, '');

    const users = mockData.users
        .filter(
            (u) =>
                !q ||
                u.name.toLowerCase().includes(cleanHandle) ||
                u.handle.toLowerCase().includes(cleanHandle) ||
                (u.bio || '').toLowerCase().includes(cleanHandle)
        )
        .map(sanitizeUser);

    const posts = mockData.posts
        .filter((p) => !p.repostOf && (!q || p.content.toLowerCase().includes(q)))
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .map(hydratePost);

    return res.json({ users, posts });
}

export function getTrends(req, res) {
    const counts = {};
    mockData.posts.forEach((p) => {
        (p.hashtags || []).forEach((tag) => {
            counts[tag] = (counts[tag] || 0) + 1;
        });
    });

    const trends = Object.entries(counts)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([tag, count]) => ({ tag, count }));

    return res.json({ trends });
}

export function getNotifications(req, res) {
    const items = mockData.notifications
        .filter((n) => n.recipientId === req.user.id)
        .map((n) => ({
            ...n,
            actor: sanitizeUser(mockData.users.find((u) => u.id === n.actorId)),
            post: n.postId ? hydratePost(mockData.posts.find((p) => p.id === n.postId)) : null,
        }));

    return res.json({ notifications: items });
}

export function markNotificationsRead(req, res) {
    mockData.notifications.forEach((n) => {
        if (n.recipientId === req.user.id) {
            n.read = true;
        }
    });
    return res.json({ ok: true });
}