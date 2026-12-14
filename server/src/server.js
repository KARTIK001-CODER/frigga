import app from './app.js';
import { validateEnv } from './config/env.js';
import { connectDB } from './config/db.js';

async function start() {
  const { env } = validateEnv();
  await connectDB(env.mongoUri);

  app.listen(env.port, () => {
    console.log(`[server] Running on port ${env.port} (${env.nodeEnv})`);
  });
}

start();
