const express = require('express');
const supabase = require('../db');
const authMiddleware = require('../middleware/auth');
const { checkForMatch } = require('../utils/matchChecker');

const router = express.Router();

// GET /swipe/feed — get movies to swipe on (from other users' favorites)
router.get('/feed', authMiddleware, async (req, res) => {
  const userId = req.user.id;

  try {
    // 1. Get IDs of movies the current user already knows (own favorites + past swipes)
    const [ownMoviesRes, swipedRes] = await Promise.all([
      supabase.from('user_movies').select('tmdb_movie_id').eq('user_id', userId),
      supabase.from('swipes').select('tmdb_movie_id').eq('swiper_id', userId),
    ]);

    const excludedIds = new Set([
      ...(ownMoviesRes.data || []).map((m) => m.tmdb_movie_id),
      ...(swipedRes.data || []).map((s) => s.tmdb_movie_id),
    ]);

    // 2. Get all movies from other users
    const { data: allMovies, error } = await supabase
      .from('user_movies')
      .select('tmdb_movie_id, movie_title, poster_path, genres')
      .neq('user_id', userId);

    if (error) throw error;

    // 3. Deduplicate and filter out already-known movies
    const seen = new Set();
    const feed = [];
    for (const movie of allMovies || []) {
      if (!excludedIds.has(movie.tmdb_movie_id) && !seen.has(movie.tmdb_movie_id)) {
        seen.add(movie.tmdb_movie_id);
        feed.push(movie);
      }
    }

    // 4. Shuffle and return top 20
    const shuffled = feed.sort(() => Math.random() - 0.5).slice(0, 20);
    res.json(shuffled);
  } catch (err) {
    console.error('Swipe feed error:', err);
    res.status(500).json({ error: 'Failed to get swipe feed' });
  }
});

// POST /swipe — record a swipe
router.post('/', authMiddleware, async (req, res) => {
  const { tmdb_movie_id, direction } = req.body;
  const swiperId = req.user.id;

  if (!tmdb_movie_id || !direction) {
    return res.status(400).json({ error: 'tmdb_movie_id and direction are required' });
  }
  if (!['left', 'right'].includes(direction)) {
    return res.status(400).json({ error: 'direction must be left or right' });
  }

  try {
    const { error } = await supabase
      .from('swipes')
      .upsert(
        { swiper_id: swiperId, tmdb_movie_id, direction },
        { onConflict: 'swiper_id,tmdb_movie_id' }
      );

    if (error) throw error;

    let matches = [];
    if (direction === 'right') {
      matches = await checkForMatch(swiperId, tmdb_movie_id);
    }

    res.json({ success: true, matches });
  } catch (err) {
    console.error('Swipe error:', err);
    res.status(500).json({ error: 'Failed to record swipe' });
  }
});

module.exports = router;
