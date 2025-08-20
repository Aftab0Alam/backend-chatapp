const router = require("express").Router();
const Message = require("../models/Message");

router.get("/:chatId", async (req, res) => {
  const messages = await Message.find({ chatId: req.params.chatId }).populate("senderId", "name email");
  res.json(messages);
});

router.post("/", async (req, res) => {
  const { chatId, senderId, text } = req.body;
  const message = await Message.create({ chatId, senderId, text });
  await message.populate("senderId", "name email");
  res.status(201).json(message);
});

module.exports = router;
