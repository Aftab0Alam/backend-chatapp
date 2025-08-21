const express = require('express');
const http = require('http');
const mongoose = require('mongoose');
const cors = require('cors');
const { Server } = require('socket.io');
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const chatRoutes = require('./routes/chats');
const Chat = require('./models/Chat');

const app = express();

// ✅ CORS setup for Netlify frontend
app.use(cors({
  origin: ["https://justext1.netlify.app"],  // frontend domain
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,
}));

app.use(express.json());

// ✅ MongoDB Connection
mongoose.connect("mongodb+srv://aftab1alam01:YUJI54bAbakZyEX1@cluster0.vdr4heb.mongodb.net/chatAppDB?retryWrites=true&w=majority")
.then(() => console.log("MongoDB Connected"))
.catch(err => console.log("MongoDB Connection Error:", err));

// ✅ API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/chats', chatRoutes);

// ✅ Server + Socket.IO
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: ["https://justext1.netlify.app"], // Netlify frontend
    methods: ["GET", "POST"],
  },
});

// Track online users with lastSeen
let onlineUsers = {}; // userId -> { socketId, lastSeen }

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('user_online', (userId) => {
    onlineUsers[userId] = { socketId: socket.id, lastSeen: null };
    io.emit('update_online', onlineUsers);
  });

  socket.on('join_room', (chatId) => {
    socket.join(chatId);
    console.log(`User joined chat: ${chatId}`);
  });

  socket.on('send_message', async ({ chatId, senderId, text }) => {
    const chat = await Chat.findById(chatId);
    const message = { sender: senderId, text, timestamp: new Date() };
    chat.messages.push(message);
    await chat.save();
    io.to(chatId).emit('receive_message', message);
  });

  socket.on('typing', ({ chatId, userName }) => {
    socket.to(chatId).emit('user_typing', { userName });
  });

  socket.on('disconnect', () => {
    for (let id in onlineUsers) {
      if (onlineUsers[id].socketId === socket.id) {
        onlineUsers[id].lastSeen = new Date();
        delete onlineUsers[id].socketId;
      }
    }
    io.emit('update_online', onlineUsers);
    console.log('User disconnected:', socket.id);
  });
});

// ✅ PORT fix (important for Render/Heroku)
const PORT = process.env.PORT || 5000;
server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
