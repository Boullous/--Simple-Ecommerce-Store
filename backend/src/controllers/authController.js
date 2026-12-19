const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const env = require('../config/env');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, AppError } = require('../utils/apiResponse');
const { COOKIE_NAME, getCookieOptions } = require('../middleware/authMiddleware');

function signToken(user) {
  if (!env.jwt.secret) {
    throw new AppError('JWT_SECRET non configuré sur le serveur.', 500);
  }
  return jwt.sign({ userId: user.id, role: user.role }, env.jwt.secret, {
    expiresIn: env.jwt.expiresIn,
  });
}

const register = asyncHandler(async (req, res) => {
  const { name, email, phone, password } = req.body;
  const normalizedEmail = email.trim().toLowerCase();

  const [existing] = await pool.execute(
    'SELECT id FROM users WHERE email = ? LIMIT 1',
    [normalizedEmail]
  );

  if (existing.length > 0) {
    throw new AppError('Un compte existe déjà avec cette adresse e-mail.', 409);
  }

  const passwordHash = await bcrypt.hash(password, 10);

  // Public registration always assigns standard customer role, never trusting client input
  const [result] = await pool.execute(
    'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    [name, normalizedEmail, phone, passwordHash, 'customer']
  );

  const [rows] = await pool.execute(
    'SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? LIMIT 1',
    [result.insertId]
  );

  const user = rows[0];
  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, getCookieOptions());

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Compte créé avec succès.',
    data: { user },
  });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const [rows] = await pool.execute(
    'SELECT id, name, email, phone, password_hash, role, created_at FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (rows.length === 0) {
    throw new AppError('Adresse e-mail ou mot de passe incorrect.', 401);
  }

  const userRecord = rows[0];
  const isMatch = await bcrypt.compare(password, userRecord.password_hash);

  if (!isMatch) {
    throw new AppError('Adresse e-mail ou mot de passe incorrect.', 401);
  }

  const user = {
    id: userRecord.id,
    name: userRecord.name,
    email: userRecord.email,
    phone: userRecord.phone,
    role: userRecord.role,
    created_at: userRecord.created_at,
  };

  const token = signToken(user);
  res.cookie(COOKIE_NAME, token, getCookieOptions());

  return sendSuccess(res, {
    message: 'Connexion réussie.',
    data: { user },
  });
});

const logout = asyncHandler(async (_req, res) => {
  res.clearCookie(COOKIE_NAME, {
    httpOnly: true,
    secure: env.isProduction,
    sameSite: env.isProduction ? 'none' : 'lax',
    path: '/',
  });

  return sendSuccess(res, {
    message: 'Déconnexion réussie.',
  });
});

const getMe = asyncHandler(async (req, res) => {
  return sendSuccess(res, {
    message: 'Profil utilisateur récupéré.',
    data: { user: req.user },
  });
});

module.exports = {
  register,
  login,
  logout,
  getMe,
};
