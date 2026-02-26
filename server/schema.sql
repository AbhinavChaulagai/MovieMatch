-- ReelMatch Database Schema

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  email VARCHAR(255) UNIQUE NOT NULL,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_movies (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tmdb_movie_id INTEGER NOT NULL,
  movie_title VARCHAR(500) NOT NULL,
  poster_path VARCHAR(500),
  genres JSONB DEFAULT '[]',
  UNIQUE(user_id, tmdb_movie_id)
);

CREATE TABLE IF NOT EXISTS swipes (
  id SERIAL PRIMARY KEY,
  swiper_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tmdb_movie_id INTEGER NOT NULL,
  direction VARCHAR(5) NOT NULL CHECK (direction IN ('left', 'right')),
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(swiper_id, tmdb_movie_id)
);

CREATE TABLE IF NOT EXISTS matches (
  id SERIAL PRIMARY KEY,
  user1_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  user2_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  compatibility_score NUMERIC(5,2) DEFAULT 0,
  common_count INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user1_id, user2_id),
  CHECK(user1_id < user2_id)
);

CREATE TABLE IF NOT EXISTS watchlist (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tmdb_movie_id INTEGER NOT NULL,
  movie_title VARCHAR(500) NOT NULL,
  poster_path VARCHAR(500),
  genres JSONB DEFAULT '[]',
  vote_average NUMERIC(4,2) DEFAULT 0,
  added_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, tmdb_movie_id)
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_user_movies_user_id ON user_movies(user_id);
CREATE INDEX IF NOT EXISTS idx_user_movies_tmdb_id ON user_movies(tmdb_movie_id);
CREATE INDEX IF NOT EXISTS idx_swipes_swiper_id ON swipes(swiper_id);
CREATE INDEX IF NOT EXISTS idx_swipes_tmdb_id ON swipes(tmdb_movie_id);
CREATE INDEX IF NOT EXISTS idx_swipes_direction ON swipes(tmdb_movie_id, direction);
CREATE INDEX IF NOT EXISTS idx_matches_user1_id ON matches(user1_id);
CREATE INDEX IF NOT EXISTS idx_matches_user2_id ON matches(user2_id);
CREATE INDEX IF NOT EXISTS idx_watchlist_user_id ON watchlist(user_id);
