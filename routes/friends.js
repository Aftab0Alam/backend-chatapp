// routes/friends.js
const express = require("express");
const router = express.Router();
const User = require("../models/User");

// ✅ Send Friend Request
router.post("/add", async (req, res) => {
  try {
    const { friendId } = req.body;
    const userId = req.user.id;

    if (userId === friendId) {
      return res.status(400).json({ message: "You can't add yourself" });
    }

    const user = await User.findById(userId);
    const friend = await User.findById(friendId);

    if (!friend) return res.status(404).json({ message: "User not found" });

    if (user.friends.includes(friendId)) {
      return res.status(400).json({ message: "Already friends" });
    }

    user.friends.push(friendId);
    friend.friends.push(userId);

    await user.save();
    await friend.save();

    res.json({ message: "✅ Friend added successfully!" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// ✅ Get Friend List
router.get("/", async (req, res) => {
  try {
    const user = await User.findById(req.user.id).populate("friends", "name email");
    res.json(user.friends);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
