const app = require('./app');
const config = require('./config/config');
const dbConnect = require('./config/db');
const dbWatcher = require('./utils/dbWatcher');

const PORT = config.port || 3000;

const server = app.listen(PORT, async () => {
  console.log(`
    ╔═══════════════════════════════════════╗
    ║  Server is running successfully! 🚀   ║
    ╠═══════════════════════════════════════╣
    ║  Environment: ${config.env.padEnd(24)}║
    ║  Port: ${PORT.toString().padEnd(31)}║
    ║  URL: http://localhost:${PORT.toString().padEnd(17)}║
    ╚═══════════════════════════════════════╝
  `);

  // Connect to MongoDB and start the Post watcher
  try {
    await dbConnect();
    console.log('MongoDB connected, starting Post watcher...');
    await dbWatcher.startWatching();
  } catch (error) {
    console.error('Failed to initialize database watcher:', error.message);
  }
});


// Graceful shutdown
const gracefulShutdown = (signal) => {
  console.log(`\n${signal} received. Starting graceful shutdown...`);

  server.close(() => {
    console.log('Server closed. Process terminating...');
    process.exit(0);
  });

  // Force shutdown after 10 seconds
  setTimeout(() => {
    console.error('Forced shutdown after timeout');
    process.exit(1);
  }, 10000);
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

// Handle uncaught exceptions
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  gracefulShutdown('uncaughtException');
});

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
  gracefulShutdown('unhandledRejection');
});

module.exports = server;
