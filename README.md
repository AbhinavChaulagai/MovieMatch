# ReelMatch 🎬

A full-stack movie matching app — swipe on movies, find people with identical taste, and get personalized recommendations.

## Stack

- **Backend**: Node.js + Express + Supabase (PostgreSQL) + JWT auth
- **Frontend**: React Native (Expo SDK 51)
- **Data**: TMDB API for movie search and discovery

## Folder Structure

```
MovieMatch/
├── .env                    # Environment variables
├── server/                 # Express API
│   ├── index.js
│   ├── schema.sql
│   ├── seed.js
│   ├── routes/
│   └── utils/
└── client/                 # Expo app
    ├── App.js
    └── src/
```

---

## Setup

### 1. Run the Database Schema in Supabase

1. Open your [Supabase Dashboard](https://supabase.com/dashboard)
2. Select your project → **SQL Editor**
3. Paste the entire contents of `server/schema.sql` and click **Run**

This creates all 5 tables (users, user_movies, swipes, matches, watchlist) with indexes.

### 2. Server

```bash
cd server
npm install
npm run dev      # starts on port 3001

# In a separate terminal, seed test data:
npm run seed
```

### 3. Client

```bash
cd client
npm install
npx expo start
```

- Press `a` for Android emulator
- Press `w` for web browser

---

## Environment Variables (`.env` at root)

```
JWT_SECRET=reelmatch_super_secret_key_2024
TMDB_API_KEY=your_tmdb_api_key
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_KEY=your_service_role_key
PORT=3001
```

> The server uses the **service role key** (bypasses RLS) — never expose this on the client.

---

## Test Credentials (after seeding)

- `user1@test.com` / `password123`  ← has pre-seeded matches with user2 and user3
- `user2@test.com` / `password123`
- ... up to `user10@test.com` / `password123`

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | /auth/register | No | Register new user |
| POST | /auth/login | No | Login |
| GET | /movies/search?query= | Yes | Search TMDB |
| POST | /user/favorites | Yes | Add favorite movie |
| GET | /user/favorites/:userId | Yes | Get user's favorites |
| GET | /swipe/feed | Yes | Get movies to swipe |
| POST | /swipe | Yes | Record a swipe |
| GET | /matches/:userId | Yes | Get all matches |
| GET | /recommendations/:userId | Yes | Genre-based recs |
| GET | /recommendations/collaborative/:userId | Yes | Match-based recs |
| POST | /watchlist | Yes | Add to watchlist |
| GET | /watchlist | Yes | Get watchlist |
| DELETE | /watchlist/:tmdbMovieId | Yes | Remove from watchlist |

## Match Logic

A match occurs when two users have both right-swiped **2 or more movies in common**.

Compatibility score = `(common right-swipes / union of right-swipes) × 100`
