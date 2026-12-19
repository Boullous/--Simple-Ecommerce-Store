const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../config/env');

async function initDatabase() {
  const schemaPath = path.resolve(__dirname, '../../../database/schema.sql');
  const sql = fs.readFileSync(schemaPath, 'utf8');

  const connection = await mysql.createConnection({
    host: env.db.host,
    port: env.db.port,
    user: env.db.user,
    password: env.db.password,
    multipleStatements: true,
  });

  try {
    await connection.query(sql);
    console.log(`[DB Init] Schéma exécuté avec succès (${env.db.database}).`);
  } finally {
    await connection.end();
  }
}

initDatabase().catch((err) => {
  console.error('[DB Init] Échec de l’initialisation de la base de données :', err.message);
  process.exit(1);
});
