const express = require('express');
const supabase = require('../db');
const authMiddleware = require('../middleware/auth');
const { discoverMovies } = require('../utils/tmdb');

const router = express.Router();

// TMDB genre name → ID mapping
const GENRE_NAME_TO_ID = {
  Action: 28,
  Adventure: 12,
  Animation: 16,
  Comedy: 35,
  Crime: 80,
  Documentary: 99,
  Drama: 18,
  Family: 10751,
  Fantasy: 14,
  History: 36,
  Horror: 27,
  Music: 10402,
  Mystery: 9648,
  Romance: 10749,
  'Science Fiction': 878,
  'TV Movie': 10770,
  Thriller: 53,
  War: 10752,
  Western: 37,
};

// GET /collaborative/:userId — MUST be before /:userId to avoid Express matching 'collaborative' as userId
router.get('/collaborative/:userId', authMiddleware, async (req, res) => {
  const userId = parseInt(req.params.userId, 10);

  try {
    // 1. Find matched user IDs
    const { data: matches, error: matchError } = await supabase
      .from('matches')
      .select('user1_id, user2_id')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`);

    if (matchError) throw matchError;
    if (!matches || matches.length === 0) return res.json([]);

    const matchedIds = matches.map((m) => (m.user1_id === userId ? m.user2_id : m.user1_id));

    // 2. Get current user's known movie IDs (favorites + swipes)
    const [ownRes, swipedRes] = await Promise.all([
      supabase.from('user_movies').select('tmdb_movie_id').eq('user_id', userId),
      supabase.from('swipes').select('tmdb_movie_id').eq('swiper_id', userId),
    ]);

    const knownIds = new Set([
      ...(ownRes.data || []).map((m) => m.tmdb_movie_id),
      ...(swipedRes.data || []).map((s) => s.tmdb_movie_id),
    ]);

    // 3. Get matched users' favorite movies
    const { data: matchedMovies, error: movError } = await supabase
      .from('user_movies')
      .select('tmdb_movie_id, movie_title, poster_path, genres, user_id')
      .in('user_id', matchedIds);

    if (movError) throw movError;

    // 4. Get matched users' usernames
    const { data: matchedUsers } = await supabase
      .from('users')
      .select('id, username')
      .in('id', matchedIds);

    const userMap = Object.fromEntries((matchedUsers || []).map((u) => [u.id, u.username]));

    // 5. Filter, enrich, shuffle
    const recs = (matchedMovies || [])
      .filter((m) => !knownIds.has(m.tmdb_movie_id))
      .map((m) => ({ ...m, recommended_by: userMap[m.user_id] }))
      .sort(() => Math.random() - 0.5)
      .slice(0, 20);

    res.json(recs);
  } catch (err) {
    console.error('Collaborative recommendations error:', err);
    res.status(500).json({ error: 'Failed to get collaborative recommendations' });
  }
});

// GET /:userId — genre-based recommendations from TMDB Discover API
router.get('/:userId', authMiddleware, async (req, res) => {
  const userId = parseInt(req.params.userId, 10);

  try {
    // 1. Fetch user's favorites (for genre tallying)
    const { data: favorites, error: favError } = await supabase
      .from('user_movies')
      .select('genres')
      .eq('user_id', userId);

    if (favError) throw favError;
    if (!favorites || favorites.length === 0) return res.json([]);

    // 2. Tally genre frequencies
    const genreFreq = {};
    for (const row of favorites) {
      const genres = Array.isArray(row.genres) ? row.genres : [];
      for (const genre of genres) {
        genreFreq[genre] = (genreFreq[genre] || 0) + 1;
      }
    }

    // 3. Top 3 genres → TMDB genre IDs
    const genreIds = Object.entries(genreFreq)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([name]) => GENRE_NAME_TO_ID[name])
      .filter(Boolean);

    // 4. Discover from TMDB
    const tmdbData = await discoverMovies({ genreIds });
    const tmdbMovies = tmdbData.results || [];

    // 5. Get user's known movie IDs
    const [ownRes, swipedRes] = await Promise.all([
      supabase.from('user_movies').select('tmdb_movie_id').eq('user_id', userId),
      supabase.from('swipes').select('tmdb_movie_id').eq('swiper_id', userId),
    ]);

    const knownIds = new Set([
      ...(ownRes.data || []).map((m) => m.tmdb_movie_id),
      ...(swipedRes.data || []).map((s) => s.tmdb_movie_id),
    ]);

    // 6. Filter and return top 20
    const filtered = tmdbMovies.filter((m) => !knownIds.has(m.id)).slice(0, 20);
    res.json(filtered);
  } catch (err) {
    console.error('Recommendations error:', err);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
});

module.exports = router;
