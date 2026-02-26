import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BASE_URL } from '../constants/config';

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
});

// Request interceptor: attach JWT token
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle 401
let logoutCallback = null;
export function setLogoutCallback(fn) {
  logoutCallback = fn;
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401 && logoutCallback) {
      await logoutCallback();
    }
    return Promise.reject(error);
  }
);

// --- Auth ---
export const register = (email, username, password) =>
  api.post('/auth/register', { email, username, password });

export const login = (email, password) =>
  api.post('/auth/login', { email, password });

// --- Movies ---
export const searchMovies = (query, page = 1) =>
  api.get('/movies/search', { params: { query, page } });

// --- User ---
export const addFavorite = (movie) => api.post('/user/favorites', movie);
export const getFavorites = (userId) => api.get(`/user/favorites/${userId}`);
export const removeFavorite = (tmdbMovieId) => api.delete(`/user/favorites/${tmdbMovieId}`);

// --- Swipe ---
export const getSwipeFeed = () => api.get('/swipe/feed');
export const recordSwipe = (tmdb_movie_id, direction) =>
  api.post('/swipe', { tmdb_movie_id, direction });

// --- Matches ---
export const getMatches = (userId) => api.get(`/matches/${userId}`);

// --- Recommendations ---
export const getRecommendations = (userId) => api.get(`/recommendations/${userId}`);
export const getCollaborativeRecs = (userId) => api.get(`/recommendations/collaborative/${userId}`);

// --- Watchlist ---
export const addToWatchlist = (movie) => api.post('/watchlist', movie);
export const getWatchlist = () => api.get('/watchlist');
export const removeFromWatchlist = (tmdbMovieId) => api.delete(`/watchlist/${tmdbMovieId}`);

// --- Chat ---
export const getMessages = (otherUserId) => api.get(`/chat/${otherUserId}`);
export const sendMessage = (receiver_id, content) => api.post('/chat', { receiver_id, content });

export default api;
