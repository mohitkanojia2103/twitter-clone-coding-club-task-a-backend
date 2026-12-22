import { createClient } from 'redis';

let client = null;

export async function connectRedis() {
    if (client?.isOpen) return client;

    client = createClient({
        url: process.env.REDIS_URL,
        socket: {
            reconnectStrategy: (retries) => {
                if (retries >= 2) {
                    return new Error('Redis unreachable');
                }
                return 500; // 500ms 
            },
        },
    });

    client.on('error', (err) => {
        console.error('Redis error:', err.message);
    });

    client.on('ready', () => {
        console.log('Redis connected');
    });

    try {
        await client.connect();
    } catch (err) {
        console.log('Redis unavailable', err.message);
    }

    return client;
}

export async function cacheGet(key) {
    if (!client?.isReady) return null;
    try {
        const raw = await client.get(key);
        return raw ? JSON.parse(raw) : null;
    } catch(err) {
        return null;
    }
}

export async function cacheSet(key, value, ttlSeconds = 60) {
    if (!client?.isReady) return;
    try {
        await client.set(key, JSON.stringify(value), { EX: ttlSeconds });
    } catch(err) {
        console.log(err);
    }
}

export async function cacheDel(...keys) {
    if (!client?.isReady || keys.length === 0) return;
    try {
        await client.del(keys);
    } catch(err) {
        console.log(err);
    }
}

