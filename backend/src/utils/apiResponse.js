function sendSuccess(res, { statusCode = 200, message = 'Succès', data = null, meta = null } = {}) {
  const payload = {
    success: true,
    message,
  };

  if (data !== null) {
    payload.data = data;
  }
  if (meta !== null) {
    payload.meta = meta;
  }

  return res.status(statusCode).json(payload);
}

function sendError(res, { statusCode = 500, message = 'Une erreur est survenue.', errors = null } = {}) {
  const payload = {
    success: false,
    message,
  };

  if (errors) {
    payload.errors = errors;
  }

  return res.status(statusCode).json(payload);
}

class AppError extends Error {
  constructor(message, statusCode = 400, errors = null) {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true;
  }
}

module.exports = {
  sendSuccess,
  sendError,
  AppError,
};
