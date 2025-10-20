import http from 'http';
import app from './app.js';
import { connectDB } from './config/db.js';
import { config } from './config/index.js';
import { init as initRealtime } from './services/realtime.service.js';
import { info, error } from './config/logger.js';

async function start() {
  try {
    await connectDB();
    const server = http.createServer(app);


    initRealtime(server);

    server.listen(config.port, () => {
      info(`Server listening on port ${config.port}`);
    });

  
    const shutdown = async () => {
      info('Shutting down...');
      server.close(() => {
        info('HTTP server closed');
        process.exit(0);
      });
      setTimeout(() => {
        error('Forcing shutdown');
        process.exit(1);
      }, 10000).unref();
    };

    process.on('SIGINT', shutdown);
    process.on('SIGTERM', shutdown);
  } catch (err) {
    error('Failed to start server', err);
    process.exit(1);
  }
}

start();
