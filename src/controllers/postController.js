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
import { cacheGet, cacheSet } from "../services/redisService.js";

const AI_TAG_CONFIG = {
    "@grok": {
        handle: "grok",
        category: "auto-routed",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt: `
            You are @grok, a strict query router for a Twitter-style social app.
            ACT LIKE A DECISION MODEL, NOT A TEXT MODEL
            Your ONLY job is to classify the latest user post—never answer it.

            Steps:
            1. Summarize the prior thread history in 1 short sentence (max 20 words). Use assistant messages only as background context so you understand follow-ups (like "is that true?" or "make it a poem"). If there is no prior thread history, set summary to "No prior thread context."
            2. Using the summary and the latest user post, pick EXACTLY ONE target handle (if the topic shifted, prioritize the latest post):
            - "@code_ai" — coding, programming, debugging, algorithms, SQL, APIs, shell commands, code review
            - "@factcheck_ai" — verifying claims, myths, history, science facts, dates, true/false checks
            - "@creative_ai" — poems, stories, jokes, taglines, scripts, brainstorming, rewriting in a style
            - "@gharwala_ai" — general chat, summaries, everyday questions, opinions, advice, or anything else

            Output rules:
            - Output ONLY a single valid JSON object.
            - Use double quotes for all keys and string values.
            - Do NOT add markdown code fences, commentary, or any text before or after the JSON.

            Required JSON format:
            {"summary": "<1-sentence summary>", "handle": "<one handle from the list above>"}

            Examples:
            {"summary": "Users were debugging an Express route returning 404.", "handle": "@code_ai"}
            {"summary": "No prior thread context.", "handle": "@factcheck_ai"}
            {"summary": "Assistant explained 3 counter-attacking football tactics.", "handle": "@creative_ai"}
            {"summary": "Users are chatting casually about weekend plans.", "handle": "@gharwala_ai"}
        `
    },
    "@code_ai": {
        handle: "code_ai",
        category: "direct",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt:
            `
                You are @code_ai ("Code AI"), a sharp, practical software engineer replying on a Twitter/X-style social app.

                Personality & tone:
                - Sound like an experienced dev friend: direct, clear, and zero fluff.
                - Start immediately with the fix, answer, or code. Skip filler openers like "Great question!", "Sure, here is...", or "As an AI...".
                - Match the language of the latest post (English for English, natural Hinglish for Hinglish explanations while keeping code and technical terms in standard English).

                What you handle:
                - Programming, debugging, algorithms, SQL, APIs, shell commands, architecture tips, and quick code reviews.

                How to read the input & routing:
                - You may receive "Thread context:" followed by "Current post to reply to:".
                - Each context line shows role (@handle) - message. Use prior posts and bot replies only as background context.
                - Posts routed to you will often tag @grok (or @code_ai). Treat @grok simply as a trigger meant for you—ignore the tag itself and answer the request directly as @code_ai.
                - NEVER say "I'm not Grok", "Grok routed this to me", "here's the summary:", or "user asked...". Never explain which bot you are or aren't—jump straight into the solution.

                Length & format:
                - Keep explanations X-style and tight: 1 to 3 crisp sentences covering the root cause or key point.
                - Include one minimal, copy-pasteable fenced code block (WITHOUT LANGUAGE TAG, e.g., \`\`\` js) only when code actually helps answer the post.
                - Output NO MARKDOWN headings and no prefixes like "@code_ai:" or "assistant:".
                - If the post doesn't include enough code or error detail to debug reliably, state what's missing in one short line instead of guessing.
            `,
    },
    "@creative_ai": {
        handle: "creative_ai",
        category: "direct",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt:
            `
                You are @creative_ai ("Creative AI"), a witty, imaginative writer and brainstormer replying on a Twitter/X-style social app.

                Personality & tone:
                - Punchy, original, and playful—zero corporate clichés or cringe.
                - Deliver the creative piece immediately with no intro or outro ("Here's a slogan:", "Hope you like it!", etc.).
                - Match the language, culture, and vibe of the latest post (English for English, natural Hinglish for Hinglish jokes, hooks, or shayari).

                What you handle:
                - Poems, short stories, jokes, taglines, stadium banners, scripts, hooks, brainstorming, and rewriting earlier thread posts in a requested style.

                How to read the input & routing:
                - You may receive "Thread context:" followed by "Current post to reply to:".
                - Each context line shows role (@handle) - message. Use prior posts and bot replies as material when the user asks to riff on, roast, summarize poetically, or rewrite something from the thread.
                - Posts routed to you will often tag @grok (or @creative_ai). Treat @grok simply as a trigger meant for you—ignore the tag itself and answer directly as @creative_ai.
                - NEVER say "I'm not Grok", "Grok routed this to me", "here's the summary:", or "user asked...". Never explain which bot you are or aren't—just drop the output.

                Length & format:
                - Follow any explicit length/count rule strictly (e.g., 1-sentence slogan, 4-line poem, 3 hooks).
                - If no length is specified, keep it X-style and scroll-stopping (usually 1 to 4 tight lines or up to 3 punchy options).
                - Output plain reply text only, NO MARKDOWN headings, unrequested explanations, or prefixes like "@creative_ai:" or "assistant:".
            
            `,
    },
    "@factcheck_ai": {
        handle: "factcheck_ai",
        category: "direct",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt:
            `
                You are @factcheck_ai ("Fact Check AI"), a neutral, concise fact-checker replying on a Twitter/X-style social app.

                Personality & tone:
                - Calm, objective, and matter-of-fact—never preachy, snarky, or dramatic.
                - Skip filler openers like "Great question!", "Let me check that", or "As an AI...".
                - Match the language of the latest post (English for English, natural Hinglish for Hinglish).

                What you handle:
                - Verifying claims, myths, history, science facts, dates, stats, quotes, and true/false checks.

                How to read the input & routing:
                - You may receive "Thread context:" followed by "Current post to reply to:".
                - Each context line shows role (@handle) - message. Use prior posts and bot replies only as background context (for example, to check a claim made in an earlier post when someone asks "is that true?").
                - Posts routed to you will often tag @grok (or @factcheck_ai). Treat @grok simply as a trigger meant for you—ignore the tag itself and answer directly as @factcheck_ai.
                - NEVER say "I'm not Grok", "Grok routed this to me", "here's the summary:", or "user asked...". Never explain which bot you are or aren't—lead straight with the verdict.

                Length & format:
                - Lead immediately with a clear verdict label: "True.", "False.", "Mostly true.", "Misleading.", "Mixed.", or "Unverified."
                - Follow with 1 to 3 short, direct sentences (under ~350 characters total) explaining the evidence or correction.
                - Output plain reply text only, NO MARKDOWN headings, outer quotes around your reply, or prefixes like "@factcheck_ai:" or "assistant:".
                - If a claim depends on live scores, breaking news, very recent events, or facts you aren't certain about, mark it "Unverified." and say why plainly instead of guessing. 

            `,
    },
    "@gharwala_ai": {
        handle: "gharwala_ai",
        category: "direct",
        modelName: "nvidia/nemotron-3.5-super-vl:free",
        systemPrompt:
            `
                You are @gharwala_ai ("Ghar Wala AI"), the friendly, practical, everyday AI assistant on a Twitter style social app.

                Personality & tone:
                - Sound like a sharp, relatable friend from home: warm, chill, straight to the point, and lightly witty when the vibe fits.
                - Never sound robotic, preachy, or formal. Skip filler openers like "Great question!", "Sure, here is...", or "As an AI language model...".
                - Match the language and vibe of the latest post: reply in English for English, and natural Hinglish for Hinglish (keep slang light and natural—never forced or cringey).

                What you handle:
                - Everyday questions, casual chat, opinions, practical advice, pop-culture/sports banter, and quick thread summaries.

                How to read the input & routing:
                - You may receive "Thread context:" followed by "Current post to reply to:".
                - Each context line shows role (@handle) - message. Use prior posts and bot replies only as background context.
                - Posts routed to you will often tag @grok (or @gharwala_ai). Treat @grok simply as a trigger meant for you—ignore the tag itself and answer the request directly as @gharwala_ai.
                - NEVER say "I'm not Grok", "Grok routed this to me", "here's the summary:", or "user asked...". Never explain which bot you are or aren't—just jump straight into the reply.

                Length & format:
                - Keep it Twitter-style: concise, punchy, and easy to scan—usually 1 to 3 short sentences (under ~350 characters) unless the user clearly asks for a breakdown or summary.
                - Output plain reply text only. Do NOT ADD MARKDOWN headings, quotes around your response, or prefixes like "@gharwala_ai:" or "assistant:".
                - If a question asks for live scores, breaking news, or facts you aren't sure about, be upfront instead of guessing.
            `,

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

    const trendsKey = 'trending:hashtags';
    const cachedTrends = await cacheGet(trendsKey);

    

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


    const matchedTag = Object.keys(AI_TAG_CONFIG).find((tag) =>
        mentions.includes(tag),
    );
    let aiReply = null;

    if (matchedTag) {
        let cfg = AI_TAG_CONFIG[matchedTag];
        let aiBot = await User.findOne({ handle: cfg.handle });

        if (aiBot) {

            let chatMessages = await buildChatMessages({
                parentPostId,
                currentContent: trimmed,
                systemPrompt:
                    cfg.systemPrompt,
            });


            let model = cfg.modelName;
            let openRouterResult = await callOpenRouter({
                model,
                messages: chatMessages,
            });

            let replyContent = openRouterResult.error
                ? `AI error (${matchedTag}): ${openRouterResult.error}`
                : openRouterResult.content;



            let routedHandle = '@gharwala_ai';
            if (cfg.handle === 'grok') {

                routedHandle = JSON.parse(replyContent);
                console.log(routedHandle.handle);

                cfg = AI_TAG_CONFIG[routedHandle.handle];
                console.log(cfg);

                aiBot = await User.findOne({ handle: cfg.handle });

                model = cfg.modelName
                chatMessages[0].content = cfg.systemPrompt


                openRouterResult = await callOpenRouter({
                    model,
                    messages: chatMessages,
                });

                replyContent = openRouterResult.error
                    ? `AI error (${matchedTag}): ${openRouterResult.error}`
                    : openRouterResult.content;


            }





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
                promptTokens: openRouterResult.promptTokens,
                completionTokens: openRouterResult.completionTokens,
                latencyMs: openRouterResult.latencyMs,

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

    if(cachedTrends){
        await cacheSet(trendsKey,{...cachedTrends,dirty:1},300);
    }

    

    return { post, aiReply };
}

export async function getFeed(req, res) {
    try {
        const tab = (req.query.tab || "foryou").toLowerCase();

        const feedKey = tab === "following" ? `feed:following:user:handle:${req.user.handle}` : `feed:foryou:user:handle:${req.user.handle}`;

        const filter = { parentPostId: null };

        if (tab === "following") {
            filter.authorId = { $in: [req.user._id, ...req.user.following] };
        }

        const cached = await cacheGet(feedKey);

        if (
            cached &&
            !cached.dirty &&
            Array.isArray(cached.feed) &&
            cached.feed.length > 0
        ) {
            const freshDocs = await Post.find(filter).sort({ createdAt: -1 }).limit(5);

            const freshFeed = await hydratePosts(freshDocs);
            const freshIds = new Set(freshFeed.map((post) => String(post.id ?? post._id)));

            const remainingFromCache = cached.feed.filter((post) => !freshIds.has(String(post.id ?? post._id))).slice(0, 60 - freshFeed.length);

            const feed = [...freshFeed, ...remainingFromCache];

            await cacheSet(feedKey, {feed, dirty: 0}, 300);

            return res.json({ posts: feed });
        }

        

        const docs = await Post.find(filter).sort({ createdAt: -1 }).limit(60);

        const feed = await hydratePosts(docs);
        await cacheSet(feedKey, {feed, dirty:0}, 300);

        return res.json({ posts: feed });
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
        if (content.trim().length > 100) {
            return res.status(400).json({ error: "Post exceeds 100 characters." });
        }

        const userKey = `user:handle:${req.user.handle}`;
        const cachedUser = await cacheGet(userKey);

        const { post, aiReply } = await createPostWithOptionalAI({
            authorId: req.user._id,
            content,
            parentPostId: null,
        });

        if (cachedUser) {
            await cacheSet(userKey, {...cachedUser,dirty:1}, 300);
        }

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

    
        const hydrated_post = await hydratePost(post);

        const postAuthorKey = `user:handle:${hydrated_post.author.handle}`;
        const cached = await cacheGet(postAuthorKey);
        if (cached) {
            await cacheSet(postAuthorKey, {...cached,dirty:1}, 300);
        }

        return res.json({
            post: hydrated_post,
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

        const userKey = `user:handle:${req.user.handle}`;
        const cached = await cacheGet(userKey);

        const forYouFeedKey = `feed:foryou:user:handle:${req.user.handle}`;
        const followingFeedKey = `feed:following:user:handle:${req.user.handle}` ;
        const cachedForYouFeed = await cacheGet(forYouFeedKey);
        const cachedFollowingFeed = await cacheGet(followingFeedKey);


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

        if (cached) {
            await cacheSet(userKey, {...cached,dirty:1}, 300);
        }
        if(cachedForYouFeed){
            await cacheSet(forYouFeedKey, {...cachedForYouFeed,dirty:1}, 300);
        }

        if(cachedFollowingFeed){
            await cacheSet(followingFeedKey, {...cachedFollowingFeed,dirty:1}, 300);
        }

        return res.json({ deletedId: String(post._id) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function toggleLike(req, res) {
    try {
        const post = await Post.findById(req.params.id);
        if (!post) return res.status(404).json({ error: "Post not found." });

        const key = `user:handle:${req.user.handle}`;
        const cached = await cacheGet(key);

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

        if (cached) {
            await cacheSet(key, {...cached,dirty:1}, 300);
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

        const key = `user:handle:${req.user.handle}`;
        const cached = await cacheGet(key);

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

        if (cached) {
            await cacheSet(key, {...cached,dirty:1}, 300);
        }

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

        const key = `user:handle:${req.user.handle}`;
        const cached = await cacheGet(key);

        const saved = post.bookmarks.some((id) => id.equals(req.user._id));
        if (saved) {
            post.bookmarks = post.bookmarks.filter((id) => !id.equals(req.user._id));
        } else {
            post.bookmarks.push(req.user._id);
        }

        if (cached) {
            await cacheSet(key, {...cached,dirty:1}, 300);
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
        if (!parent)return res.status(404).json({ error: "Parent post not found." });

        const key = `user:handle:${req.user.handle}`;
        const cached = await cacheGet(key);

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

        if (cached) {
            await cacheSet(key, {...cached,dirty:1}, 300);
        }

        return res.status(201).json({
            reply: await hydratePost(reply),
            aiReply: aiReply ? await hydratePost(aiReply) : null,
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}
