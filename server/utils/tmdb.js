const axios = require('axios');

const TMDB_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = process.env.TMDB_API_KEY;

const tmdbClient = axios.create({
  baseURL: TMDB_BASE_URL,
  params: { api_key: API_KEY },
});

async function searchMovies(query, page = 1) {
  const response = await tmdbClient.get('/search/movie', {
    params: { query, page, include_adult: false },
  });
  return response.data;
}

async function discoverMovies({ genreIds = [], page = 1 } = {}) {
  const params = {
    page,
    sort_by: 'popularity.desc',
    'vote_count.gte': 100,
    include_adult: false,
  };

  if (genreIds.length > 0) {
    params.with_genres = genreIds.join(',');
  }

  const response = await tmdbClient.get('/discover/movie', { params });
  return response.data;
}

async function getMovieDetails(movieId) {
  const response = await tmdbClient.get(`/movie/${movieId}`);
  return response.data;
}

module.exports = { searchMovies, discoverMovies, getMovieDetails };
