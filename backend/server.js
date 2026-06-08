import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import morgan from 'morgan';
import rateLimit from 'express-rate-limit';

/* ---------------------- Load ENV ---------------------- */
dotenv.config();

/* ---------------------- Imports ---------------------- */
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import roadmapRoutes from './routes/roadmapRoutes.js';
import jobRoleRoutes from './routes/jobRoleRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import resumeRoutes from './routes/resumeRoutes.js';

import { seedJobRoles } from './services/seedJobRoles.js';

/* ---------------------- App Init ---------------------- */
const app = express();
const PORT = process.env.PORT || 5000;

/* ---------------------- Security ---------------------- */

/* 🔥 Rate limiter (important) */
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
});

app.use(limiter);

/* 🔥 CORS (flexible) */
app.use(cors({
  origin: true,
  credentials: true,
}));

/* ---------------------- Middleware ---------------------- */
app.use(express.json());
app.use(morgan('dev')); // 🔥 request logging

/* ---------------------- Routes ---------------------- */
app.use('/api/auth', authRoutes);
app.use('/api/user', userRoutes);
app.use('/api/roadmap', roadmapRoutes);
app.use('/api/job-roles', jobRoleRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/resume', resumeRoutes);

/* ---------------------- Health ---------------------- */
app.get('/api/health', (_, res) => {
  res.json({ status: 'ok', message: 'Server running' });
});

/* ---------------------- 404 ---------------------- */
app.use('/api', (_, res) => {
  res.status(404).json({
    success: false,
    error: 'API route not found'
  });
});

/* ---------------------- Global Error Handler ---------------------- */
app.use((err, req, res, next) => {
  console.error("❌ Error:", err);

  res.status(err.status || 500).json({
    success: false,
    error: err.message || 'Internal Server Error'
  });
});

/* ---------------------- DB Connection ---------------------- */
const connectDB = async () => {
  if (!process.env.MONGODB_URI) {
    throw new Error("MONGODB_URI missing");
  }

  await mongoose.connect(process.env.MONGODB_URI);

  console.log("✅ MongoDB connected");

  await seedJobRoles();
};

/* ---------------------- Graceful Shutdown ---------------------- */
process.on('SIGINT', async () => {
  console.log("🔴 Shutting down...");
  await mongoose.connection.close();
  process.exit(0);
});

/* ---------------------- Start Server ---------------------- */
const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
    });

  } catch (err) {
    console.error("❌ Server start failed:", err.message);
    process.exit(1);
  }
};

startServer();