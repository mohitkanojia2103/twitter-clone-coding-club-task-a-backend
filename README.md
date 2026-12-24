# Twitter Clone - Task A
## This the repository for backend code of the app
## Frontend Repository - [twitter-clone-coding-club-task-a-frontend](https://github.com/mohitkanojia2103/twitter-clone-coding-club-task-a-frontend)


## Demo Video with Voice Over - [[Google drive link]](https://drive.google.com/file/d/1Zpu61PkUcDkq3KXHoySoZD_L6xHnplqQ/view?usp=drive_link)
## Architecture PDF - [Architecture doc](https://drive.google.com/file/d/169R_16e64jXIrN5VQJPJx4VwmPaGZjzu/view?usp=drive_link)


## Stages Implemented


### Stage 1
```
Frontend using ReactJS and Vanilla CSS
```

### Stage 2
```
Backend using expressJS
```

### Stage 3
```
Database Integration using MoongoDB and seed script
```

### Stage 4
```
LLM Integration(5 Models) using **Open Router**

1. @grok (for query routing)
2. @code_ai (for coding related queries)
3. @creative_ai (for creative writing and related queries)
4. @factcheck_ai (for factchecking queries)
5. @gharwala_ai (for generic queries)
```

### Stage 5
```
Implemented Caching using Redis

1. User Profile
2. Feed
3. Trending Hashtags
```


## How to run the Project
Make Sure MongoDB and Redis are running.
Configure OpenRouter by creating API Keys for their models

### Environment Variables
```
PORT=<backend-server-port>
MONGODB_URI=<mongodb-connection-string>
REDIS_URL=<redis-service-url>
OPENROUTER_API_KEY=<openrouter-api-key-from-openrouter>
```

### Clone repository
```bash
git clone https://github.com/mohitkanojia2103/twitter-clone-coding-club-task-a-backend
cd twitter-clone-coding-club-task-a-backend
```

### Install depenedencies
```bash
npm install
```

### Run seed script(populates users, posts, replies)
```bash
npm run seed
```

### Run development server
```bash
npm run dev
```

## API Routes

Routes are listed relative to each router's prefix (e.g., `/api/auth`, `/api/users`, `/api/posts`, `/api/explore` or `/api`). All protected routes use `requireAuth`.

### Auth (`authRoutes.js`)

| Method | Route | Auth | Description |
| :--- | :--- | :---: | :--- |
| `POST` | `/signup` | No | Register a user |
| `POST` | `/login` | No | Log in a user |
| `GET` | `/me` | Yes | Get current user |

### Users (`userRoutes.js`)

| Method | Route | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/` | Yes | List suggested users |
| `PUT` | `/onboarding` | Yes | Complete onboarding |
| `PUT` | `/profile` | Yes | Update profile |
| `GET` | `/:handle` | Yes | Get user by handle |
| `POST` | `/:id/follow` | Yes | Toggle follow |

### Posts (`postRoutes.js`)

| Method | Route | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/feed` | Yes | Get feed (`?tab=foryou\|following`) |
| `POST` | `/` | Yes | Create post |
| `GET` | `/:id` | Yes | Get post thread |
| `DELETE` | `/:id` | Yes | Delete post |
| `POST` | `/:id/like` | Yes | Toggle like |
| `POST` | `/:id/repost` | Yes | Toggle repost |
| `POST` | `/:id/bookmark` | Yes | Toggle bookmark |
| `POST` | `/:id/reply` | Yes | Reply to post |

### Explore & Notifications (`exploreRoutes.js`)

| Method | Route | Auth | Description |
| :--- | :--- | :---: | :--- |
| `GET` | `/search` | Yes | Search all |
| `GET` | `/trends` | Yes | Get trends |
| `GET` | `/notifications` | Yes | Get notifications |
| `PUT` | `/notifications/read` | Yes | Mark notifications read |




## Caching Strategy (Redis)

Supports automatic MongoDB fallback when Redis is offline.

### Cache Keys

| Resource | Key Pattern | Type | TTL |
| :--- | :--- | :--- | :--- |
| User Profile | `user:handle:<handle>` | JSON String | `300s` (`500s` on follow update) |
| For You Feed | `feed:foryou:user:handle:<handle>` | JSON String | `300s` |
| Following Feed | `feed:following:user:handle:<handle>` | JSON String | `300s` |
| Trending Hashtags | `trending:hashtags` | JSON String | `300s` |


### How is Invalidation handled
The relevant cached object(example ```userProfile```) is saved with a ```dirty``` flag.
```JSON
{
    userProfile: userProfile
    dirty:0
}
```

Any operation that triggers change in ```userProfile```, for example, update name, bio or avatar color. Makes the ```dirty``` flag ```1``` in Cache.

So that while fetching from cache, backend server knows that if it is dirty, it has to fetch now from Database and update cache with ```dirty``` flag ```0```

Similarly we do for trending Hashtags

For User feed, as someone posts the feed needs to be updated. 
To cache feed same ```dirty``` flag is kept.
The following strategy is used for giving feed to user

- If ```dirty``` flag is ```0```, return the whole feed from Redis.
- If ```dirty``` flag is ```1```, fetch some number of top posts(here kept 5-10) from the database and rest the top ones from cache.
- If feed cache object not in redis, fetch all from database

<img width="1225" height="1525" alt="757089998-c0b5c283-3af1-4bd3-8472-cfb92341498c" src="https://github.com/user-attachments/assets/6a0b3d8a-6766-46c5-80be-1dea9b8bc958" />



## LLM Integration

Live AI replies powered by **OpenRouter** with multi-llm routing.

> All models configured by System Prompt

### Flow

1. **Trigger:** Mention `@grok` (or a specialist handle) in a post or reply.
2. **Route:** `@grok` routes the prompt to a specialist handle or handles it directly.
3. **Reply:** The response is saved as a threaded reply via `parentPostId` and rendered with its AI badge and metadata strip.

<img width="1345" height="718" alt="757093048-97e1bb3e-4aa2-4a9b-a00d-6f5a4604cd25" src="https://github.com/user-attachments/assets/426854a3-b5f6-4a9a-808f-1140628b38b0" />

