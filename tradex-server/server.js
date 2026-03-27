require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const app = require('./src/app');
const pool = require('./src/config/database');
const mockExchange = require('./src/services/exchange/mock.service');

const PORT = process.env.PORT || 5000;

// Test DB Connection
pool.query('SELECT NOW()', (err, res) => {
  if (err) {
    console.error('Database connection error', err.stack);
  } else {
    console.log('Connected to Database');
  }
});

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*' }
});

// Setup sockets and subscriptions
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);
  
  socket.on('subscribe:symbol', (data) => {
    if (data && data.symbol) {
      const room = `market:${data.symbol}`;
      socket.join(room);
      console.log(`Socket ${socket.id} joined room ${room}`);
    }
  });

  socket.on('unsubscribe:symbol', (data) => {
    if (data && data.symbol) {
      const room = `market:${data.symbol}`;
      socket.leave(room);
      console.log(`Socket ${socket.id} left room ${room}`);
    }
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Start market simulator
mockExchange.init(io);

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
