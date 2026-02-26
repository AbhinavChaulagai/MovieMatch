const express = require('express');
const supabase = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// POST /user/favorites — add a favorite movie
router.post('/favorites', authMiddleware, async (req, res) => {
  const { tmdb_movie_id, movie_title, poster_path, genres } = req.body;
  const userId = req.user.id;

  if (!tmdb_movie_id || !movie_title) {
    return res.status(400).json({ error: 'tmdb_movie_id and movie_title are required' });
  }

  try {
    const { data, error } = await supabase
      .from('user_movies')
      .upsert(
        { user_id: userId, tmdb_movie_id, movie_title, poster_path: poster_path || null, genres: genres || [] },
        { onConflict: 'user_id,tmdb_movie_id' }
      )
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error('Add favorite error:', err);
    res.status(500).json({ error: 'Failed to add favorite' });
  }
});

// GET /user/favorites/:userId — get a user's favorite movies
router.get('/favorites/:userId', authMiddleware, async (req, res) => {
  const { userId } = req.params;

  try {
    const { data, error } = await supabase
      .from('user_movies')
      .select('*')
      .eq('user_id', userId)
      .order('id');

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('Get favorites error:', err);
    res.status(500).json({ error: 'Failed to get favorites' });
  }
});

// DELETE /user/favorites/:tmdbMovieId — remove a favorite
router.delete('/favorites/:tmdbMovieId', authMiddleware, async (req, res) => {
  const { tmdbMovieId } = req.params;
  const userId = req.user.id;

  try {
    const { error } = await supabase
      .from('user_movies')
      .delete()
      .eq('user_id', userId)
      .eq('tmdb_movie_id', tmdbMovieId);

    if (error) throw error;
    res.json({ success: true });
  } catch (err) {
    console.error('Remove favorite error:', err);
    res.status(500).json({ error: 'Failed to remove favorite' });
  }
});

module.exports = router;
