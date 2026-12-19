const path = require('path');
const dotenv = require('dotenv');

dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  db: {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'shopnow_db',
  },
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  },
  admin: {
    name: (process.env.ADMIN_NAME || '').trim(),
    email: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
    phone: (process.env.ADMIN_PHONE || '').trim(),
    password: process.env.ADMIN_PASSWORD || '',
  },
};

if (!env.jwt.secret) {
  console.warn(
    '[ATTENTION] JWT_SECRET est absent du fichier .env. Veuillez le définir pour sécuriser les sessions.'
  );
}

module.exports = env;
