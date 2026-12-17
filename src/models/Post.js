import mongoose from 'mongoose';

const postSchema = new mongoose.Schema(
    {
        seedKey: { type: String, unique: true, sparse: true },
        authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
        content: { type: String, default: '', maxlength: 500 },
        parentPostId: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', default: null, index: true },
        repostOf: { type: mongoose.Schema.Types.ObjectId, ref: 'Post', default: null },
        likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        bookmarks: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        repostsCount: { type: Number, default: 0 },
        repliesCount: { type: Number, default: 0 },
        viewsCount: { type: Number, default: 1 },
        viewedBy: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        hashtags: [{ type: String, index: true }],
        mentions: [{ type: String }],
        aiMeta: { type: mongoose.Schema.Types.ObjectId, ref: 'AIMessageMeta', default: null },
    },
    { timestamps: true }
);

postSchema.index({ createdAt: -1 });

export const Post = mongoose.model('Post', postSchema);