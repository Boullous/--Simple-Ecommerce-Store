const { body, query } = require('express-validator');

const registerValidator = [
  body('role').custom((value) => {
    if (value !== undefined) {
      throw new Error('Le rôle ne peut pas être défini lors de l’inscription.');
    }
    return true;
  }),
  query('role').custom((value) => {
    if (value !== undefined) {
      throw new Error('Le rôle ne peut pas être défini lors de l’inscription.');
    }
    return true;
  }),
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Le nom complet est obligatoire.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Le nom complet doit contenir entre 2 et 120 caractères.'),
  body('email')
    .trim()
    .notEmpty()
    .withMessage('L’adresse e-mail est obligatoire.')
    .isEmail()
    .withMessage('Veuillez fournir une adresse e-mail valide.')
    .normalizeEmail(),
  body('phone')
    .trim()
    .notEmpty()
    .withMessage('Le numéro de téléphone est obligatoire.')
    .isLength({ min: 8, max: 30 })
    .withMessage('Veuillez fournir un numéro de téléphone valide.'),
  body('password')
    .notEmpty()
    .withMessage('Le mot de passe est obligatoire.')
    .isLength({ min: 6, max: 100 })
    .withMessage('Le mot de passe doit contenir au moins 6 caractères.'),
  body('confirmPassword')
    .notEmpty()
    .withMessage('La confirmation du mot de passe est obligatoire.')
    .custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Les mots de passe ne correspondent pas.');
      }
      return true;
    }),
];

const loginValidator = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('L’adresse e-mail est obligatoire.')
    .isEmail()
    .withMessage('Adresse e-mail invalide.')
    .normalizeEmail(),
  body('password')
    .notEmpty()
    .withMessage('Le mot de passe est obligatoire.'),
];

module.exports = {
  registerValidator,
  loginValidator,
};
