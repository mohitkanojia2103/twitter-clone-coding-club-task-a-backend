import { Post } from '../models/Post.js';
import { Notification } from '../models/Notification.js';

export function sanitizeUser(userDoc) {
    if (!userDoc) return null;
    const obj = typeof userDoc.toObject === 'function' ? userDoc.toObject() : { ...userDoc };
    delete obj.password;
    obj.id = String(obj._id);
    obj.followers = (obj.followers || []).map((f) => String(f._id || f));
    obj.following = (obj.following || []).map((f) => String(f._id || f));
    return obj;
}

export async function hydratePost(postDoc) {
    if (!postDoc) return null;
    const populated =
        typeof postDoc.populate === 'function'
            ? await postDoc.populate([
                { path: 'authorId' },
                { path: 'aiMeta' },
                {
                    path: 'repostOf',
                    populate: [{ path: 'authorId' }, { path: 'aiMeta' }],
                },
            ])
            : postDoc;

    const obj = typeof populated.toObject === 'function' ? populated.toObject() : { ...populated };
    const authorObj =
        obj.authorId && typeof obj.authorId === 'object' ? sanitizeUser(obj.authorId) : null;

    let repostOfPost = null;
    if (obj.repostOf && typeof obj.repostOf === 'object') {
        const orig = obj.repostOf;
        const origAuthor = orig.authorId && typeof orig.authorId === 'object' ? sanitizeUser(orig.authorId) : null;
        repostOfPost = {
            ...orig,
            id: String(orig._id),
            authorId: origAuthor ? origAuthor.id : String(orig.authorId),
            author: origAuthor,
            likes: (orig.likes || []).map(String),
            bookmarks: (orig.bookmarks || []).map(String),
        };

        delete repostOfPost.viewedBy;
    }

    delete obj.viewedBy;
    return {
        ...obj,
        id: String(obj._id),
        authorId: authorObj ? authorObj.id : String(obj.authorId),
        author: authorObj,
        repostOf: repostOfPost ? repostOfPost.id : obj.repostOf ? String(obj.repostOf) : null,
        repostOfPost,
        parentPostId: obj.parentPostId ? String(obj.parentPostId) : null,
        likes: (obj.likes || []).map(String),
        bookmarks: (obj.bookmarks || []).map(String),
    };
}

export async function hydratePosts(postDocs) {
    return Promise.all(postDocs.map((doc) => hydratePost(doc)));
}

export async function pushNotification({ recipientId, actorId, type, postId = null }) {
    if (!recipientId || !actorId || String(recipientId) === String(actorId)) return;
    await Notification.create({
        recipientId,
        actorId,
        type,
        postId,
    });
}