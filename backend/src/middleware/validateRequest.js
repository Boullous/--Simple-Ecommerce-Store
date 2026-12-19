const { validationResult } = require('express-validator');
const { sendError } = require('../utils/apiResponse');

function validateRequest(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) {
    return next();
  }

  const formattedErrors = result.array().map((err) => ({
    field: err.path || err.param,
    message: err.msg,
  }));

  return sendError(res, {
    statusCode: 400,
    message: formattedErrors[0]?.message || 'Données invalides.',
    errors: formattedErrors,
  });
}

module.exports = validateRequest;
