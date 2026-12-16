import { mockData, sanitizeUser } from '../data/mockData.js';

export function signup(req, res) {
    const { username, password } = req.body;
    if (!username?.trim() || !password?.trim()) {
        return res.status(400).json({ error: 'Username and password are required.' });
    }

    const cleanUsername = username.trim();
    const exists = mockData.users.some(
        (u) => u.username.toLowerCase() === cleanUsername.toLowerCase()
    );
    if (exists) {
        return res.status(409).json({ error: 'Username is already taken.' });
    }

    let baseHandle = cleanUsername.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'user';
    if (mockData.users.some((u) => u.handle.toLowerCase() === baseHandle)) {
        baseHandle = `${baseHandle}_${Math.floor(100 + Math.random() * 900)}`;
    }

    const newUser = {
        id: `u_${Date.now()}`,
        username: cleanUsername,
        password: password.trim(),
        handle: baseHandle,
        name: cleanUsername,
        bio: '',
        avatarColor: '#1D9BF0',
        isAI: false,
        aiProvider: null,
        followers: [],
        following: [],
        onboarded: false,
        createdAt: new Date().toISOString(),
    };

    mockData.users.push(newUser);
    return res.status(201).json({ user: sanitizeUser(newUser) });
}

export function login(req, res) {
    const { username, identifier, password } = req.body;
    const rawLogin = (identifier || username || '').trim().toLowerCase().replace(/^@/, '');

    if (!rawLogin || !password) {
        return res.status(400).json({ error: 'Username/handle and password are required.' });
    }

    const user = mockData.users.find(
        (u) =>
            !u.isAI &&
            (u.username.toLowerCase() === rawLogin || u.handle.toLowerCase() === rawLogin) &&
            u.password === password
    );

    if (!user) {
        return res.status(401).json({ error: 'Invalid credentials.' });
    }

    return res.json({ user: sanitizeUser(user) });
}

export function getMe(req, res) {
    return res.json({ user: sanitizeUser(req.user) });
}