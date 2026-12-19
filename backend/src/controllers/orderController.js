const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, AppError } = require('../utils/apiResponse');
const orderService = require('../services/orderService');

const validateCartHandler = asyncHandler(async (req, res) => {
  const result = await orderService.validateCart(req.body.items);

  return sendSuccess(res, {
    message: 'Panier vérifié.',
    data: result,
  });
});

const createOrderHandler = asyncHandler(async (req, res) => {
  const { customer_name, customer_phone, city, delivery_address, delivery_notes, items } =
    req.body;

  const order = await orderService.createOrder({
    userId: req.user.id,
    customerInfo: {
      customer_name,
      customer_phone,
      city,
      delivery_address,
      delivery_notes,
    },
    items,
  });

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Commande enregistrée avec succès.',
    data: { order },
  });
});

const getMyOrders = asyncHandler(async (req, res) => {
  const [orders] = await pool.execute(
    `SELECT o.*,
            (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS items_count
     FROM orders o
     WHERE o.user_id = ?
     ORDER BY o.created_at DESC, o.id DESC`,
    [req.user.id]
  );

  return sendSuccess(res, {
    message: 'Historique des commandes récupéré.',
    data: { orders },
  });
});

const getOrderByIdHandler = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const order = await orderService.getOrderById(orderId);

  if (!order) {
    throw new AppError('Commande introuvable.', 404);
  }

  if (order.user_id !== req.user.id && req.user.role !== 'admin') {
    throw new AppError('Accès refusé. Vous ne pouvez pas consulter cette commande.', 403);
  }

  return sendSuccess(res, {
    message: 'Détails de la commande récupérés.',
    data: { order },
  });
});

module.exports = {
  validateCartHandler,
  createOrderHandler,
  getMyOrders,
  getOrderByIdHandler,
};
