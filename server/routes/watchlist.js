const express = require('express');
const supabase = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /watchlist — add movie to watchlist
router.post('/', authMiddleware, async (req, res) => {
  const { tmdb_movie_id, movie_title, poster_path, genres, vote_average } = req.body;
  const userId = req.user.id;

  if (!tmdb_movie_id || !movie_title) {
    return res.status(400).json({ error: 'tmdb_movie_id and movie_title are required' });
  }

  try {
    const { data, error } = await supabase
      .from('watchlist')
      .upsert(
        {
          user_id: userId,
          tmdb_movie_id,
          movie_title,
          poster_path: poster_path || null,
          genres: genres || [],
          vote_average: vote_average || 0,
        },
        { onConflict: 'user_id,tmdb_movie_id', ignoreDuplicates: true }
      )
      .select()
      .maybeSingle();

    if (error) throw error;
    if (!data) return res.status(409).json({ error: 'Movie already in watchlist' });

    res.status(201).json(data);
  } catch (err) {
    console.error('Add to watchlist error:', err);
    res.status(500).json({ error: 'Failed to add to watchlist' });
  }
});

// GET /watchlist — get user's watchlist
router.get('/', authMiddleware, async (req, res) => {
  const userId = req.user.id;

  try {
    const { data, error } = await supabase
      .from('watchlist')
      .select('*')
      .eq('user_id', userId)
      .order('added_at', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('Get watchlist error:', err);
    res.status(500).json({ error: 'Failed to get watchlist' });
  }
});

// DELETE /watchlist/:tmdbMovieId — remove from watchlist
router.delete('/:tmdbMovieId', authMiddleware, async (req, res) => {
  const { tmdbMovieId } = req.params;
  const userId = req.user.id;

  try {
    const { data, error } = await supabase
      .from('watchlist')
      .delete()
      .eq('user_id', userId)
      .eq('tmdb_movie_id', tmdbMovieId)
      .select('id');

    if (error) throw error;
    if (!data || data.length === 0) {
      return res.status(404).json({ error: 'Movie not found in watchlist' });
    }

    res.json({ success: true });
  } catch (err) {
    console.error('Remove from watchlist error:', err);
    res.status(500).json({ error: 'Failed to remove from watchlist' });
  }
});

module.exports = router;
