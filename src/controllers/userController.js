import { mockData, sanitizeUser, hydratePost, pushNotification } from '../data/mockData.js';

export function completeOnboarding(req, res) {
    const { name, handle, bio, followingIds = [] } = req.body;
    const cleanHandle = (handle || '')
        .trim()
        .toLowerCase()
        .replace(/^@/, '')
        .replace(/[^a-z0-9_]/g, '');

    if (!cleanHandle) {
        return res.status(400).json({ error: 'A valid @handle is required.' });
    }

    const taken = mockData.users.some(
        (u) => u.id !== req.user.id && u.handle.toLowerCase() === cleanHandle
    );
    if (taken) {
        return res.status(409).json({ error: `@${cleanHandle} is already taken.` });
    }

    req.user.name = (name || '').trim() || req.user.username;
    req.user.handle = cleanHandle;
    req.user.bio = (bio || '').trim();
    req.user.following = Array.from(new Set(followingIds));
    req.user.onboarded = true;

    mockData.users.forEach((u) => {
        if (req.user.following.includes(u.id) && !u.followers.includes(req.user.id)) {
            u.followers.push(req.user.id);
        }
    });

    return res.json({ user: sanitizeUser(req.user) });
}

export function getUserByHandle(req, res) {
    const cleanHandle = req.params.handle.toLowerCase().replace(/^@/, '');
    const user = mockData.users.find((u) => u.handle.toLowerCase() === cleanHandle);
    if (!user) {
        return res.status(404).json({ error: 'User not found.' });
    }

    const userPosts = mockData.posts
        .filter((p) => p.authorId === user.id && !p.parentPostId)
        .map(hydratePost);
    const userReplies = mockData.posts
        .filter((p) => p.authorId === user.id && Boolean(p.parentPostId))
        .map(hydratePost);
    const likedPosts = mockData.posts
        .filter((p) => !p.repostOf && p.likes.includes(user.id))
        .map(hydratePost);

    return res.json({
        user: sanitizeUser(user),
        posts: userPosts,
        replies: userReplies,
        likes: likedPosts,
    });
}

export function updateProfile(req, res) {
    const { name, bio, avatarColor } = req.body;
    if (name !== undefined && name.trim()) {
        req.user.name = name.trim();
    }
    if (bio !== undefined) {
        req.user.bio = bio.trim();
    }
    if (avatarColor) {
        req.user.avatarColor = avatarColor;
    }
    return res.json({ user: sanitizeUser(req.user) });
}

export function toggleFollow(req, res) {
    const target = mockData.users.find((u) => u.id === req.params.id);
    if (!target) {
        return res.status(404).json({ error: 'Target user not found.' });
    }
    if (target.id === req.user.id) {
        return res.status(400).json({ error: 'You cannot follow yourself.' });
    }

    const isFollowing = req.user.following.includes(target.id);
    if (isFollowing) {
        req.user.following = req.user.following.filter((id) => id !== target.id);
        target.followers = target.followers.filter((id) => id !== req.user.id);
    } else {
        req.user.following.push(target.id);
        target.followers.push(req.user.id);
        pushNotification({
            recipientId: target.id,
            actorId: req.user.id,
            type: 'follow',
        });
    }

    return res.json({
        following: !isFollowing,
        currentUser: sanitizeUser(req.user),
        targetUser: sanitizeUser(target),
    });
}

export function listSuggestedUsers(req, res) {
    return res.json({ users: mockData.users.map(sanitizeUser) });
}