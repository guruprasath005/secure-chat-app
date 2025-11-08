const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const bcrypt = require('bcrypt');
const session = require('express-session');
const cors = require('cors');
const forge = require('node-forge');
const { initDatabase, userOps, messageOps } = require('./database');

const app = express();
const server = http.createServer(app);

// Allow frontend URL from environment or default to localhost
const allowedOrigins = process.env.FRONTEND_URL
  ? [process.env.FRONTEND_URL, 'http://localhost:3000']
  : ['http://localhost:3000'];

const io = new Server(server, {
  cors: {
    origin: (origin, callback) => {
      // Allow requests with no origin (mobile apps, Postman, etc.)
      if (!origin) return callback(null, true);

      // Check if origin is in allowed list or is a localhost/ngrok URL
      if (allowedOrigins.includes(origin) ||
          origin.includes('localhost') ||
          origin.includes('ngrok.io')) {
        callback(null, true);
      } else {
        callback(new Error('Not allowed by CORS'));
      }
    },
    credentials: true
  }
});

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin
    if (!origin) return callback(null, true);

    // Check if origin is in allowed list or is a localhost/ngrok URL
    if (allowedOrigins.includes(origin) ||
        origin.includes('localhost') ||
        origin.includes('ngrok.io')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));

const sessionMiddleware = session({
  secret: process.env.SESSION_SECRET || 'secure-chat-secret-key-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production', // HTTPS only in production
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000, // 24 hours
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax'
  }
});

app.use(sessionMiddleware);

// Initialize database
initDatabase().catch(err => {
  console.error('Database initialization failed:', err);
  process.exit(1);
});

// Store online users (userId -> socketId)
const onlineUsers = new Map();

// REST API Endpoints

// Register endpoint
app.post('/api/register', async (req, res) => {
  try {
    const { username, password, publicKey } = req.body;

    if (!username || !password || !publicKey) {
      return res.status(400).json({ error: 'Username, password, and public key are required' });
    }

    // Check if username already exists
    const existingUser = await userOps.findByUsername(username);
    if (existingUser) {
      return res.status(400).json({ error: 'Username already exists' });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 10);

    // Create user
    const result = await userOps.create(username, passwordHash, publicKey);

    res.json({
      success: true,
      user: {
        id: result.lastInsertRowid,
        username
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Login endpoint
app.post('/api/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    // Find user
    const user = await userOps.findByUsername(username);
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Verify password
    const passwordMatch = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatch) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Set session
    req.session.userId = user.id;
    req.session.username = user.username;

    res.json({
      success: true,
      user: {
        id: user.id,
        username: user.username,
        publicKey: user.public_key
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Login failed' });
  }
});

// Logout endpoint
app.post('/api/logout', (req, res) => {
  req.session.destroy();
  res.json({ success: true });
});

// Get current user
app.get('/api/user', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const user = await userOps.findById(req.session.userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({
    id: user.id,
    username: user.username,
    publicKey: user.public_key
  });
});

// Get all users
app.get('/api/users', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const users = await userOps.getAllUsers();

  // Add online status
  const usersWithStatus = users.map(user => ({
    ...user,
    online: onlineUsers.has(user.id)
  }));

  res.json(usersWithStatus);
});

// Get public key for a user
app.get('/api/users/:userId/public-key', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  const publicKey = await userOps.getPublicKey(parseInt(req.params.userId));
  if (!publicKey) {
    return res.status(404).json({ error: 'User not found' });
  }

  res.json({ publicKey });
});

// Socket.IO connection handling
io.use((socket, next) => {
  sessionMiddleware(socket.request, {}, next);
});

io.on('connection', (socket) => {
  const session = socket.request.session;

  if (!session || !session.userId) {
    socket.disconnect();
    return;
  }

  const userId = session.userId;
  const username = session.username;

  console.log(`User connected: ${username} (${userId})`);

  // Store user's socket connection
  onlineUsers.set(userId, socket.id);

  // Broadcast user online status
  io.emit('user-status', {
    userId,
    username,
    online: true
  });

  // Send list of online users to the connected user
  socket.emit('online-users', Array.from(onlineUsers.keys()));

  // Handle private messages
  socket.on('private-message', (data) => {
    const { toUserId, encryptedMessage, encryptedKey } = data;

    // Save message to database
    try {
      messageOps.save(userId, toUserId, encryptedMessage, encryptedKey);
    } catch (error) {
      console.error('Error saving message:', error);
    }

    // Send to recipient if online
    const recipientSocketId = onlineUsers.get(toUserId);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('private-message', {
        fromUserId: userId,
        fromUsername: username,
        encryptedMessage,
        encryptedKey,
        timestamp: new Date().toISOString()
      });
    }

    // Send confirmation back to sender
    socket.emit('message-sent', {
      toUserId,
      timestamp: new Date().toISOString()
    });
  });

  // Handle typing indicator
  socket.on('typing', (data) => {
    const { toUserId } = data;
    const recipientSocketId = onlineUsers.get(toUserId);
    if (recipientSocketId) {
      io.to(recipientSocketId).emit('user-typing', {
        userId,
        username
      });
    }
  });

  // Handle disconnect
  socket.on('disconnect', () => {
    console.log(`User disconnected: ${username} (${userId})`);
    onlineUsers.delete(userId);

    // Broadcast user offline status
    io.emit('user-status', {
      userId,
      username,
      online: false
    });
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`WebSocket server ready`);
});
