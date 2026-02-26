const express = require('express');
const supabase = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /matches/:userId — get all matches for a user
router.get('/:userId', authMiddleware, async (req, res) => {
  const userId = parseInt(req.params.userId, 10);

  try {
    // 1. Fetch all matches involving this user
    const { data: matches, error } = await supabase
      .from('matches')
      .select('*')
      .or(`user1_id.eq.${userId},user2_id.eq.${userId}`)
      .order('compatibility_score', { ascending: false });

    if (error) throw error;
    if (!matches || matches.length === 0) return res.json([]);

    // 2. Collect the IDs of the other user in each match
    const otherIds = [...new Set(
      matches.map((m) => (m.user1_id === userId ? m.user2_id : m.user1_id))
    )];

    // 3. Batch-fetch those users
    const { data: users, error: usersError } = await supabase
      .from('users')
      .select('id, username, email')
      .in('id', otherIds);

    if (usersError) throw usersError;

    const userMap = Object.fromEntries((users || []).map((u) => [u.id, u]));

    // 4. Join and return
    const result = matches.map((m) => {
      const matchedUserId = m.user1_id === userId ? m.user2_id : m.user1_id;
      const matchedUser = userMap[matchedUserId] || {};
      return {
        ...m,
        matched_user_id: matchedUserId,
        matched_username: matchedUser.username,
        matched_email: matchedUser.email,
      };
    });

    res.json(result);
  } catch (err) {
    console.error('Get matches error:', err);
    res.status(500).json({ error: 'Failed to get matches' });
  }
});

module.exports = router;
