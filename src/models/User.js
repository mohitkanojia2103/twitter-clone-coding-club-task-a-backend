import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
    {
        username: { type: String, required: true, unique: true, trim: true },
        password: { type: String, required: true },
        handle: { type: String, required: true, unique: true, lowercase: true, trim: true },
        name: { type: String, required: true, trim: true },
        bio: { type: String, default: '', maxlength: 200 },
        avatarColor: { type: String, default: '#1D9BF0' },
        isAI: { type: Boolean, default: false },
        aiProvider: {
            type: String,
            enum: ['grok', null],
            default: null,
        },
        followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
        onboarded: { type: Boolean, default: false },
    },
    { timestamps: true }
);

export const User = mongoose.model('User', userSchema);