import User from '../models/User.js';
import { signToken } from '../utils/jwt.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function createHttpError(message, statusCode) {
  const err = new Error(message);
  err.statusCode = statusCode;
  return err;
}

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body || {};

    if (typeof name !== 'string' || name.trim().length < 2) {
      return next(createHttpError('Name must be at least 2 characters', 400));
    }

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!EMAIL_REGEX.test(normalizedEmail)) {
      return next(createHttpError('Please provide a valid email address', 400));
    }

    if (typeof password !== 'string' || password.length < 6) {
      return next(createHttpError('Password must be at least 6 characters', 400));
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return next(createHttpError('Email is already registered', 409));
    }

    // Explicitly enforce 'member' role regardless of any role supplied in req.body
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
      role: 'member',
    });

    const token = signToken({ id: user._id.toString(), role: user.role });

    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: typeof user.toJSON === 'function' ? user.toJSON() : user,
        token,
      },
    });
  } catch (err) {
    if (err.code === 11000) {
      return next(createHttpError('Email is already registered', 409));
    }
    if (err.name === 'ValidationError') {
      return next(createHttpError(err.message, 400));
    }
    return next(err);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body || {};

    const normalizedEmail = typeof email === 'string' ? email.trim().toLowerCase() : '';
    if (!normalizedEmail || typeof password !== 'string' || !password) {
      return next(createHttpError('Email and password are required', 400));
    }

    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user || !(await user.comparePassword(password))) {
      return next(createHttpError('Invalid credentials', 401));
    }

    const token = signToken({ id: user._id.toString(), role: user.role });

    return res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: typeof user.toJSON === 'function' ? user.toJSON() : user,
        token,
      },
    });
  } catch (err) {
    return next(err);
  }
}

export function getMe(req, res) {
  return res.status(200).json({
    success: true,
    message: 'User profile fetched',
    data: {
      user: typeof req.user?.toJSON === 'function' ? req.user.toJSON() : req.user,
    },
  });
}
