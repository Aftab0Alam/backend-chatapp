const express = require('express');
const router = express.Router();
const User = require('../models/User');

// Search users by name or phone
router.get('/', async (req, res) => {
  const { search } = req.query;
  const regex = new RegExp(search, "i"); // case-insensitive search
  const users = await User.find({
    $or: [
      { name: { $regex: regex } },
      { phone: { $regex: regex } }
    ]
  }).select('-password'); // exclude password
  res.json(users);
});

module.exports = router;
