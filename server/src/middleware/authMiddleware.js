import User from '../models/User.js';
import { verifyToken } from '../utils/jwt.js';

function createAuthError(message, statusCode = 401) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function protect(req, res, next) {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(createAuthError('Authentication required'));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(createAuthError('Authentication required'));
    }

    let decoded;
    try {
      decoded = verifyToken(token);
    } catch (err) {
      if (err.statusCode === 500) {
        return next(err);
      }
      return next(createAuthError('Invalid or expired token'));
    }

    const user = await User.findById(decoded.id);
    if (!user) {
      return next(createAuthError('User no longer exists'));
    }

    req.user = user;
    return next();
  } catch (err) {
    return next(err);
  }
}
