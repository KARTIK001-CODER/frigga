import { getDatabaseStatus } from '../config/db.js';

export async function getHealth(req, res, next) {
  try {
    const database = await getDatabaseStatus();
    const ok = database === 'connected';

    res.status(ok ? 200 : 503).json({
      success: ok,
      status: ok ? 'ok' : 'degraded',
      server: 'running',
      database,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    next(err);
  }
}
