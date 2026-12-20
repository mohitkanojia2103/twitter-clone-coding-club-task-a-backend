import OpenAI from 'openai';


let cachedClient = null;
let cachedKey = null;

function getClient() {
    const apiKey = process.env.OPENROUTER_API_KEY?.trim();
    if (!apiKey) return null;

    if (!cachedClient || cachedKey !== apiKey) {
        cachedKey = apiKey;
        cachedClient = new OpenAI({
            baseURL: 'https://openrouter.ai/api/v1',
            apiKey,
        });
    }

    return cachedClient;
}

export function hasOpenRouterKey() {
    return Boolean(process.env.OPENROUTER_API_KEY?.trim());
}


async function runSingleCompletion({ client, model, messages, timeoutMs }) {
    const start = Date.now();
    const completion = await client.chat.completions.create(
        {
            model,
            messages,
            max_tokens:2000
        },
        { timeout: timeoutMs }
    );
    
    
    const latencyMs = Date.now() - start;
    const content = completion.choices?.[0]?.message?.content?.trim() || '';
    if (!content) {
        throw new Error(`Model ${model} returned an empty response.`);
    }

    return {
        content,
        modelUsed: completion.model || model,
        promptTokens: completion.usage?.prompt_tokens || 0,
        completionTokens: completion.usage?.completion_tokens || 0,
        totalTokens: completion.usage?.total_tokens || 0,
        latencyMs,
    };
}

export async function callOpenRouter({
    model,
    messages,
    timeoutMs=30000

}) {
    const client = getClient();
    if (!client) {
        throw new Error('OPENROUTER_API_KEY is not configured.');
    }

    try {
        const result = await runSingleCompletion({
            client,
            model,
            messages,
            timeoutMs
        });
        return { ...result };
    } catch (err) {

        return {
            error: err.message,
        };
    }
}