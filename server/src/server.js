import mongoose from 'mongoose';
import app from './app.js';
import { validateEnv } from './config/env.js';
import { connectDB } from './config/db.js';

let httpServer;

async function shutdown(signal) {
  console.log(`[server] Received ${signal}, shutting down gracefully...`);
  if (httpServer) {
    await new Promise((resolve) => httpServer.close(resolve));
  }
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
  process.exit(0);
}

async function start() {
  const { env } = validateEnv();
  await connectDB(env.mongoUri);

  httpServer = app.listen(env.port, () => {
    console.log(`[server] Running on port ${env.port} (${env.nodeEnv})`);
  });

  process.on('SIGINT', () => shutdown('SIGINT'));
  process.on('SIGTERM', () => shutdown('SIGTERM'));
}

start();
