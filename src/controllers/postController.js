import { mockData, hydratePost, pushNotification } from '../data/mockData.js';

const AI_TAG_CONFIG = {
    '@grok': { userId: 'u_grok', category: 'auto-routed', modelName: 'openrouter/free (auto)' },
    '@gemini': { userId: 'u_gemini', category: 'direct', modelName: 'gemini via OpenRouter' },
    '@groq': { userId: 'u_groq', category: 'direct', modelName: 'groq via OpenRouter' },
    '@openrouter': { userId: 'u_openrouter', category: 'direct', modelName: 'openrouter/free' },
};

function buildPostRecord({ authorId, content, parentPostId = null }) {
    const trimmed = content.trim();
    const hashtags = Array.from(new Set(trimmed.match(/#[a-zA-Z0-9_]+/g) || []));
    const mentions = Array.from(
        new Set((trimmed.match(/@[a-zA-Z0-9_]+/g) || []).map((m) => m.toLowerCase()))
    );

    const post = {
        id: `p_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        authorId,
        content: trimmed,
        parentPostId,
        repostOf: null,
        likes: [],
        bookmarks: [],
        repostsCount: 0,
        repliesCount: 0,
        viewsCount: 1,
        hashtags,
        mentions,
        aiMeta: null,
        createdAt: new Date().toISOString(),
    };

    mockData.posts.unshift(post);

    // Stage 2 placeholder AI response (replaced with real OpenRouter client in Stage 4)
    const matchedTag = Object.keys(AI_TAG_CONFIG).find((tag) => mentions.includes(tag));
    let aiReply = null;

    if (matchedTag) {
        const cfg = AI_TAG_CONFIG[matchedTag];
        post.repliesCount += 1;
        aiReply = {
            id: `p_${Date.now() + 1}_ai`,
            authorId: cfg.userId,
            content: `[Stage 2 API · ${matchedTag}] Received "${trimmed.slice(0, 70)}${trimmed.length > 70 ? '...' : ''}". Live OpenRouter LLM responses plug in during Stage 4.`,
            parentPostId: post.id,
            repostOf: null,
            likes: [],
            bookmarks: [],
            repostsCount: 0,
            repliesCount: 0,
            viewsCount: 1,
            hashtags: [],
            mentions: [],
            aiMeta: {
                triggeredTag: matchedTag,
                routedCategory: cfg.category,
                modelName: cfg.modelName,
                latencyMs: 185,
            },
            createdAt: new Date(Date.now() + 250).toISOString(),
        };
        mockData.posts.unshift(aiReply);

        pushNotification({
            recipientId: authorId,
            actorId: cfg.userId,
            type: 'ai_reply',
            postId: aiReply.id,
        });
    }

    return { post, aiReply };
}

export function getFeed(req, res) {
    const tab = (req.query.tab || 'foryou').toLowerCase();
    let topLevel = mockData.posts.filter((p) => !p.parentPostId);

    if (tab === 'following' && req.user) {
        topLevel = topLevel.filter(
            (p) => p.authorId === req.user.id || req.user.following.includes(p.authorId)
        );
    }

    const sorted = [...topLevel].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );

    return res.json({ posts: sorted.map(hydratePost) });
}

export function createPost(req, res) {
    const { content } = req.body;
    if (!content?.trim()) {
        return res.status(400).json({ error: 'Post content cannot be empty.' });
    }
    if (content.trim().length > 280) {
        return res.status(400).json({ error: 'Post exceeds 280 characters.' });
    }

    const { post, aiReply } = buildPostRecord({
        authorId: req.user.id,
        content,
        parentPostId: null,
    });

    return res.status(201).json({
        post: hydratePost(post),
        aiReply: aiReply ? hydratePost(aiReply) : null,
    });
}

export function getPostThread(req, res) {
    const post = mockData.posts.find((p) => p.id === req.params.id);
    if (!post) {
        return res.status(404).json({ error: 'Post not found.' });
    }

    post.viewsCount += 1;

    // Walk ancestors upward
    const ancestors = [];
    let cursor = post;
    const visited = new Set();
    while (cursor && cursor.parentPostId && !visited.has(cursor.parentPostId)) {
        visited.add(cursor.parentPostId);
        const parent = mockData.posts.find((p) => p.id === cursor.parentPostId);
        if (!parent) break;
        ancestors.unshift(hydratePost(parent));
        cursor = parent;
    }

    const replies = mockData.posts
        .filter((p) => p.parentPostId === post.id)
        .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
        .map(hydratePost);

    return res.json({
        post: hydratePost(post),
        ancestors,
        replies,
    });
}

export function deletePost(req, res) {
    const post = mockData.posts.find((p) => p.id === req.params.id);
    if (!post) {
        return res.status(404).json({ error: 'Post not found.' });
    }
    if (post.authorId !== req.user.id) {
        return res.status(403).json({ error: 'You can only delete your own posts.' });
    }

    if (post.parentPostId) {
        const parent = mockData.posts.find((p) => p.id === post.parentPostId);
        if (parent) parent.repliesCount = Math.max(0, parent.repliesCount - 1);
    }

    mockData.posts = mockData.posts.filter(
        (p) => p.id !== post.id && p.repostOf !== post.id
    );
    return res.json({ deletedId: post.id });
}

export function toggleLike(req, res) {
    const post = mockData.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found.' });

    const idx = post.likes.indexOf(req.user.id);
    if (idx >= 0) {
        post.likes.splice(idx, 1);
    } else {
        post.likes.push(req.user.id);
        pushNotification({
            recipientId: post.authorId,
            actorId: req.user.id,
            type: 'like',
            postId: post.id,
        });
    }

    return res.json({ post: hydratePost(post) });
}

export function toggleRepost(req, res) {
    const target = mockData.posts.find((p) => p.id === req.params.id);
    if (!target) return res.status(404).json({ error: 'Post not found.' });

    const rootId = target.repostOf || target.id;
    const rootPost = mockData.posts.find((p) => p.id === rootId);
    if (!rootPost) return res.status(404).json({ error: 'Original post not found.' });

    const existing = mockData.posts.find(
        (p) => p.repostOf === rootId && p.authorId === req.user.id
    );

    if (existing) {
        mockData.posts = mockData.posts.filter((p) => p.id !== existing.id);
        rootPost.repostsCount = Math.max(0, rootPost.repostsCount - 1);
        return res.json({ reposted: false, post: hydratePost(rootPost) });
    }

    const repostWrapper = {
        id: `p_rp_${Date.now()}`,
        authorId: req.user.id,
        content: '',
        parentPostId: null,
        repostOf: rootId,
        likes: [],
        bookmarks: [],
        repostsCount: 0,
        repliesCount: 0,
        viewsCount: 0,
        hashtags: [],
        mentions: [],
        aiMeta: null,
        createdAt: new Date().toISOString(),
    };

    mockData.posts.unshift(repostWrapper);
    rootPost.repostsCount += 1;

    pushNotification({
        recipientId: rootPost.authorId,
        actorId: req.user.id,
        type: 'repost',
        postId: rootId,
    });

    return res.json({
        reposted: true,
        post: hydratePost(rootPost),
        repostEntry: hydratePost(repostWrapper),
    });
}

export function toggleBookmark(req, res) {
    const post = mockData.posts.find((p) => p.id === req.params.id);
    if (!post) return res.status(404).json({ error: 'Post not found.' });

    const idx = post.bookmarks.indexOf(req.user.id);
    if (idx >= 0) {
        post.bookmarks.splice(idx, 1);
    } else {
        post.bookmarks.push(req.user.id);
    }

    return res.json({ post: hydratePost(post) });
}

export function replyToPost(req, res) {
    const parent = mockData.posts.find((p) => p.id === req.params.id);
    if (!parent) return res.status(404).json({ error: 'Parent post not found.' });

    const { content } = req.body;
    if (!content?.trim()) {
        return res.status(400).json({ error: 'Reply content cannot be empty.' });
    }

    parent.repliesCount += 1;
    const { post: reply, aiReply } = buildPostRecord({
        authorId: req.user.id,
        content,
        parentPostId: parent.id,
    });

    pushNotification({
        recipientId: parent.authorId,
        actorId: req.user.id,
        type: 'reply',
        postId: reply.id,
    });

    return res.status(201).json({
        reply: hydratePost(reply),
        aiReply: aiReply ? hydratePost(aiReply) : null,
    });
}