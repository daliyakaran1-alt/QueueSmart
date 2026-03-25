import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import cors from 'cors';
import dotenv from 'dotenv';
import { PrismaClient } from '@prisma/client';

// Route imports
import authRoutes from './routes/auth.js';
import businessRoutes from './routes/businesses.js';
import bookingRoutes from './routes/bookings.js';
import queueRoutes from './routes/queue.js';
import notificationRoutes from './routes/notifications.js';

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  },
});

const prisma = new PrismaClient();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Health check
app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date(), service: 'QueueSmart API' });
});

// Mount API routes
app.use('/api/auth', authRoutes);
app.use('/api/businesses', businessRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/queue', queueRoutes);
app.use('/api/notifications', notificationRoutes);

// Socket.io real-time handling
io.on('connection', (socket) => {
  console.log('🔌 Client connected:', socket.id);

  // Join a business-specific queue room
  socket.on('join_queue', (businessId: string) => {
    socket.join(`queue_${businessId}`);
    console.log(`  → Socket ${socket.id} joined queue_${businessId}`);
  });

  // Join a user-specific room for personal notifications
  socket.on('join_user', (userId: string) => {
    socket.join(`user_${userId}`);
    console.log(`  → Socket ${socket.id} joined user_${userId}`);
  });

  // Leave queue room
  socket.on('leave_queue', (businessId: string) => {
    socket.leave(`queue_${businessId}`);
  });

  socket.on('disconnect', () => {
    console.log('🔌 Client disconnected:', socket.id);
  });
});

// Start Server
server.listen(PORT, () => {
  console.log(`\n  🚀 QueueSmart Backend running on http://localhost:${PORT}`);
  console.log(`  📡 Socket.io ready for real-time connections`);
  console.log(`  💾 Database: SQLite via Prisma\n`);
});

export { app, io, prisma };
