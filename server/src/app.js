import express from 'express';
import cors from 'cors';
import healthRoutes from './routes/healthRoutes.js';
import authRoutes from './routes/authRoutes.js';
import { notFound, errorHandler } from './middleware/errorHandler.js';
import { getEnv } from './config/env.js';

const { clientUrl, nodeEnv } = getEnv();
const app = express();

app.use(cors({ origin: clientUrl }));
app.use(express.json());

app.use('/api', healthRoutes);
app.use('/api/auth', authRoutes);

if (nodeEnv === 'test') {
  app.get('/api/__test_error__', (req, res, next) => {
    next(new Error('Test error'));
  });
}

app.use(notFound);
app.use(errorHandler);

export default app;
