import mongoose from 'mongoose';

const STATE_MAP = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
};

export async function connectDB(mongoUri, logger = console) {
  if (!mongoUri) {
    return false;
  }

  try {
    await mongoose.connect(mongoUri);
    logger.log('[db] MongoDB connected');
    return true;
  } catch (err) {
    logger.error('[db] MongoDB connection failed:', err.message);
    return false;
  }
}

export async function getDatabaseStatus() {
  const readyState = mongoose.connection.readyState;
  let status = STATE_MAP[readyState] || 'unknown';

  if (readyState === 1 && mongoose.connection.db) {
    try {
      await mongoose.connection.db.admin().ping();
      status = 'connected';
    } catch {
      status = 'disconnected';
    }
  }

  return status;
}
