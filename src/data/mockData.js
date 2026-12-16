

export const INITIAL_USERS = [
    {
        id: "u_grok",
        username: "grok",
        password: "password123",
        handle: "grok",
        name: "Grok",
        bio: "Twitter AI. Capable of anything",
        avatarColor: "#0F1419",
        followers: ["u_messi", "u_ronaldo", "u_neymar", "u_mohit"],
        following: [],
        onboarded: true,
        createdAt: "2026-01-10T08:00:00Z",
    },
    {
        id: "u_messi",
        username: "messi",
        password: "password123",
        handle: "goat_messi",
        name: "Lionel Messi",
        bio: "Barca -> Paris -> Miami",
        avatarColor: "#1D9BF0",
        followers: ["u_mohit", "u_ronaldo", "u_neymar"],
        following: ["u_grok", "u_mohit", "u_neymar"],
        onboarded: true,
        createdAt: "2026-02-01T10:30:00Z",
    },
    {
        id: "u_ronaldo",
        username: "ronaldo",
        password: "password123",
        handle: "ronaldosuiii",
        name: "Cristiano Ronaldo",
        bio: "Sporting -> ManUTD -> Madrid -> Juventus -> ManUTD -> AlNassr",
        avatarColor: "#00BA7C",
        followers: ["u_mohit", "u_neymar"],
        following: ["u_grok", "u_mohit", "u_messi", "u_neymar"],
        onboarded: true,
        createdAt: "2026-02-04T14:20:00Z",
    },
    {
        id: "u_neymar",
        username: "neymar",
        password: "password123",
        handle: "njrneymar",
        name: "Neymar Junior",
        bio: "Santos -> Barca -> Paris -> AlHilal -> Santos",
        avatarColor: "#F91880",
        followers: ["u_messi", "u_ronaldo", "u_mohit"],
        following: ["u_grok", "u_mohit", "u_messi", "u_ronaldo"],
        onboarded: true,
        createdAt: "2026-02-12T09:00:00Z",
    },
    {
        id: "u_mohit",
        username: "mohit32kanojia",
        password: "password123",
        handle: "mohit32kanojia",
        name: "Mohit Kanojia",
        bio: "Prayas -> Satpula Sporting",
        avatarColor: "#7856FF",
        followers: ["u_grok", "u_messi", "u_neymar", "u_ronaldo"],
        following: ["u_grok", "u_messi", "u_neymar", "u_ronaldo"],
        onboarded: true,
        createdAt: "2026-01-15T12:00:00Z",
    },
];

export const INITIAL_POSTS = [
    {
        id: "p_1",
        authorId: "u_messi",
        content:
            "@grok What a game today",
        parentPostId: null,
        repostOf: null,
        likes: ["u_mohit", "u_neymar", "u_messi"],
        bookmarks: ["u_ronaldo"],
        repostsCount: 14,
        repliesCount: 2,
        viewsCount: 412,
        hashtags: ["#LaLiga", "#Barca"],
        mentions: ["@grok"],
        aiMeta: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 140).toISOString(),
    },
    {
        id: "p_2",
        authorId: "u_messi",
        content:
            "Chilling after the match",
        parentPostId: null,
        repostOf: null,
        likes: ["u_neymar", "u_mohit"],
        bookmarks: [],
        repostsCount: 4,
        repliesCount: 1,
        viewsCount: 189,
        hashtags: ["#Comeback", "#Mantality"],
        mentions: ["@grok"],
        aiMeta: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 65).toISOString(),
    },
    {
        id: "p_3",
        authorId: "u_ronaldo",
        content:
            "Will come back stronger. @grok , show them my 5 champions league",
        parentPostId: "p_2",
        repostOf: null,
        likes: ["u_neymar", "u_mohit", "u_messi"],
        bookmarks: ["u_neymar"],
        repostsCount: 6,
        repliesCount: 0,
        viewsCount: 154,
        hashtags: [],
        mentions: [],
        aiMeta: {
            triggeredTag: "@grok",
            routedCategory: "reasoning",
            modelName: "openrouter/auto-routed",
            latencyMs: 340,
        },
        createdAt: new Date(Date.now() - 1000 * 60 * 64).toISOString(),
    },
    {
        id: "p_4",
        authorId: "u_neymar",
        content:
            "Saw some crazy rainbows today. But not sky",
        parentPostId: null,
        repostOf: null,
        likes: ["u_messi", "u_ronaldo", "u_mohit"],
        bookmarks: ["u_mohit"],
        repostsCount: 9,
        repliesCount: 0,
        viewsCount: 276,
        hashtags: ["#SkillPlay"],
        mentions: [],
        aiMeta: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 32).toISOString(),
    },
    {
        id: "p_5",
        authorId: "u_neymar",
        content:
            "But Team >>> goals and skills",
        parentPostId: null,
        repostOf: null,
        likes: ["u_messi", "u_neymar", "u_mohit"],
        bookmarks: [],
        repostsCount: 2,
        repliesCount: 1,
        viewsCount: 98,
        hashtags: ["#Barca", "#Teamwork"],
        mentions: [],
        aiMeta: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
    },
    {
        id: "p_6",
        authorId: "u_mohtit",
        content:
            "Guys be professional",
        parentPostId: null,
        repostOf: null,
        likes: ["u_messi", "u_ronaldo", "u_neymar"],
        bookmarks: [],
        repostsCount: 3,
        repliesCount: 0,
        viewsCount: 84,
        hashtags: [],
        mentions: [],
        aiMeta: null,
        createdAt: new Date(Date.now() - 1000 * 60 * 17).toISOString(),
    },
];

export const INITIAL_NOTIFICATIONS = [
    {
        id: "n_1",
        recipientId: "u_ronaldo",
        actorId: "u_grok",
        type: "ai_reply",
        postId: "p_3",
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 64).toISOString(),
    },
    {
        id: "n_2",
        recipientId: "u_mohit",
        actorId: "u_messi",
        type: "like",
        postId: "p_6",
        read: false,
        createdAt: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
    },
    {
        id: "n_3",
        recipientId: "u_mohit",
        actorId: "u_ronaldo",
        type: "like",
        postId: "p_6",
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    },
    {
        id: "n_4",
        recipientId: "u_mohit",
        actorId: "u_neymar",
        type: "like",
        postId: "p_6",
        read: true,
        createdAt: new Date(Date.now() - 1000 * 60 * 180).toISOString(),
    },
];
export const mockData = {
    users: INITIAL_USERS,
    posts: INITIAL_POSTS,
    notifications: INITIAL_NOTIFICATIONS
}

export function sanitizeUser(user) {
    if (!user) return null;
    const { password, ...safeUser } = user;
    return safeUser;
}

export function hydratePost(post) {
    if (!post) return null;
    const author = sanitizeUser(mockData.users.find((u) => u.id === post.authorId));
    let repostOfPost = null;
    if (post.repostOf) {
        const original = mockData.posts.find((p) => p.id === post.repostOf);
        if (original) {
            repostOfPost = {
                ...original,
                author: sanitizeUser(mockData.users.find((u) => u.id === original.authorId)),
            };
        }
    }
    return {
        ...post,
        author,
        repostOfPost,
    };
}

export function pushNotification({ recipientId, actorId, type, postId = null }) {
    if (!recipientId || recipientId === actorId) return;
    mockData.notifications.unshift({
        id: `n_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        recipientId,
        actorId,
        type,
        postId,
        read: false,
        createdAt: new Date().toISOString(),
    });
}