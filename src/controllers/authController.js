import { User } from '../models/User.js';
import { sanitizeUser } from '../utils/formatters.js';
import { validatePassword } from '../utils/passwordValidator.js';

export async function signup(req, res) {
    try {
        const { username, password } = req.body || {};
        if (!username || typeof username !== 'string' || !username.trim()) {
            return res.status(400).json({ error: 'Username is required.' });
        }

        const passwordCheck = validatePassword(password);
        if (!passwordCheck.valid) {
            return res.status(400).json({
                error: passwordCheck.errors[0],
                details: passwordCheck.errors,
            });
        }

        const cleanUsername = username.trim();
        const existing = await User.findOne({
            username: { $regex: new RegExp(`^${cleanUsername.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i') },
        });
        if (existing) {
            return res.status(409).json({ error: 'Username is already taken.' });
        }

        let baseHandle = cleanUsername.toLowerCase().replace(/[^a-z0-9_]/g, '') || 'user';
        const handleExists = await User.findOne({ handle: baseHandle });
        if (handleExists) {
            baseHandle = `${baseHandle}_${Math.floor(100 + Math.random() * 900)}`;
        }

        const newUser = await User.create({
            username: cleanUsername,
            password: password.trim(),
            handle: baseHandle,
            name: cleanUsername,
            onboarded: false,
        });

        return res.status(201).json({ user: sanitizeUser(newUser) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export async function login(req, res) {
    try {
        const { username, identifier, password } = req.body;
        const rawLogin = (identifier || username || '').trim().toLowerCase().replace(/^@/, '');

        if (!rawLogin || !password) {
            return res.status(400).json({ error: 'Username/handle and password are required.' });
        }

        const escaped = rawLogin.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const user = await User.findOne({
            isAI: false,
            password,
            $or: [
                { handle: rawLogin },
                { username: { $regex: new RegExp(`^${escaped}$`, 'i') } },
            ],
        });

        if (!user) {
            return res.status(401).json({ error: 'Invalid credentials.' });
        }

        return res.json({ user: sanitizeUser(user) });
    } catch (err) {
        return res.status(500).json({ error: err.message });
    }
}

export function getMe(req, res) {
    return res.json({ user: sanitizeUser(req.user) });
}