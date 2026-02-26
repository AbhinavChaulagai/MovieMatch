const supabase = require('../db');

/**
 * Check if a new right-swipe creates any matches.
 * A match occurs when two users have both right-swiped >= 2 common movies.
 * Returns array of newly created match objects.
 */
async function checkForMatch(swiperId, tmdbMovieId) {
  const newMatches = [];

  try {
    // 1. Find other users who also right-swiped this movie
    const { data: candidates, error: candError } = await supabase
      .from('swipes')
      .select('swiper_id')
      .eq('tmdb_movie_id', tmdbMovieId)
      .eq('direction', 'right')
      .neq('swiper_id', swiperId);

    if (candError || !candidates || candidates.length === 0) return newMatches;

    // 2. Get swiper's full right-swipe list (fetched once, reused for all candidates)
    const { data: swiperSwipes } = await supabase
      .from('swipes')
      .select('tmdb_movie_id')
      .eq('swiper_id', swiperId)
      .eq('direction', 'right');

    const swiperSet = new Set((swiperSwipes || []).map((s) => s.tmdb_movie_id));

    for (const { swiper_id: candidateId } of candidates) {
      const user1Id = Math.min(swiperId, candidateId);
      const user2Id = Math.max(swiperId, candidateId);

      // 3. Check if match already exists
      const { data: existing } = await supabase
        .from('matches')
        .select('id')
        .eq('user1_id', user1Id)
        .eq('user2_id', user2Id)
        .maybeSingle();

      if (existing) continue;

      // 4. Get candidate's right-swipes
      const { data: candidateSwipes } = await supabase
        .from('swipes')
        .select('tmdb_movie_id')
        .eq('swiper_id', candidateId)
        .eq('direction', 'right');

      const candidateSet = new Set((candidateSwipes || []).map((s) => s.tmdb_movie_id));

      // 5. Compute intersection (common) and union
      const common = [...swiperSet].filter((id) => candidateSet.has(id));
      const unionSize = new Set([...swiperSet, ...candidateSet]).size;
      const commonCount = common.length;

      if (commonCount >= 2) {
        const compatibilityScore = ((commonCount / unionSize) * 100).toFixed(2);

        // 6. Insert match (ignore if somehow race-created between check and insert)
        const { data: newMatch } = await supabase
          .from('matches')
          .upsert(
            {
              user1_id: user1Id,
              user2_id: user2Id,
              compatibility_score: parseFloat(compatibilityScore),
              common_count: commonCount,
            },
            { onConflict: 'user1_id,user2_id', ignoreDuplicates: true }
          )
          .select()
          .maybeSingle();

        if (!newMatch) continue; // conflict — match already existed

        // 7. Fetch matched user's info
        const { data: matchedUser } = await supabase
          .from('users')
          .select('id, username')
          .eq('id', candidateId)
          .single();

        newMatches.push({ ...newMatch, matchedUser });
      }
    }
  } catch (err) {
    console.error('Match checker error:', err);
  }

  return newMatches;
}

module.exports = { checkForMatch };
