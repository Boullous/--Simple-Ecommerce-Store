const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../config/env');
const { provisionAdminFromEnv } = require('./createAdmin');

async function seedDatabase() {
  const seedPath = path.resolve(__dirname, '../../../database/seed.sql');
  const sql = fs.readFileSync(seedPath, 'utf8');

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    database: env.db.database,
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    console.log('[DB Seed] Données de démonstration insérées avec succès.');
    await provisionAdminFromEnv(connection);
  } finally {
    await connection.end();
  }
}

seedDatabase().catch((err) => {
  console.error('[DB Seed] Échec du peuplement de la base :', err.message);
  process.exit(1);
});
