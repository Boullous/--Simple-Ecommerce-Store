const multer = require('multer');
const { sendError } = require('../utils/apiResponse');
const env = require('../config/env');

function notFoundHandler(req, res) {
  return sendError(res, {
    statusCode: 404,
    message: `Route introuvable : ${req.method} ${req.originalUrl}`,
  });
}

function errorHandler(err, req, res, _next) {
  // Log error safely on server
  if (!env.isProduction) {
    console.error(`[API Error] ${req.method} ${req.originalUrl}:`, err.message);
  }

  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return sendError(res, {
        statusCode: 400,
        message: 'L’image est trop volumineuse. La taille maximale autorisée est de 3 Mo.',
      });
    }
    return sendError(res, {
      statusCode: 400,
      message: `Erreur lors du téléchargement du fichier : ${err.message}`,
    });
  }

  if (err.isOperational) {
    return sendError(res, {
      statusCode: err.statusCode || 400,
      message: err.message,
      errors: err.errors || null,
    });
  }

  // Database connection / constraint errors
  if (err.code === 'ECONNREFUSED' || err.code === 'PROTOCOL_CONNECTION_LOST') {
    return sendError(res, {
      statusCode: 503,
      message: 'Service temporairement indisponible (connexion à la base de données impossible).',
    });
  }

  if (err.code === 'ER_DUP_ENTRY') {
    return sendError(res, {
      statusCode: 409,
      message: 'Cette valeur existe déjà dans la base de données.',
    });
  }

  if (err.code === 'ER_ROW_IS_REFERENCED_2') {
    return sendError(res, {
      statusCode: 409,
      message: 'Impossible de supprimer cet élément car il est lié à d’autres enregistrements.',
    });
  }

  return sendError(res, {
    statusCode: 500,
    message: 'Une erreur interne du serveur est survenue.',
  });
}

module.exports = {
  notFoundHandler,
  errorHandler,
};
