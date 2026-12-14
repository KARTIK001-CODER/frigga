import jwt from 'jsonwebtoken';
import { getEnv } from '../config/env.js';

function getRequiredJwtSecret() {
  const { jwtSecret } = getEnv();
  if (!jwtSecret) {
    const err = new Error('Server authentication is not configured (missing JWT_SECRET).');
    err.statusCode = 500;
    throw err;
  }
  return jwtSecret;
}

export function signToken(payload) {
  const secret = getRequiredJwtSecret();
  return jwt.sign(payload, secret, { expiresIn: '7d' });
}

export function verifyToken(token) {
  const secret = getRequiredJwtSecret();
  return jwt.verify(token, secret);
}
