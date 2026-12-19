const { pool } = require('../config/db');
const { AppError } = require('../utils/apiResponse');

const STATUS_TRANSITIONS = {
  pending: ['confirmed', 'processing', 'cancelled'],
  confirmed: ['processing', 'shipped', 'cancelled'],
  processing: ['shipped', 'delivered', 'cancelled'],
  shipped: ['delivered'],
  delivered: [],
  cancelled: [],
};

const STATUS_LABELS_FR = {
  pending: 'En attente',
  confirmed: 'Confirmée',
  processing: 'En préparation',
  shipped: 'Expédiée',
  delivered: 'Livrée',
  cancelled: 'Annulée',
};

function roundMoney(value) {
  return Math.round((Number(value) + Number.EPSILON) * 100) / 100;
}

function consolidateItems(rawItems) {
  const map = new Map();
  for (const item of rawItems) {
    const productId = Number(item.product_id);
    const quantity = Number(item.quantity);
    if (!Number.isInteger(productId) || productId <= 0 || !Number.isInteger(quantity) || quantity <= 0) {
      throw new AppError('Article ou quantité invalide dans le panier.', 400);
    }
    map.set(productId, (map.get(productId) || 0) + quantity);
  }
  return Array.from(map.entries()).map(([product_id, quantity]) => ({
    product_id,
    quantity,
  }));
}

async function getStoreShippingFee(connection = pool) {
  const [rows] = await connection.execute(
    'SELECT shipping_fee, currency, store_name FROM store_settings WHERE id = 1 LIMIT 1'
  );
  if (rows.length === 0) {
    return { shippingFee: 30, currency: 'MAD', storeName: 'ShopNow' };
  }
  return {
    shippingFee: roundMoney(rows[0].shipping_fee),
    currency: rows[0].currency || 'MAD',
    storeName: rows[0].store_name || 'ShopNow',
  };
}

async function validateCart(rawItems) {
  const consolidated = consolidateItems(rawItems);
  const productIds = consolidated.map((item) => item.product_id);

  const placeholders = productIds.map(() => '?').join(', ');
  const [products] = await pool.execute(
    `SELECT id, name, price, stock, image, is_active FROM products WHERE id IN (${placeholders})`,
    productIds
  );

  const productMap = new Map(products.map((p) => [p.id, p]));
  const { shippingFee, currency } = await getStoreShippingFee();

  const validItems = [];
  const notices = [];
  let subtotal = 0;

  for (const reqItem of consolidated) {
    const product = productMap.get(reqItem.product_id);
    if (!product || !product.is_active) {
      notices.push(`Un produit de votre panier n’est plus disponible et a été retiré.`);
      continue;
    }

    if (product.stock <= 0) {
      notices.push(`"${product.name}" est en rupture de stock et a été retiré du panier.`);
      continue;
    }

    let finalQty = reqItem.quantity;
    if (finalQty > product.stock) {
      finalQty = product.stock;
      notices.push(
        `La quantité de "${product.name}" a été ajustée à ${product.stock} (stock disponible).`
      );
    }

    const unitPrice = roundMoney(product.price);
    const lineTotal = roundMoney(unitPrice * finalQty);
    subtotal = roundMoney(subtotal + lineTotal);

    validItems.push({
      product_id: product.id,
      name: product.name,
      price: unitPrice,
      stock: product.stock,
      image: product.image,
      quantity: finalQty,
      line_total: lineTotal,
    });
  }

  const effectiveShipping = validItems.length > 0 ? shippingFee : 0;
  const total = roundMoney(subtotal + effectiveShipping);

  return {
    items: validItems,
    notices,
    subtotal,
    shipping_fee: effectiveShipping,
    total,
    currency,
  };
}

async function createOrder({ userId, customerInfo, items: rawItems }) {
  const consolidated = consolidateItems(rawItems);
  const productIds = consolidated.map((i) => i.product_id);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    // Lock selected product rows to prevent concurrent stock race conditions
    const placeholders = productIds.map(() => '?').join(', ');
    const [products] = await connection.execute(
      `SELECT id, name, price, stock, image, is_active FROM products WHERE id IN (${placeholders}) FOR UPDATE`,
      productIds
    );

    const productMap = new Map(products.map((p) => [p.id, p]));
    let subtotal = 0;
    const preparedItems = [];

    for (const reqItem of consolidated) {
      const product = productMap.get(reqItem.product_id);

      if (!product || !product.is_active) {
        throw new AppError(
          `Le produit #${reqItem.product_id} n’est plus disponible à la vente.`,
          400
        );
      }

      if (product.stock < reqItem.quantity) {
        throw new AppError(
          product.stock === 0
            ? `Le produit "${product.name}" est en rupture de stock.`
            : `Stock insuffisant pour "${product.name}" (${product.stock} disponible(s)).`,
          400
        );
      }

      const unitPrice = roundMoney(product.price);
      const lineTotal = roundMoney(unitPrice * reqItem.quantity);
      subtotal = roundMoney(subtotal + lineTotal);

      preparedItems.push({
        product_id: product.id,
        product_name: product.name,
        product_image: product.image,
        unit_price: unitPrice,
        quantity: reqItem.quantity,
        line_total: lineTotal,
      });
    }

    const { shippingFee } = await getStoreShippingFee(connection);
    const total = roundMoney(subtotal + shippingFee);

    const [orderResult] = await connection.execute(
      `INSERT INTO orders (
        user_id, customer_name, customer_phone, city, delivery_address, delivery_notes,
        subtotal, shipping_fee, total, payment_method, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'pending')`,
      [
        userId,
        customerInfo.customer_name,
        customerInfo.customer_phone,
        customerInfo.city,
        customerInfo.delivery_address,
        customerInfo.delivery_notes || null,
        subtotal,
        shippingFee,
        total,
        'Paiement à la livraison',
      ]
    );

    const orderId = orderResult.insertId;

    for (const item of preparedItems) {
      await connection.execute(
        `INSERT INTO order_items (
          order_id, product_id, product_name, product_image, unit_price, quantity, line_total
        ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.product_id,
          item.product_name,
          item.product_image,
          item.unit_price,
          item.quantity,
          item.line_total,
        ]
      );

      const [stockUpdate] = await connection.execute(
        'UPDATE products SET stock = stock - ? WHERE id = ? AND stock >= ?',
        [item.quantity, item.product_id, item.quantity]
      );

      if (stockUpdate.affectedRows !== 1) {
        throw new AppError(
          `Impossible de réserver le stock pour "${item.product_name}".`,
          409
        );
      }
    }

    await connection.commit();
    return await getOrderById(orderId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

async function getOrderById(orderId) {
  const [orders] = await pool.execute(
    `SELECT o.*, u.email AS user_email
     FROM orders o
     LEFT JOIN users u ON u.id = o.user_id
     WHERE o.id = ?
     LIMIT 1`,
    [orderId]
  );

  if (orders.length === 0) {
    return null;
  }

  const [items] = await pool.execute(
    `SELECT id, order_id, product_id, product_name, product_image, unit_price, quantity, line_total
     FROM order_items
     WHERE order_id = ?
     ORDER BY id ASC`,
    [orderId]
  );

  return {
    ...orders[0],
    items,
  };
}

async function updateOrderStatus(orderId, newStatus) {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [orders] = await connection.execute(
      'SELECT id, status FROM orders WHERE id = ? FOR UPDATE',
      [orderId]
    );

    if (orders.length === 0) {
      throw new AppError('Commande introuvable.', 404);
    }

    const currentStatus = orders[0].status;
    if (currentStatus === newStatus) {
      await connection.commit();
      return await getOrderById(orderId);
    }

    const allowedNext = STATUS_TRANSITIONS[currentStatus] || [];
    if (!allowedNext.includes(newStatus)) {
      const currentLabel = STATUS_LABELS_FR[currentStatus] || currentStatus;
      const targetLabel = STATUS_LABELS_FR[newStatus] || newStatus;
      throw new AppError(
        `Transition de statut non autorisée : impossible de passer de "${currentLabel}" à "${targetLabel}".`,
        400
      );
    }

    // Restore product stock when an active order is cancelled
    if (newStatus === 'cancelled') {
      const [items] = await connection.execute(
        'SELECT product_id, quantity FROM order_items WHERE order_id = ?',
        [orderId]
      );
      for (const item of items) {
        if (item.product_id) {
          await connection.execute(
            'UPDATE products SET stock = stock + ? WHERE id = ?',
            [item.quantity, item.product_id]
          );
        }
      }
    }

    await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [newStatus, orderId]);
    await connection.commit();

    return await getOrderById(orderId);
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

module.exports = {
  STATUS_TRANSITIONS,
  STATUS_LABELS_FR,
  validateCart,
  createOrder,
  getOrderById,
  updateOrderStatus,
  getStoreShippingFee,
};
