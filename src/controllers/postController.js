import mongoose from "mongoose";
import { User } from "../models/User.js";
import { Post } from "../models/Post.js";
import { AIMessageMeta } from "../models/AIMessageMeta.js";
import {
    hydratePost,
    hydratePosts,
    pushNotification,
} from "../utils/formatters.js";
import { callOpenRouter } from "../services/llmService.js";

const AI_TAG_CONFIG = {
    "@grok": {
        handle: "grok",
        category: "auto-routed",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt: [
            'You are a strict query router for an Twitter-style social app.',
            'Classify the user query (using conversation history if present) into EXACTLY ONE category:',
            '- coding: programming, debugging, algorithms, SQL, APIs, commands, code review',
            '- fact_check: verifying claims, myths, history, science facts, dates, true/false checks',
            '- creative: poems, stories, jokes, taglines, scripts, brainstorming, rewriting in a style',
            '- generic: general chat, summaries, everyday questions, opinions, advice, anything else',
            'Output ONLY the exact category word (coding, fact_check, creative, or generic). No punctuation or explanation.',
        ]
    },
    "@code_ai": {
        handle: "code_ai",
        category: "direct",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt:
            '',
    },
    "@creative_ai": {
        handle: "creative_ai",
        category: "direct",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt:
            '',
    },
    "@factcheck_ai": {
        handle: "factcheck_ai",
        category: "direct",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt:
            '',
    },
    "@gharwala_ai": {
        handle: "gharwala_ai",
        category: "direct",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt:
            '',

    },
};

async function buildChatMessages({ parentPostId, currentContent, systemPrompt }) {
    const messages = [];
    let parentId = parentPostId;

    while (parentId) {
        const parent = await Post.findById(parentId)
            .select("authorId content parentPostId")
            .lean();
        if (!parent) break;

        const author = await User.findById(parent.authorId)
            .select("handle isAI")
            .lean();

        messages.unshift({
            role: author?.isAI ? "assistant" : "user",
            content: author?.isAI
                ? parent.content
                : `@${author?.handle || "user"}: ${parent.content}`,
        });

        parentId = parent.parentPostId;
    }

    messages.unshift({ role: "system", content: systemPrompt });
    messages.push({ role: "user", content: currentContent });

    return messages;
}

async function createPostWithOptionalAI({
    authorId,
    content,
    parentPostId = null,
}) {
    const trimmed = content.trim();
    const hashtags = Array.from(new Set(trimmed.match(/#[a-zA-Z0-9_]+/g) || []));
    const rawMentions = Array.from(
        new Set(
            (trimmed.match(/@[a-zA-Z0-9_]+/g) || []).map((m) => m.toLowerCase()),
        ),
    );

    const existingUsers = rawMentions.length
        ? await User.find({ handle: { $in: rawMentions.map((m) => m.slice(1)) } })
            .select("handle")
            .lean()
        : [];
    const existingHandleSet = new Set(
        existingUsers.map((u) => u.handle.toLowerCase()),
    );
    const mentions = rawMentions.filter((m) => existingHandleSet.has(m.slice(1)));

    const post = await Post.create({
        authorId,
        content: trimmed,
        parentPostId,
        hashtags,
        mentions,
        viewsCount: 1,
        viewedBy: [authorId],
    });

    // Stage 3 persistent placeholder (Stage 4 wires live OpenRouter completion here)
    const matchedTag = Object.keys(AI_TAG_CONFIG).find((tag) =>
        mentions.includes(tag),
    );
    let aiReply = null;

    if (matchedTag) {
        const cfg = AI_TAG_CONFIG[matchedTag];
        const aiBot = await User.findOne({ handle: cfg.handle });

        if (aiBot) {

            const chatMessages = await buildChatMessages({
                parentPostId,
                currentContent: trimmed,
                systemPrompt:
                    cfg.systemPrompt,
            });
            
            const model = cfg.modelName;
            const openRouterResult = await callOpenRouter({
                model,
                messages: chatMessages,
            });

            const replyContent = openRouterResult.error
                ? `AI error (${matchedTag}): ${openRouterResult.error}`
                : openRouterResult.content;

            
            
            const replyDoc = await Post.create({
                authorId: aiBot._id,
                content: replyContent,
                parentPostId: post._id,
            });

            const metaDoc = await AIMessageMeta.create({
                postId: replyDoc._id,
                triggeredTag: matchedTag,
                routedCategory: cfg.category,
                provider: "openrouter",
                modelName: cfg.modelName,
                promptTokens:openRouterResult.promptTokens,
                completionTokens:openRouterResult.completionTokens,
                latencyMs: openRouterResult.latency,

            });

            replyDoc.aiMeta = metaDoc._id;
            await replyDoc.save();

            post.repliesCount += 1;
            await post.save();

            aiReply = replyDoc;

            await pushNotification({
                recipientId: authorId,
                actorId: aiBot._id,
                type: "ai_reply",
                postId: replyDoc._id,
            });
        }
    }

    return { post, aiReply };
}

export async function getFeed(req, res) {
    try {
        const tab = (req.query.tab || "foryou").toLowerCase();
        const filter = { parentPostId: null };

        if (tab === "following") {
            filter.authorId = { $in: [req.user._id, ...req.user.following] };
        }

        const docs = await Post.find(filter).sort({ createdAt: -1 }).limit(60);
        return res.json({ posts: await hydratePosts(docs) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function createPost(req, res) {
    try {
        const { content } = req.body;
        if (!content?.trim()) {
            return res.status(400).json({ error: "Post content cannot be empty." });
        }
        if (content.trim().length > 280) {
            return res.status(400).json({ error: "Post exceeds 280 characters." });
        }

        const { post, aiReply } = await createPostWithOptionalAI({
            authorId: req.user._id,
            content,
            parentPostId: null,
        });

        return res.status(201).json({
            post: await hydratePost(post),
            aiReply: aiReply ? await hydratePost(aiReply) : null,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function getPostThread(req, res) {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({ error: "Post not found." });
        }

        let post = null;
        //Increment only if this logged in user not seen the post
        if (req.user) {
            post = await Post.findOneAndUpdate(
                { _id: req.params.id, viewedBy: { $ne: req.user._id } },
                {
                    $addToSet: { viewedBy: req.user._id },
                    $inc: { viewsCount: 1 },
                },
                { new: true },
            );
        }

        // If viewed by user
        if (!post) {
            post = await Post.findById(req.params.id);
        }

        if (!post) {
            return res.status(404).json({ error: "Post not found." });
        }

        const ancestors = [];
        let cursor = post;
        const visited = new Set([String(post._id)]);

        while (
            cursor?.parentPostId &&
            !visited.has(String(cursor.parentPostId)) &&
            ancestors.length < 12
        ) {
            visited.add(String(cursor.parentPostId));
            const parent = await Post.findById(cursor.parentPostId);
            if (!parent) break;
            ancestors.unshift(await hydratePost(parent));
            cursor = parent;
        }

        const replyDocs = await Post.find({ parentPostId: post._id }).sort({
            createdAt: 1,
        });

        return res.json({
            post: await hydratePost(post),
            ancestors,
            replies: await hydratePosts(replyDocs),
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function deletePost(req, res) {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({ error: "Post not found." });
        }
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: "Post not found." });
        if (!post.authorId.equals(req.user._id)) {
            return res
                .status(403)
                .json({ error: "You can only delete your own posts." });
        }

        if (post.parentPostId) {
            await Post.findByIdAndUpdate(post.parentPostId, {
                $inc: { repliesCount: -1 },
            });
        }

        await Post.deleteMany({ $or: [{ _id: post._id }, { repostOf: post._id }] });
        return res.json({ deletedId: String(post._id) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function toggleLike(req, res) {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: "Post not found." });

        const alreadyLiked = post.likes.some((id) => id.equals(req.user._id));
        if (alreadyLiked) {
            post.likes = post.likes.filter((id) => !id.equals(req.user._id));
        } else {
            post.likes.push(req.user._id);
            await pushNotification({
                recipientId: post.authorId,
                actorId: req.user._id,
                type: "like",
                postId: post._id,
            });
        }

        await post.save();
        return res.json({ post: await hydratePost(post) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function toggleRepost(req, res) {
    try {
        const target = await Post.findById(req.params.id);
        if (!target) return res.status(404).json({ error: "Post not found." });

        const rootId = target.repostOf || target._id;
        const rootPost = await Post.findById(rootId);
        if (!rootPost)
            return res.status(404).json({ error: "Original post not found." });

        const existing = await Post.findOne({
            repostOf: rootId,
            authorId: req.user._id,
        });
        if (existing) {
            await existing.deleteOne();
            rootPost.repostsCount = Math.max(0, rootPost.repostsCount - 1);
            await rootPost.save();
            return res.json({ reposted: false, post: await hydratePost(rootPost) });
        }

        const wrapper = await Post.create({
            authorId: req.user._id,
            repostOf: rootId,
        });

        rootPost.repostsCount += 1;
        await rootPost.save();

        await pushNotification({
            recipientId: rootPost.authorId,
            actorId: req.user._id,
            type: "repost",
            postId: rootId,
        });

        return res.json({
            reposted: true,
            post: await hydratePost(rootPost),
            repostEntry: await hydratePost(wrapper),
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function toggleBookmark(req, res) {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: "Post not found." });

        const saved = post.bookmarks.some((id) => id.equals(req.user._id));
        if (saved) {
            post.bookmarks = post.bookmarks.filter((id) => !id.equals(req.user._id));
        } else {
            post.bookmarks.push(req.user._id);
        }

        await post.save();
        return res.json({ post: await hydratePost(post) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function replyToPost(req, res) {
    try {
        const parent = await Post.findById(req.params.id);
        if (!parent)
            return res.status(404).json({ error: "Parent post not found." });

        const { content } = req.body;
        if (!content?.trim()) {
            return res.status(400).json({ error: "Reply content cannot be empty." });
        }

        parent.repliesCount += 1;
        await parent.save();

        const { post: reply, aiReply } = await createPostWithOptionalAI({
            authorId: req.user._id,
            content,
            parentPostId: parent._id,
        });

        await pushNotification({
            recipientId: parent.authorId,
            actorId: req.user._id,
            type: "reply",
            postId: reply._id,
        });

        return res.status(201).json({
            reply: await hydratePost(reply),
            aiReply: aiReply ? await hydratePost(aiReply) : null,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}
