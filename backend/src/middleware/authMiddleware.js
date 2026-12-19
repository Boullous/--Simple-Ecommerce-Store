const jwt = require('jsonwebtoken');
const env = require('../config/env');
const { pool } = require('../config/db');
const { AppError } = require('../utils/apiResponse');

const COOKIE_NAME = 'shopnow_token';

function getCookieOptions() {
  return {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: '/',
  };
}

async function authenticate(req, res, next) {
  try {
    const token = req.cookies?.[COOKIE_NAME];
    if (!token) {
      return next(new AppError('Authentification requise. Veuillez vous connecter.', 401));
    }

    if (!env.jwt.secret) {
      return next(new AppError('Configuration de sécurité du serveur incomplète.', 500));
    }

    const decoded = jwt.verify(token, env.jwt.secret);

    const [rows] = await pool.execute(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? LIMIT 1',
      [decoded.userId]
    );

    if (rows.length === 0) {
      res.clearCookie(COOKIE_NAME, { path: '/' });
      return next(new AppError('Session invalide. Veuillez vous reconnecter.', 401));
    }

    req.user = rows[0];
    return next();
  } catch (error) {
    if (error.name === 'TokenExpiredError' || error.name === 'JsonWebTokenError') {
      res.clearCookie(COOKIE_NAME, { path: '/' });
      return next(new AppError('Votre session a expiré. Veuillez vous reconnecter.', 401));
    }
    return next(error);
  }
}

function requireAdmin(req, res, next) {
  if (!req.user || req.user.role !== 'admin') {
    return next(
      new AppError('Accès refusé. Cette action est réservée aux administrateurs.', 403)
    );
  }
  return next();
}

module.exports = {
  COOKIE_NAME,
  getCookieOptions,
  authenticate,
  requireAdmin,
};
