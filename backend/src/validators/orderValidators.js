const { body, param } = require('express-validator');

const ALLOWED_STATUSES = [
  'pending',
  'confirmed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const orderIdValidator = [
  param('id')
    .isInt({ min: 1 })
    .withMessage('Identifiant de commande invalide.'),
];

const cartItemsValidator = [
  body('items')
    .isArray({ min: 1 })
    .withMessage('Le panier ne peut pas être vide.'),
  body('items.*.product_id')
    .isInt({ min: 1 })
    .withMessage('Produit invalide dans le panier.'),
  body('items.*.quantity')
    .isInt({ min: 1 })
    .withMessage('La quantité doit être un entier supérieur ou égal à 1.'),
];

const createOrderValidator = [
  body('customer_name')
    .trim()
    .notEmpty()
    .withMessage('Le nom complet est obligatoire.')
    .isLength({ min: 2, max: 120 })
    .withMessage('Le nom complet doit contenir entre 2 et 120 caractères.'),
  body('customer_phone')
    .trim()
    .notEmpty()
    .withMessage('Le numéro de téléphone est obligatoire.')
    .isLength({ min: 8, max: 30 })
    .withMessage('Veuillez fournir un numéro de téléphone valide.'),
  body('city')
    .trim()
    .notEmpty()
    .withMessage('La ville est obligatoire.')
    .isLength({ min: 2, max: 100 })
    .withMessage('Nom de ville invalide.'),
  body('delivery_address')
    .trim()
    .notEmpty()
    .withMessage('L’adresse complète de livraison est obligatoire.')
    .isLength({ min: 5, max: 255 })
    .withMessage('L’adresse doit contenir entre 5 et 255 caractères.'),
  body('delivery_notes')
    .optional({ nullable: true })
    .trim()
    .isLength({ max: 500 })
    .withMessage('Les instructions ne peuvent pas dépasser 500 caractères.'),
  body('payment_method')
    .optional()
    .isIn(['Paiement à la livraison'])
    .withMessage('Mode de paiement non supporté.'),
  ...cartItemsValidator,
];

const updateOrderStatusValidator = [
  ...orderIdValidator,
  body('status')
    .trim()
    .notEmpty()
    .withMessage('Le statut est obligatoire.')
    .isIn(ALLOWED_STATUSES)
    .withMessage('Statut de commande invalide.'),
];

module.exports = {
  ALLOWED_STATUSES,
  orderIdValidator,
  cartItemsValidator,
  createOrderValidator,
  updateOrderStatusValidator,
};
