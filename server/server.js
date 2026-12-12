require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const { Server } = require('socket.io');
const connectDB = require('./config/db');

const menuRoutes = require('./routes/menuRoutes');
const tableRoutes = require('./routes/tableRoutes');
const orderRoutes = require('./routes/orderRoutes');
const alertRoutes = require('./routes/alertRoutes');
const reviewCouponRoutes = require('./routes/reviewCouponRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');

connectDB();

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: ['https://rakaskitchen.netlify.app', 'http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
  },
});

app.use(cors({ origin: ['https://rakaskitchen.netlify.app', 'http://localhost:3000'] }));
app.use(express.json());

// Attach Socket.io instance to every request
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Real-time Socket.io Room & Shared Table Cart Sync
io.on('connection', (socket) => {
  console.log(`Socket connected: ${socket.id}`);

  // Join table-specific room
  socket.on('join_table', (tableNumber) => {
    socket.join(`table_${tableNumber}`);
  });

  // Real-time group cart sync among guests at the same table
  socket.on('sync_table_cart', ({ tableNumber, cart }) => {
    socket.to(`table_${tableNumber}`).emit('receive_table_cart', cart);
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// API Routes
app.use('/api/menu', menuRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/alerts', alertRoutes);
app.use('/api', reviewCouponRoutes);
app.use('/api/analytics', analyticsRoutes);

app.get('/', (req, res) => {
  res.send('Smart Restaurant API is running...');
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
