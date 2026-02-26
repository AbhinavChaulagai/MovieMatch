const express = require('express');
const supabase = require('../db');
const authMiddleware = require('../middleware/auth');

const router = express.Router();

// GET /chat/:otherUserId — fetch conversation between two users
router.get('/:otherUserId', authMiddleware, async (req, res) => {
  const userId = req.user.id;
  const otherUserId = parseInt(req.params.otherUserId, 10);

  try {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .or(
        `and(sender_id.eq.${userId},receiver_id.eq.${otherUserId}),` +
        `and(sender_id.eq.${otherUserId},receiver_id.eq.${userId})`
      )
      .order('created_at', { ascending: true });

    if (error) throw error;
    res.json(data);
  } catch (err) {
    console.error('Get chat error:', err);
    res.status(500).json({ error: 'Failed to get messages' });
  }
});

// POST /chat — send a message
router.post('/', authMiddleware, async (req, res) => {
  const { receiver_id, content } = req.body;
  const senderId = req.user.id;

  if (!receiver_id || !content?.trim()) {
    return res.status(400).json({ error: 'receiver_id and content are required' });
  }

  try {
    const { data, error } = await supabase
      .from('messages')
      .insert({ sender_id: senderId, receiver_id, content: content.trim() })
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (err) {
    console.error('Send message error:', err);
    res.status(500).json({ error: 'Failed to send message' });
  }
});

module.exports = router;
