/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { connectDB } from './server/config/db.ts';
import taskRouter from './server/routes/taskRoutes.ts';

// Load environment variables
dotenv.config();

const PORT = 3000;

async function startServer() {
  const app = express();

  // 1. Database Connection (Graceful mongo or local json db)
  await connectDB();

  // 2. Base Middlewares
  app.use(cors());
  
  // Configure helmet security to be friendly with the AI Studio iframe container
  app.use(
    helmet({
      contentSecurityPolicy: false, // Prevents iframe rendering issues in development
      crossOriginEmbedderPolicy: false,
    })
  );
  
  app.use(morgan('dev'));
  app.use(express.json({ limit: '10mb' }));
  app.use(express.urlencoded({ extended: true, limit: '10mb' }));

  // 3. REST API Routes
  app.use('/api/tasks', taskRouter);

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.status(200).json({
      status: 'healthy',
      time: new Date().toISOString(),
      environment: process.env.NODE_ENV || 'development',
    });
  });

  // 4. Vite Dev Middleware / Static Production Assets serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    // Mount Vite middleware
    app.use(vite.middlewares);
    console.log('⚡ Vite dev middleware integrated into Express.');
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    // SPA Fallback for production React router routing
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
    console.log('📦 Serving compiled static distribution from /dist.');
  }

  // 5. Start Server
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Task Tracker Full-Stack Server running on http://localhost:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('CRITICAL: Server crashed during initialization:', err);
});
