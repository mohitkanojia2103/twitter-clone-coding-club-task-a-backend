import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { Post } from '../models/Post.js';
import { sanitizeUser, hydratePosts, pushNotification } from '../utils/formatters.js';
import { cacheDel, cacheGet, cacheSet } from '../services/redisService.js';

export async function completeOnboarding(req, res) {
    try {
        const { name, handle, bio, followingIds = [] } = req.body;
        const cleanHandle = (handle || '')
            .trim()
            .toLowerCase()
            .replace(/^@/, '')
            .replace(/[^a-z0-9_]/g, '');

        if (!cleanHandle) {
            return res.status(400).json({ error: 'A valid @handle is required.' });
        }

        const taken = await User.findOne({
            _id: { $ne: req.user._id },
            handle: cleanHandle,
        });
        if (taken) {
            return res.status(409).json({ error: `@${cleanHandle} is already taken.` });
        }

        const validFollowIds = followingIds.filter((id) => mongoose.Types.ObjectId.isValid(id));

        req.user.name = (name || '').trim() || req.user.username;
        req.user.handle = cleanHandle;
        req.user.bio = (bio || '').trim();
        req.user.following = Array.from(new Set(validFollowIds));
        req.user.onboarded = true;
        await req.user.save();

        if (validFollowIds.length > 0) {
            await User.updateMany(
                { _id: { $in: validFollowIds } },
                { $addToSet: { followers: req.user._id } }
            );
        }

        return res.json({ user: sanitizeUser(req.user) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function getUserByHandle(req, res) {
    try {
        const cleanHandle = req.params.handle.toLowerCase().replace(/^@/, '');

        const key = `user:handle:${cleanHandle}`;
        const cached = await cacheGet(key);


        if (cached && !cached.dirty) {
            return res.json(cached.user)
        }


        const user = await User.findOne({ handle: cleanHandle })
            .populate('followers')
            .populate('following');


        if (!user) {
            return res.status(404).json({ error: 'User not found.' });
        }

        const followersList = (user.followers || []).map(sanitizeUser);
        const followingList = (user.following || []).map(sanitizeUser);

        const [postDocs, replyDocs, likedDocs] = await Promise.all([
            Post.find({ authorId: user._id, parentPostId: null }).sort({ createdAt: -1 }),
            Post.find({ authorId: user._id, parentPostId: { $ne: null } }).sort({ createdAt: -1 }),
            Post.find({ repostOf: null, likes: user._id }).sort({ createdAt: -1 }),
        ]);

        const [posts, replies, likes] = await Promise.all([
            hydratePosts(postDocs),
            hydratePosts(replyDocs),
            hydratePosts(likedDocs),
        ]);

        const response = {
            user: sanitizeUser(user),
            posts,
            replies,
            likes,
            followersList,
            followingList,
        }

        await cacheSet(key, {user:response,dirty:0}, 500);

        return res.json(response);
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function updateProfile(req, res) {
    try {

        const key = `user:handle:${req.user.handle}`;
        const cached = await cacheGet(key);
        console.log(cached);


        const { name, bio, avatarColor } = req.body;
        if (name !== undefined && name.trim()) req.user.name = name.trim();
        if (bio !== undefined) req.user.bio = bio.trim();
        if (avatarColor) req.user.avatarColor = avatarColor;
        await req.user.save();

        console.log(req.user);

        if (cached) {
            await cacheSet(key, {...cached,dirty:1}, 500);
        }


        return res.json({ user: sanitizeUser(req.user) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function toggleFollow(req, res) {
    try {
        if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
            return res.status(404).json({ error: 'Target user not found.' });
        }
        const target = await User.findById(req.params.id);
        // console.log(target);

        const targetUserKey = `user:handle:${target.handle}`;
        const cachedTargetUser = await cacheGet(targetUserKey);

        const userKey = `user:handle:${req.user.handle}`
        const cachedUser = await cacheGet(userKey);
        // console.log(cachedUser);


        if (!target) {
            return res.status(404).json({ error: 'Target user not found.' });
        }
        if (target._id.equals(req.user._id)) {
            return res.status(400).json({ error: 'You cannot follow yourself.' });
        }

        const isFollowing = req.user.following.some((id) => id.equals(target._id));
        if (isFollowing) {
            req.user.following = req.user.following.filter((id) => !id.equals(target._id));
            target.followers = target.followers.filter((id) => !id.equals(req.user._id));
        } else {
            req.user.following.push(target._id);
            target.followers.push(req.user._id);
            await pushNotification({
                recipientId: target._id,
                actorId: req.user._id,
                type: 'follow',
            });
        }

        await Promise.all([req.user.save(), target.save()]);

        // console.log(req.user);


        if (cachedTargetUser) {
            await cacheSet(targetUserKey, {...cachedTargetUser,dirty:1}, 500);
        }
        if (cachedUser) {
            await cacheSet(userKey, {...cachedUser,dirty:1}, 500);
        }

        return res.json({
            following: !isFollowing,
            currentUser: sanitizeUser(req.user),
            targetUser: sanitizeUser(target),
        });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function listSuggestedUsers(req, res) {
    try {
        const users = await User.find().sort({ isAI: -1, createdAt: 1 });
        return res.json({ users: users.map(sanitizeUser) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}