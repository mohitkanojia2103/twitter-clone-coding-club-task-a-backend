import mongoose from "mongoose";

const aiMessageMetaSchema = new mongoose.Schema(
    {
        postId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Post",
            required: true,
        },
        triggeredTag: { type: String, required: true },
        routedCategory: {
            type: String,
            enum: [
                "coding",
                "reasoning",
                "creative",
                "factual",
                "direct",
                "auto-routed",
            ],
            default: "auto-routed",
        },
        provider: { type: String, default: "openrouter" },
        modelName: { type: String, required: true },
        promptTokens: { type: Number, default: 0 },
        completionTokens: { type: Number, default: 0 },
        latencyMs: { type: Number, default: 0 },
        fallbackUsed: { type: Boolean, default: false },
    },
    { timestamps: true },
);

export const AIMessageMeta = mongoose.model(
    "AIMessageMeta",
    aiMessageMetaSchema,
);
