import express from 'express';
import path from 'path';
import cors from 'cors';
import dotenv from 'dotenv';
import mongoose from 'mongoose';
import { createServer as createViteServer } from 'vite';
import { connectDB } from './backend/config/db.js';
import { configureCloudinary } from './backend/config/cloudinary.js';
import { seedDatabase } from './backend/config/seed.js';
import apiRouter from './backend/routes/index.js';

// Load environment variables
dotenv.config();

async function startServer() {
  const app = express();
  const PORT = process.env.PORT || 3000;

  // Standard backend middlewares
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Legacy static folder — kept for backward compatibility with any
  // complaints that still reference an old local /uploads path from before
  // the Cloudinary migration. New uploads no longer write here.
  app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));

  // Configure Cloudinary (cloud image storage) from environment variables
  configureCloudinary();

  // Connect to database and seed
  const isConnected = await connectDB();
  if (isConnected) {
    try {
      await seedDatabase();
    } catch (seedErr) {
      console.error('Error seeding database:', seedErr.message);
    }
  } else {
    console.warn('\n========================================================================');
    console.warn('WARNING: Initial MongoDB connection could not be established.');
    console.warn('The Express server is starting anyway to keep the dev environment active.');
    console.warn('Any database-reliant API requests will receive an immediate HTTP 503');
    console.warn('Service Unavailable response until a valid MONGO_URI is configured.');
    console.warn('========================================================================\n');
  }

  // Database connection check middleware for API routes
  app.use('/api', (req, res, next) => {
    // Let the health check pass through
    if (req.path === '/health') {
      return next();
    }
    // Check if mongoose is connected
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        success: false,
        message: 'Database connection is not established. Please configure a valid MONGO_URI in your environment variables/secrets to connect to MongoDB Atlas.'
      });
    }
    next();
  });

  // Mount API router
  app.use('/api', apiRouter);

  // Health check API
  app.get('/api/health', (req, res) => {
    res.json({ success: true, message: 'Server is healthy and running.' });
  });

  // Vite middleware for frontend integration
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    
    // Serve index.html for all other routes (SPA fallback)
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
  console.log(`Full-stack server running on port ${PORT}`);
});
}

startServer();
