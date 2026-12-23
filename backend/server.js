
import 'dotenv/config';

import { createServer } from 'node:http';

import app from './app.js';
import connectDB from './config/db.js';
import initializeChatSocket from './sockets/chatSocket.js';

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    // Create HTTP server from Express.
    const httpServer = createServer(app);

    // Initialize Socket.IO.
    const io = initializeChatSocket(httpServer);

    // Make Socket.IO available to Express routes if needed.
    app.set('io', io);

    httpServer.listen(PORT, () => {
      console.log(`Premium Ecommerce API running on port ${PORT}`);
      console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log('Socket.IO chat server initialized.');
    });

    const shutdown = (signal) => {
      console.log(`${signal} received. Closing server...`);

      io.close(() => {
        httpServer.close(() => {
          console.log('Server closed successfully.');
          process.exit(0);
        });
      });
    };

    process.on('SIGINT', () => shutdown('SIGINT'));
    process.on('SIGTERM', () => shutdown('SIGTERM'));
  } catch (error) {
    console.error('Server startup failed:', error.message);
    process.exit(1);
  }
};

startServer();
