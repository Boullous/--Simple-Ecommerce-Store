const { body, param } = require('express-validator');

const productIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Identifiant de produit invalide.'),
];

const productBodyValidator = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Le nom du produit est obligatoire.')
    .isLength({ min: 2, max: 180 })
    .withMessage('Le nom du produit doit contenir entre 2 et 180 caractères.'),
  body('description')
    .trim()
    .notEmpty()
    .withMessage('La description du produit est obligatoire.')
    .isLength({ min: 5 })
    .withMessage('La description doit contenir au moins 5 caractères.'),
  body('price')
    .notEmpty()
    .withMessage('Le prix est obligatoire.')
    .isFloat({ min: 0.01 })
    .withMessage('Le prix doit être un nombre strictement positif.'),
  body('stock')
    .notEmpty()
    .withMessage('La quantité en stock est obligatoire.')
    .isInt({ min: 0 })
    .withMessage('Le stock doit être un entier positif ou nul.'),
  body('category_id')
    .notEmpty()
    .withMessage('La catégorie est obligatoire.')
    .isInt({ min: 1 })
    .withMessage('Catégorie invalide.'),
  body('is_active')
    .optional()
    .custom((value) => {
      if (['true', 'false', '1', '0', true, false, 1, 0].includes(value)) {
        return true;
      }
      throw new Error('Statut actif invalide.');
    }),
  body('is_featured')
    .optional()
    .custom((value) => {
      if (['true', 'false', '1', '0', true, false, 1, 0].includes(value)) {
        return true;
      }
      throw new Error('Statut vedette invalide.');
    }),
];

module.exports = {
  productIdValidator,
  productBodyValidator,
};
