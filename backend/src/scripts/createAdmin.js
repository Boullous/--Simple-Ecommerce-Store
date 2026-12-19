const bcrypt = require('bcrypt');
const env = require('../config/env');
const { pool } = require('../config/db');

const DISALLOWED_PLACEHOLDERS = new Set([
  'CHANGE_TO_A_STRONG_UNIQUE_PASSWORD',
  'your_password',
  'admin123',
  'password',
  '123456',
]);

async function provisionAdminFromEnv(dbClient = pool) {
  const { name, email, phone, password } = env.admin;

  if (!name || !email || !phone || !password) {
    throw new Error(
      'Variables administrateur manquantes dans backend/.env (ADMIN_NAME, ADMIN_EMAIL, ADMIN_PHONE, ADMIN_PASSWORD requises).'
    );
  }

  if (!/^\S+@\S+\.\S+$/.test(email)) {
    throw new Error('ADMIN_EMAIL dans backend/.env doit être une adresse e-mail valide.');
  }

  if (DISALLOWED_PLACEHOLDERS.has(password) || password.length < 8) {
    throw new Error(
      'ADMIN_PASSWORD dans backend/.env est invalide ou trop faible (minimum 8 caractères et aucun mot de passe par défaut).'
    );
  }

  const passwordHash = await bcrypt.hash(password, 10);

  const [existing] = await dbClient.execute(
    'SELECT id, role FROM users WHERE email = ? LIMIT 1',
    [email]
  );

  if (existing.length > 0) {
    await dbClient.execute(
      'UPDATE users SET name = ?, phone = ?, password_hash = ?, role = ? WHERE id = ?',
      [name, phone, passwordHash, 'admin', existing[0].id]
    );
    console.log(`[Admin] Compte administrateur synchronisé pour ${email}.`);
    return { action: 'updated', email };
  }

  await dbClient.execute(
    'INSERT INTO users (name, email, phone, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    [name, email, phone, passwordHash, 'admin']
  );
  console.log(`[Admin] Compte administrateur initial créé pour ${email}.`);
  return { action: 'created', email };
}

if (require.main === module) {
  provisionAdminFromEnv(pool)
    .then(() => pool.end())
    .catch(async (err) => {
      console.error('[Admin] Échec du provisionnement administrateur :', err.message);
      await pool.end().catch(() => {});
      process.exit(1);
    });
}

module.exports = {
  provisionAdminFromEnv,
};
