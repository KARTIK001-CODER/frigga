import 'dotenv/config';

const PLACEHOLDERS = new Set([
  'your_mongodb_connection_string',
  'your_secret_key',
]);

function isConfigured(value) {
  return Boolean(value && value.trim() && !PLACEHOLDERS.has(value.trim()));
}

export function getEnv() {
  const rawPort = process.env.PORT || '5000';
  const port = Number(rawPort);

  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error(`Invalid PORT configuration: "${rawPort}". Expected an integer between 1 and 65535.`);
  }

  return {
    nodeEnv: process.env.NODE_ENV || 'development',
    port,
    mongoUri: isConfigured(process.env.MONGODB_URI) ? process.env.MONGODB_URI.trim() : '',
    jwtSecret: isConfigured(process.env.JWT_SECRET) ? process.env.JWT_SECRET.trim() : '',
    clientUrl: process.env.CLIENT_URL?.trim() || 'http://localhost:5173',
  };
}

export function validateEnv(logger = console) {
  const env = getEnv();
  const warnings = [];

  if (!env.mongoUri) {
    warnings.push('MONGODB_URI is not configured; database status will report disconnected.');
  }
  if (!env.jwtSecret) {
    warnings.push('JWT_SECRET is not configured; authentication will require it in Phase 2.');
  }

  for (const warning of warnings) {
    logger.warn(`[config] ${warning}`);
  }

  return { env, warnings };
}
