const { body, param } = require('express-validator');

const categoryIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Identifiant de catégorie invalide.'),
];

const categoryBodyValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Le nom de la catégorie est obligatoire.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Le nom doit contenir entre 2 et 120 caractères.'),
  body('description')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 1000 })
    .withMessage('La description ne peut pas dépasser 1000 caractères.'),
];

module.exports = {
  categoryIdValidator,
  categoryBodyValidator,
};
