const express = require('express');
const { searchMovies } = require('../utils/tmdb');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /movies/search?query=
router.get('/search', authMiddleware, async (req, res) => {
  const { query, page } = req.query;

  if (!query) {
    return res.status(400).json({ error: 'Query parameter is required' });
  }

  try {
    const data = await searchMovies(query, page || 1);
    res.json(data);
  } catch (err) {
    console.error('Movie search error:', err);
    res.status(500).json({ error: 'Failed to search movies' });
  }
});

module.exports = router;
