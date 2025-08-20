const express = require('express');
const router = express.Router();
const Chat = require('../models/Chat');

// Get chats for user
router.get('/:userId', async (req, res) => {
  const chats = await Chat.find({ participants: req.params.userId }).populate('participants', '-password');
  res.json(chats);
});

// Create chat if not exists
router.post('/', async (req, res) => {
  const { userIds } = req.body; // array of 2 users
  let chat = await Chat.findOne({ participants: { $all: userIds } });
  if (!chat) {
    chat = new Chat({ participants: userIds, messages: [] });
    await chat.save();
  }
  res.json(chat);
});

module.exports = router;
