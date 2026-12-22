import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { User } from './src/models/User.js';
import { Post } from './src/models/Post.js';
import { AIMessageMeta } from './src/models/AIMessageMeta.js';
import { Notification } from './src/models/Notification.js';

dotenv.config();

const SEED_USERS = [
    {
        username: 'grok',
        password: 'password123',
        handle: 'grok',
        name: 'Grok',
        bio: 'Intelligent AI assistant. Tag @grok in any football thread for instant stats, tactics & match analysis.',
        avatarColor: '#0F1419',
        isAI: true,
        aiProvider: 'grok',
        onboarded: true,
    },
    {
        username: 'code_ai',
        password: 'password123',
        handle: 'code_ai',
        name: 'Code AI',
        bio: 'Intelligent AI assistant. Tag @code_ai in any thread for coding related queries.',
        avatarColor: '#0F1419',
        isAI: true,
        aiProvider: 'code_ai',
        onboarded: true,
    },
    {
        username: 'creative_ai',
        password: 'password123',
        handle: 'creative_ai',
        name: 'Creative AI',
        bio: 'Intelligent AI assistant. Tag @creative_ai in any thread for creative help.',
        avatarColor: '#0F1419',
        isAI: true,
        aiProvider: 'creative_ai',
        onboarded: true,
    },
    {
        username: 'factcheck_ai',
        password: 'password123',
        handle: 'factcheck_ai',
        name: 'Fact Check AI',
        bio: 'Intelligent AI assistant. Tag @factcheck_ai in any thread for fact check queries.',
        avatarColor: '#0F1419',
        isAI: true,
        aiProvider: 'factcheck_ai',
        onboarded: true,
    },
    {
        username: 'gharwala_ai',
        password: 'password123',
        handle: 'gharwala_ai',
        name: 'Ghar Wala AI',
        bio: 'Intelligent AI assistant. Tag @gharwala_ai in any thread for generic queries.',
        avatarColor: '#0F1419',
        isAI: true,
        aiProvider: 'gharwala_ai',
        onboarded: true,
    },
    {
        username: 'mohit32kanojia',
        password: 'password123',
        handle: 'mohit32kanojia',
        name: 'Mohit Kanojia',
        bio: 'Die-hard football fan · MSN era enthusiast · Following the GOAT @messi.',
        avatarColor: '#1D9BF0',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'beingsalmankhan',
        password: 'password123',
        handle: 'beingsalmankhan',
        name: 'Salman Khan',
        bio: 'Film actor, artist, painter, humanitarian.',
        avatarColor: '#1D9BF0',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'messi',
        password: 'password123',
        handle: 'messi',
        name: 'Lionel Messi',
        bio: 'World Champion 🇦🇷 · 8x Ballon d’Or · Left foot magic & family first. #Football #GOAT',
        avatarColor: '#00A3E0',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'neymarjr',
        password: 'password123',
        handle: 'neymarjr',
        name: 'Neymar Jr',
        bio: 'Ousadia & Alegria 🇧🇷 · Joga Bonito forever. #NeymarJr #Football',
        avatarColor: '#009C3B',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'luissuarez',
        password: 'password123',
        handle: 'luissuarez',
        name: 'Luis Suárez',
        bio: 'El Pistolero 🇺🇾 · Striker life, nutmegs, and unforgettable MSN nights.',
        avatarColor: '#0038A8',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'kmbappe',
        password: 'password123',
        handle: 'kmbappe',
        name: 'Kylian Mbappé',
        bio: 'KM9 🇫🇷 · Pace, precision, and chasing European glory.',
        avatarColor: '#0F1419',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'cristiano',
        password: 'password123',
        handle: 'cristiano',
        name: 'Cristiano Ronaldo',
        bio: 'CR7 🇵🇹 · Hard work beats talent. Chasing 1,000 career goals. SIUUU!',
        avatarColor: '#DA291C',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'erlinghaaland',
        password: 'password123',
        handle: 'erlinghaaland',
        name: 'Erling Haaland',
        bio: 'Norwegian goal machine 🇳🇴 · Tap-ins, thunderbolts, and clean sheets.',
        avatarColor: '#6CABDD',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'judebellingham',
        password: 'password123',
        handle: 'judebellingham',
        name: 'Jude Bellingham',
        bio: 'Midfield engine 🏴󠁧󠁢󠁥󠁮󠁧󠁿 · Box-to-box & late winners under the lights.',
        avatarColor: '#7856FF',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'lamineyamal',
        password: 'password123',
        handle: 'lamineyamal',
        name: 'Lamine Yamal',
        bio: '304 🇪🇸 · Cutting inside on the left foot and enjoying every minute on the pitch.',
        avatarColor: '#A50044',
        isAI: false,
        onboarded: true,
    },
    {
        username: 'kevindebruyne',
        password: 'password123',
        handle: 'kevindebruyne',
        name: 'Kevin De Bruyne',
        bio: 'KDB 🇧🇪 · Let me talk! Scanning half-spaces for the next assist.',
        avatarColor: '#00BA7C',
        isAI: false,
        onboarded: true,
    },
];

const SEED_POSTS = [
    {
        seedKey: 'seed_post_01',
        authorHandle: 'messi',
        content:
            'Nothing beats the joy of stepping onto the pitch with friends who understand the game without even looking up. Grateful for every chapter! #Football #MSN',
        likesHandles: ['mohit32kanojia', 'neymarjr', 'luissuarez', 'lamineyamal', 'kevindebruyne'],
        repostsCount: 42,
        viewsCount: 1850,
        minutesAgo: 320,
    },
    {
        seedKey: 'seed_post_02',
        authorHandle: 'mohit32kanojia',
        content:
            'Still undefeated in pure chemistry: @grok summarize the 2014-15 MSN trio (@messi, @luissuarez, @neymarjr) goal tally in 2 crisp sentences! #MSN #Football',
        likesHandles: ['messi', 'neymarjr', 'luissuarez'],
        repostsCount: 14,
        viewsCount: 620,
        minutesAgo: 280,
    },
    {
        seedKey: 'seed_post_03',
        authorHandle: 'grok',
        parentSeedKey: 'seed_post_02',
        content:
            'In 2014–15, Lionel Messi (58), Neymar Jr (39), and Luis Suárez (25) combined for a record-shattering 122 goals across all competitions to fire Barcelona to a historic continental treble. Their selfless link-up play and fluid positional rotation made them arguably the most lethal front three in football history.',
        likesHandles: ['mohit32kanojia', 'messi', 'neymarjr', 'luissuarez'],
        repostsCount: 19,
        viewsCount: 540,
        minutesAgo: 279,
        aiMeta: {
            triggeredTag: '@grok',
            routedCategory: 'reasoning',
            modelName: 'grok',
            latencyMs: 295,
        },
    },
    {
        seedKey: 'seed_post_04',
        authorHandle: 'neymarjr',
        content:
            'Training session nutmegs never get old! @luissuarez still owes me lunch after today’s rondo 👀🔥 #JogaBonito #Football',
        likesHandles: ['mohit32kanojia', 'messi', 'luissuarez', 'kmbappe', 'lamineyamal'],
        repostsCount: 27,
        viewsCount: 980,
        minutesAgo: 245,
    },
    {
        seedKey: 'seed_post_05',
        authorHandle: 'luissuarez',
        parentSeedKey: 'seed_post_04',
        content:
            'Hahaha check the VAR replay hermano, the ball never crossed the line! Tell @messi to be the referee next time 😂 #MSN',
        likesHandles: ['mohit32kanojia', 'messi', 'neymarjr'],
        repostsCount: 15,
        viewsCount: 610,
        minutesAgo: 240,
    },
    {
        seedKey: 'seed_post_06',
        authorHandle: 'kmbappe',
        content:
            '@grok what separates an elite counter-attacking forward in Champions League knockout nights? Give me 3 tactical keys. #UCL #Football',
        likesHandles: ['mohit32kanojia', 'cristiano', 'judebellingham', 'erlinghaaland'],
        repostsCount: 16,
        viewsCount: 730,
        minutesAgo: 210,
    },
    {
        seedKey: 'seed_post_07',
        authorHandle: 'grok',
        parentSeedKey: 'seed_post_06',
        content:
            '1) Curved blind-side runs to beat the offside trap at top speed; 2) First-touch acceleration into open half-spaces before defenders set; 3) Composed near-post finishing under fatigue.',
        likesHandles: ['kmbappe', 'mohit32kanojia', 'erlinghaaland'],
        repostsCount: 11,
        viewsCount: 490,
        minutesAgo: 209,
        aiMeta: {
            triggeredTag: '@grok',
            routedCategory: 'direct',
            modelName: 'grok',
            latencyMs: 185,
        },
    },
    {
        seedKey: 'seed_post_08',
        authorHandle: 'cristiano',
        content:
            'Discipline in recovery is what keeps you sharp in the 90th minute. Every training rep counts when you are chasing history. #CR7 #Football',
        likesHandles: ['mohit32kanojia', 'kmbappe', 'judebellingham', 'erlinghaaland'],
        repostsCount: 38,
        viewsCount: 1620,
        minutesAgo: 185,
    },
    {
        seedKey: 'seed_post_09',
        authorHandle: 'mohit32kanojia',
        content:
            '@grok compare @messi dropping deep as a false nine vs @erlinghaaland pinning both center-backs in a modern 4-3-3. #Tactics #Football',
        likesHandles: ['messi', 'erlinghaaland', 'kevindebruyne', 'judebellingham'],
        repostsCount: 12,
        viewsCount: 440,
        minutesAgo: 160,
    },
    {
        seedKey: 'seed_post_10',
        authorHandle: 'grok',
        parentSeedKey: 'seed_post_09',
        content:
            'Messi’s false-nine role creates a 4v3 midfield overload, forcing center-backs to step out and leaving wide channels open for runners like Neymar or Mbappé. Haaland’s vertical gravity does the opposite—pinning the defensive line deep to open pockets between the lines for creators like De Bruyne.',
        likesHandles: ['mohit32kanojia', 'messi', 'erlinghaaland', 'kevindebruyne'],
        repostsCount: 17,
        viewsCount: 415,
        minutesAgo: 159,
        aiMeta: {
            triggeredTag: '@grok',
            routedCategory: 'reasoning',
            modelName: 'grok',
            latencyMs: 410,
        },
    },
    {
        seedKey: 'seed_post_11',
        authorHandle: 'messi',
        parentSeedKey: 'seed_post_10',
        content:
            'Great breakdown @mohit32kanojia! Having explosive teammates stretching the backline makes finding those pockets so much easier. #Football #Tactics',
        likesHandles: ['mohit32kanojia', 'neymarjr', 'luissuarez', 'kevindebruyne'],
        repostsCount: 31,
        viewsCount: 1120,
        minutesAgo: 152,
    },
    {
        seedKey: 'seed_post_12',
        authorHandle: 'kevindebruyne',
        content:
            'When @erlinghaaland starts his sprint before the midfielder even lifts his head, all you have to do is weight the pass into space. #Playmaker #Football',
        likesHandles: ['mohit32kanojia', 'erlinghaaland', 'messi', 'judebellingham'],
        repostsCount: 21,
        viewsCount: 840,
        minutesAgo: 130,
    },
    {
        seedKey: 'seed_post_13',
        authorHandle: 'erlinghaaland',
        parentSeedKey: 'seed_post_12',
        content:
            'Keep feeding the assists @kevindebruyne and I will keep putting them away! 🎯⚽ #Football',
        likesHandles: ['mohit32kanojia', 'kevindebruyne', 'kmbappe'],
        repostsCount: 18,
        viewsCount: 695,
        minutesAgo: 125,
    },
    {
        seedKey: 'seed_post_14',
        authorHandle: 'lamineyamal',
        content:
            'Grew up rewatching @messi and @neymarjr highlights on repeat—now living the dream every matchday! Never stop believing. #Football #JogaBonito',
        likesHandles: ['mohit32kanojia', 'messi', 'neymarjr', 'judebellingham'],
        repostsCount: 29,
        viewsCount: 1090,
        minutesAgo: 100,
    },
    {
        seedKey: 'seed_post_15',
        authorHandle: 'judebellingham',
        content:
            'Big European nights, last-minute winners, and 80,000 fans roaring—nothing compares to this sport. #UCL #Football',
        likesHandles: ['mohit32kanojia', 'kmbappe', 'cristiano', 'lamineyamal'],
        repostsCount: 24,
        viewsCount: 910,
        minutesAgo: 75,
    },
    {
        seedKey: 'seed_post_16',
        authorHandle: 'mohit32kanojia',
        content:
            '@grok write a punchy 1-sentence stadium banner slogan celebrating @messi, @neymarjr, and @luissuarez together again. #MSN #GOAT',
        likesHandles: ['messi', 'neymarjr', 'luissuarez'],
        repostsCount: 9,
        viewsCount: 330,
        minutesAgo: 50,
    },
    {
        seedKey: 'seed_post_17',
        authorHandle: 'grok',
        parentSeedKey: 'seed_post_16',
        content:
            '"Three nations, one heartbeat, endless magic—Messi, Suárez, and Neymar turned football into pure art."',
        likesHandles: ['mohit32kanojia', 'messi', 'neymarjr', 'luissuarez'],
        repostsCount: 13,
        viewsCount: 295,
        minutesAgo: 49,
        aiMeta: {
            triggeredTag: '@grok',
            routedCategory: 'direct',
            modelName: 'grok',
            latencyMs: 250,
        },
    },
    {
        seedKey: 'seed_post_18',
        authorHandle: 'mohit32kanojia',
        content:
            'Watching @messi curl a free kick into the top corner while @kmbappe and @lamineyamal light up the wings—football is in golden hands! #Football #GOAT',
        likesHandles: ['messi', 'kmbappe', 'lamineyamal', 'neymarjr', 'luissuarez'],
        repostsCount: 22,
        viewsCount: 780,
        minutesAgo: 18,
    },
    {
        seedKey: 'seed_post_19',
        authorHandle: 'beingsalmankhan',
        content: `It's done bro.`,
        likesHandles: ['mohit32kanojia', 'messi', 'neymarjr'],
        repostsCount: 35,
        viewsCount: 1420,
        minutesAgo: 15,
    },
    {
        seedKey: 'seed_post_20',
        authorHandle: 'beingsalmankhan',
        content: 'enjoy',
        likesHandles: ['mohit32kanojia', 'cristiano'],
        repostsCount: 28,
        viewsCount: 1180,
        minutesAgo: 130,
    },
    {
        seedKey: 'seed_post_21',
        authorHandle: 'beingsalmankhan',
        content: 'Let it go na',
        likesHandles: ['mohit32kanojia', 'luissuarez'],
        repostsCount: 24,
        viewsCount: 960,
        minutesAgo: 140,
    },
    {
        seedKey: 'seed_post_22',
        authorHandle: 'beingsalmankhan',
        content: 'Thought for today , aaj bhi kuch mat socho',
        likesHandles: ['mohit32kanojia', 'kmbappe', 'neymarjr'],
        repostsCount: 41,
        viewsCount: 1650,
        minutesAgo: 150,
    },
    {
        seedKey: 'seed_post_23',
        authorHandle: 'beingsalmankhan',
        content: 'Does nt matter yaar',
        likesHandles: ['mohit32kanojia', 'erlinghaaland'],
        repostsCount: 19,
        viewsCount: 840,
        minutesAgo: 140,
    },
    {
        seedKey: 'seed_post_24',
        authorHandle: 'beingsalmankhan',
        content: "Zinta's team won kya",
        likesHandles: ['mohit32kanojia', 'messi', 'lamineyamal'],
        repostsCount: 33,
        viewsCount: 1310,
        minutesAgo: 50,
    },
    {
        seedKey: 'seed_post_25',
        authorHandle: 'lamineyamal',
        content:
            'WHAT A NIGHT! Spain wins the World Cup! 🏆🇪🇸 Still cannot believe we brought the trophy home for every fan watching back in Spain. Dream come true! #Spain #WorldCup #Football',
        likesHandles: [
            'mohit32kanojia',
            'messi',
            'neymarjr',
            'luissuarez',
            'judebellingham',
            'kmbappe',
        ],
        repostsCount: 185,
        viewsCount: 5420,
        minutesAgo: 44,
    },
    {
        seedKey: 'seed_post_26',
        authorHandle: 'mohit32kanojia',
        parentSeedKey: 'seed_post_25',
        content:
            'Pure dominance from start to finish! Spain lifting the World Cup with @lamineyamal leading the attack is unforgettable. #Spain #WorldCup',
        likesHandles: ['lamineyamal', 'messi', 'kevindebruyne'],
        repostsCount: 36,
        viewsCount: 1290,
        minutesAgo: 42,
    },
    {
        seedKey: 'seed_post_27',
        authorHandle: 'kevindebruyne',
        content:
            'The tempo and press-resistance of Spain’s midfield is a joy to watch. One-touch passing under pressure at the highest level. #Spain #Tactics #Football',
        likesHandles: ['mohit32kanojia', 'lamineyamal', 'messi', 'erlinghaaland'],
        repostsCount: 29,
        viewsCount: 1140,
        minutesAgo: 38,
    },
    {
        seedKey: 'seed_post_28',
        authorHandle: 'judebellingham',
        content:
            'Respect to Spain—tough battles every time we meet on the big stage, and that keeps everyone raising their level. #Spain #Football',
        likesHandles: ['mohit32kanojia', 'lamineyamal', 'cristiano', 'kmbappe'],
        repostsCount: 25,
        viewsCount: 980,
        minutesAgo: 34,
    },
    {
        seedKey: 'seed_post_29',
        authorHandle: 'messi',
        content:
            'Barca will always be home to me. Watching the next generation wear those colors and play with courage makes me so proud. #Barca #Football',
        likesHandles: ['mohit32kanojia', 'lamineyamal', 'neymarjr', 'luissuarez'],
        repostsCount: 94,
        viewsCount: 3240,
        minutesAgo: 30,
    },
    {
        seedKey: 'seed_post_30',
        authorHandle: 'lamineyamal',
        content:
            'Early morning session done at Barca training ground! Working on cutting inside and curling it just like @messi did every weekend. #Barca #Football',
        likesHandles: ['mohit32kanojia', 'messi', 'neymarjr', 'luissuarez'],
        repostsCount: 58,
        viewsCount: 1940,
        minutesAgo: 25,
    },
    {
        seedKey: 'seed_post_31',
        authorHandle: 'mohit32kanojia',
        content:
            'From the iconic Barca nights with @messi, @neymarjr, and @luissuarez to @lamineyamal carrying the torch—nothing hits like Barca football! #Barca #Spain #Football',
        likesHandles: ['messi', 'neymarjr', 'luissuarez', 'lamineyamal'],
        repostsCount: 31,
        viewsCount: 1050,
        minutesAgo: 21,
    },
];

async function seed() {
    const uri = process.env.MONGODB_URI;
    await mongoose.connect(uri);
    console.log('Connected to MongoDB for seeding...');

    // 1. Upsert users 
    const userMap = {};
    for (const u of SEED_USERS) {
        const doc = await User.findOneAndUpdate(
            { handle: u.handle },
            { $setOnInsert: u },
            { upsert: true, new: true }
        );
        userMap[u.handle] = doc;
    }


    const followPairs = [
        ['mohit32kanojia', ['messi']],
        ['messi', ['mohit32kanojia', 'neymarjr', 'luissuarez', 'lamineyamal', 'grok']],
        ['neymarjr', ['mohit32kanojia', 'messi', 'luissuarez', 'kmbappe', 'grok']],
        ['luissuarez', ['mohit32kanojia', 'messi', 'neymarjr']],
        ['kmbappe', ['mohit32kanojia', 'messi', 'neymarjr', 'cristiano', 'judebellingham', 'grok']],
        ['cristiano', ['mohit32kanojia', 'kmbappe', 'judebellingham', 'grok']],
        ['erlinghaaland', ['mohit32kanojia', 'kevindebruyne', 'messi', 'kmbappe']],
        ['judebellingham', ['mohit32kanojia', 'kmbappe', 'cristiano', 'lamineyamal']],
        ['lamineyamal', ['mohit32kanojia', 'messi', 'neymarjr', 'judebellingham']],
        ['kevindebruyne', ['mohit32kanojia', 'erlinghaaland', 'messi', 'grok']],
        ['grok', ['mohit32kanojia']],
    ];

    for (const [followerHandle, targetHandles] of followPairs) {
        const follower = userMap[followerHandle];
        const targetIds = targetHandles.map((h) => userMap[h]?._id).filter(Boolean);
        await User.updateOne({ _id: follower._id }, { $addToSet: { following: { $each: targetIds } } });
        await User.updateMany(
            { _id: { $in: targetIds } },
            { $addToSet: { followers: follower._id } }
        );
    }

    // only messi in my following list
    await User.updateOne(
        { _id: userMap.mohit32kanojia._id },
        { $set: { following: [userMap.messi._id] } }
    );

    // Upsert posts & threaded replies 
    const postMap = {};
    const replyCountTracker = {};

    for (const item of SEED_POSTS) {
        const author = userMap[item.authorHandle];
        const parentPost = item.parentSeedKey ? postMap[item.parentSeedKey] : null;
        const hashtags = Array.from(new Set(item.content.match(/#[a-zA-Z0-9_]+/g) || []));
        const mentions = Array.from(
            new Set((item.content.match(/@[a-zA-Z0-9_]+/g) || []).map((m) => m.toLowerCase()))
        );
        const likeIds = (item.likesHandles || []).map((h) => userMap[h]?._id).filter(Boolean);
        const createdAt = new Date(Date.now() - item.minutesAgo * 60 * 1000);

        let postDoc = await Post.findOne({ seedKey: item.seedKey });
        if (!postDoc) {
            postDoc = await Post.create({
                seedKey: item.seedKey,
                authorId: author._id,
                content: item.content,
                parentPostId: parentPost ? parentPost._id : null,
                likes: likeIds,
                bookmarks: item.seedKey === 'seed_post_01' ? [userMap.mohit32kanojia._id] : [],
                repostsCount: item.repostsCount || 0,
                repliesCount: 0,
                viewsCount: item.viewsCount || 10,
                hashtags,
                mentions,
                createdAt,
                updatedAt: createdAt,
            });

            if (item.aiMeta) {
                const meta = await AIMessageMeta.create({
                    postId: postDoc._id,
                    triggeredTag: item.aiMeta.triggeredTag,
                    routedCategory: item.aiMeta.routedCategory,
                    provider: 'grok',
                    modelName: item.aiMeta.modelName,
                    latencyMs: item.aiMeta.latencyMs,
                });
                postDoc.aiMeta = meta._id;
                await postDoc.save();
            }
        }

        postMap[item.seedKey] = postDoc;
        if (parentPost) {
            const parentIdStr = String(parentPost._id);
            replyCountTracker[parentIdStr] = (replyCountTracker[parentIdStr] || 0) + 1;
        }
    }

    for (const [parentId, count] of Object.entries(replyCountTracker)) {
        await Post.updateOne({ _id: parentId }, { $set: { repliesCount: count } });
    }

    const existingAlerts = await Notification.countDocuments({
        recipientId: userMap.mohit32kanojia._id,
    });
    if (existingAlerts === 0) {
        await Notification.insertMany([
            {
                recipientId: userMap.mohit32kanojia._id,
                actorId: userMap.messi._id,
                type: 'reply',
                postId: postMap.seed_post_11._id,
                read: false,
            },
            {
                recipientId: userMap.mohit32kanojia._id,
                actorId: userMap.grok._id,
                type: 'ai_reply',
                postId: postMap.seed_post_03._id,
                read: false,
            },
            {
                recipientId: userMap.mohit32kanojia._id,
                actorId: userMap.neymarjr._id,
                type: 'like',
                postId: postMap.seed_post_02._id,
                read: false,
            },
            {
                recipientId: userMap.mohit32kanojia._id,
                actorId: userMap.messi._id,
                type: 'follow',
                read: true,
            },
        ]);
    }

    const [totalUsers, totalPosts] = await Promise.all([
        User.countDocuments(),
        Post.countDocuments(),
    ]);
    console.log(`Seed complete! Users in DB: ${totalUsers} | Posts in DB: ${totalPosts}`);

    await mongoose.disconnect();
    process.exit(0);
}

seed().catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
});

