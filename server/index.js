require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const express = require('express');
const cors = require('cors');

const authRoutes = require('./routes/auth');
const moviesRoutes = require('./routes/movies');
const userRoutes = require('./routes/user');
const swipeRoutes = require('./routes/swipe');
const matchesRoutes = require('./routes/matches');
const recommendationsRoutes = require('./routes/recommendations');
const watchlistRoutes = require('./routes/watchlist');
const chatRoutes = require('./routes/chat');

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/auth', authRoutes);
app.use('/movies', moviesRoutes);
app.use('/user', userRoutes);
app.use('/swipe', swipeRoutes);
app.use('/matches', matchesRoutes);
app.use('/recommendations', recommendationsRoutes);
app.use('/watchlist', watchlistRoutes);
app.use('/chat', chatRoutes);

// Health check
app.get('/health', (req, res) => res.json({ status: 'ok' }));

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`ReelMatch server running on port ${PORT}`);
});
