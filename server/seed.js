require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const bcrypt = require('bcrypt');
const supabase = require('./db');

const SALT_ROUNDS = 10;

const USERS = Array.from({ length: 10 }, (_, i) => ({
  email: `user${i + 1}@test.com`,
  username: `user${i + 1}`,
  password: 'password123',
}));

const MOVIES = {
  27205:  { tmdb_movie_id: 27205,  movie_title: 'Inception',           poster_path: '/9gk7adHYeDvHkCSEqAvQNLV5Uge.jpg', genres: ['Action', 'Science Fiction', 'Adventure'] },
  155:    { tmdb_movie_id: 155,    movie_title: 'The Dark Knight',      poster_path: '/qJ2tW6WMUDux911r6m7haRef0WH.jpg', genres: ['Drama', 'Action', 'Crime', 'Thriller'] },
  157336: { tmdb_movie_id: 157336, movie_title: 'Interstellar',         poster_path: '/gEU2QniE6E77NI6lCU6MxlNBvIx.jpg', genres: ['Adventure', 'Drama', 'Science Fiction'] },
  496243: { tmdb_movie_id: 496243, movie_title: 'Parasite',             poster_path: '/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg', genres: ['Comedy', 'Thriller', 'Drama'] },
  299534: { tmdb_movie_id: 299534, movie_title: 'Avengers: Endgame',    poster_path: '/or06FN3Dka5tukK1e9sl16pB3iy.jpg', genres: ['Adventure', 'Science Fiction', 'Action'] },
  603:    { tmdb_movie_id: 603,    movie_title: 'The Matrix',           poster_path: '/f89U3ADr1oiB1s9GkdPOEpXUk5H.jpg', genres: ['Action', 'Science Fiction'] },
  680:    { tmdb_movie_id: 680,    movie_title: 'Pulp Fiction',         poster_path: '/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg', genres: ['Thriller', 'Crime'] },
  769:    { tmdb_movie_id: 769,    movie_title: 'GoodFellas',           poster_path: '/aKuFiU82s5ISJpGZp7YkIr3kCUd.jpg', genres: ['Drama', 'Crime'] },
  238:    { tmdb_movie_id: 238,    movie_title: 'The Godfather',        poster_path: '/3bhkrj58Vtu7enYsLeMWeNpKmon.jpg', genres: ['Drama', 'Crime'] },
  13:     { tmdb_movie_id: 13,     movie_title: 'Forrest Gump',         poster_path: '/arw2vcBveWOVZr6pxd9XTd1TdQa.jpg', genres: ['Comedy', 'Drama', 'Romance'] },
  438631: { tmdb_movie_id: 438631, movie_title: 'Dune',                 poster_path: '/d5NXSklXo0qyIYkgV94XAgMIckC.jpg', genres: ['Science Fiction', 'Adventure'] },
  419430: { tmdb_movie_id: 419430, movie_title: 'Get Out',              poster_path: '/tFXcEccSQMf3lfhfXKSU9iRBpa3.jpg', genres: ['Mystery', 'Thriller', 'Horror'] },
  475557: { tmdb_movie_id: 475557, movie_title: 'Joker',                poster_path: '/udDclJoHjfjb8Ekgsd4FDteOkCU.jpg', genres: ['Crime', 'Thriller', 'Drama'] },
  530915: { tmdb_movie_id: 530915, movie_title: '1917',                 poster_path: '/iZf0KyrE25z1sage4SYFLCCrMi9.jpg', genres: ['War', 'Drama', 'History'] },
  546554: { tmdb_movie_id: 546554, movie_title: 'Knives Out',           poster_path: '/pThyQovXQrws2ojvSPiSAYeXSIS.jpg', genres: ['Comedy', 'Crime', 'Drama', 'Mystery'] },
};

const USER_MOVIES = [
  [27205, 155, 157336, 496243, 299534],
  [27205, 155, 603, 680, 769],
  [27205, 155, 238, 13, 438631],
  [27205, 155, 419430, 475557, 530915],
  [27205, 155, 546554, 157336, 603],
  [496243, 299534, 680, 769, 238],
  [13, 438631, 419430, 475557, 530915],
  [546554, 157336, 603, 680, 496243],
  [238, 13, 299534, 419430, 155],
  [530915, 546554, 475557, 769, 27205],
];

// user1 and user2 both right-swipe The Matrix + Pulp Fiction → match at ~67%
// user1 and user3 both right-swipe Interstellar + Parasite → match at ~50%
const SEEDED_SWIPES = [
  { userIndex: 0, movieId: 603 },
  { userIndex: 0, movieId: 680 },
  { userIndex: 1, movieId: 603 },
  { userIndex: 1, movieId: 680 },
  { userIndex: 0, movieId: 157336 },
  { userIndex: 0, movieId: 496243 },
  { userIndex: 2, movieId: 157336 },
  { userIndex: 2, movieId: 496243 },
];

async function deleteAll() {
  // Delete in reverse dependency order
  for (const table of ['watchlist', 'matches', 'swipes', 'user_movies', 'users']) {
    const { error } = await supabase.from(table).delete().neq('id', 0);
    if (error) console.warn(`  Warning clearing ${table}:`, error.message);
    else console.log(`  Cleared ${table}`);
  }
}

async function seed() {
  try {
    console.log('Clearing existing data...');
    await deleteAll();

    console.log('\nSeeding users...');
    const userIds = [];
    for (const user of USERS) {
      const hash = await bcrypt.hash(user.password, SALT_ROUNDS);
      const { data, error } = await supabase
        .from('users')
        .insert({ email: user.email, username: user.username, password_hash: hash })
        .select('id')
        .single();

      if (error) throw new Error(`Failed to insert ${user.username}: ${error.message}`);
      userIds.push(data.id);
      console.log(`  Created ${user.username} (id: ${data.id})`);
    }

    console.log('\nSeeding user_movies...');
    for (let i = 0; i < userIds.length; i++) {
      const rows = USER_MOVIES[i].map((movieId) => ({
        user_id: userIds[i],
        ...MOVIES[movieId],
      }));
      const { error } = await supabase.from('user_movies').insert(rows);
      if (error) throw new Error(`Failed movies for user${i + 1}: ${error.message}`);
      console.log(`  Added ${rows.length} movies for user${i + 1}`);
    }

    console.log('\nSeeding swipes...');
    const swipeRows = SEEDED_SWIPES.map(({ userIndex, movieId }) => ({
      swiper_id: userIds[userIndex],
      tmdb_movie_id: movieId,
      direction: 'right',
    }));
    const { error: swipeError } = await supabase
      .from('swipes')
      .upsert(swipeRows, { onConflict: 'swiper_id,tmdb_movie_id' });
    if (swipeError) throw new Error(`Failed swipes: ${swipeError.message}`);
    console.log(`  Inserted ${swipeRows.length} swipes`);

    console.log('\nCreating seeded matches...');
    const matchRows = [
      { user1_id: userIds[0], user2_id: userIds[1], compatibility_score: 66.67, common_count: 2 },
      { user1_id: userIds[0], user2_id: userIds[2], compatibility_score: 50.00, common_count: 2 },
    ];
    const { error: matchError } = await supabase
      .from('matches')
      .upsert(matchRows, { onConflict: 'user1_id,user2_id', ignoreDuplicates: true });
    if (matchError) throw new Error(`Failed matches: ${matchError.message}`);
    console.log(`  Created ${matchRows.length} matches`);

    console.log('\n✓ Seed completed successfully!');
    console.log(`  ${USERS.length} users | movies | swipes | ${matchRows.length} matches`);
    console.log('\n  Test login: user1@test.com / password123');
  } catch (err) {
    console.error('\n✗ Seed failed:', err.message);
    process.exit(1);
  }
}

seed();
