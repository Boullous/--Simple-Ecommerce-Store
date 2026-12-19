const app = require('./app');
const env = require('./config/env');
const { testConnection } = require('./config/db');

async function startServer() {
  try {
    await testConnection();
    console.log(`[MySQL] Connexion réussie à la base "${env.db.database}".`);
  } catch (error) {
    console.warn(
      `[MySQL] Impossible de se connecter au démarrage (${error.message}). Vérifiez .env et le service MySQL.`
    );
  }

  app.listen(env.port, () => {
    console.log(`[ShopNow API] Serveur démarré sur http://localhost:${env.port}`);
  });
}

startServer();
