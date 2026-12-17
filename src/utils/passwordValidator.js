export const PASSWORD_RULES = [
    {
        key: 'minLength',
        message: 'Password must be at least 8 characters long.',
        test: (pw) => pw.length >= 8,
    },
    {
        key: 'maxLength',
        message: 'Password must be 100 characters or fewer.',
        test: (pw) => pw.length <= 100,
    },
    {
        key: 'uppercase',
        message: 'Password must include at least one uppercase letter (A-Z).',
        test: (pw) => /[A-Z]/.test(pw),
    },
    {
        key: 'lowercase',
        message: 'Password must include at least one lowercase letter (a-z).',
        test: (pw) => /[a-z]/.test(pw),
    },
    {
        key: 'number',
        message: 'Password must include at least one number (0-9).',
        test: (pw) => /[0-9]/.test(pw),
    },
    {
        key: 'special',
        message: 'Password must include at least one special character (e.g. !@#$%).',
        test: (pw) => /[^A-Za-z0-9\s]/.test(pw),
    },
    {
        key: 'noSpaces',
        message: 'Password must not contain spaces.',
        test: (pw) => !/\s/.test(pw),
    },
];

export function validatePassword(password) {
    if (typeof password !== 'string' || password.length === 0) {
        return { valid: false, errors: ['Password is required.'] };
    }

    const errors = PASSWORD_RULES.filter((rule) => !rule.test(password)).map(
        (rule) => rule.message
    );

    return {
        valid: errors.length === 0,
        errors,
    };
}