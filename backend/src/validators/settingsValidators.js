const { body } = require('express-validator');

const updateSettingsValidator = [
  body('store_name')
    .trim()
    .notEmpty()
    .withMessage('Le nom de la boutique est obligatoire.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Le nom de la boutique doit contenir entre 2 et 120 caractères.'),
  body('shipping_fee')
    .notEmpty()
    .withMessage('Les frais de livraison sont obligatoires.')
    .isFloat({ min: 0 })
    .withMessage('Les frais de livraison doivent être positifs ou nuls.'),
  body('contact_email')
    .trim()
    .notEmpty()
    .withMessage('L’e-mail de contact est obligatoire.')
    .isEmail()
    .withMessage('E-mail de contact invalide.'),
  body('contact_phone')
    .trim()
    .notEmpty()
    .withMessage('Le téléphone de contact est obligatoire.')
    .isLength({ min: 6, max: 30 })
    .withMessage('Numéro de téléphone invalide.'),
  body('contact_address')
    .trim()
    .notEmpty()
    .withMessage('L’adresse de contact est obligatoire.')
    .isLength({ min: 3, max: 255 })
    .withMessage('Adresse invalide.'),
];

module.exports = {
  updateSettingsValidator,
};
