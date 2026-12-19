const fs = require('fs');
const path = require('path');
const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, AppError } = require('../utils/apiResponse');
const orderService = require('../services/orderService');
const { uploadDir } = require('../middleware/uploadMiddleware');

function parseBooleanFlag(val, defaultValue = 1) {
  if (val === undefined || val === null || val === '') return defaultValue;
  if (val === true || val === 'true' || val === '1' || val === 1) return 1;
  return 0;
}

function removeUploadedImageIfUnused(imagePath) {
  if (!imagePath || !imagePath.startsWith('/uploads/products/upload-')) {
    return;
  }
  const filename = path.basename(imagePath);
  const fullPath = path.join(uploadDir, filename);
  fs.unlink(fullPath, () => {});
}

// =====================================================
// Dashboard Statistics
// =====================================================
const getStats = asyncHandler(async (_req, res) => {
  const [[productStats]] = await pool.execute(
    'SELECT COUNT(*) AS total_products FROM products'
  );

  const [[orderStats]] = await pool.execute(
    `SELECT
       COUNT(*) AS total_orders,
       SUM(CASE WHEN status = 'pending' THEN 1 ELSE 0 END) AS pending_orders,
       SUM(CASE WHEN status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed_orders,
       SUM(CASE WHEN status = 'processing' THEN 1 ELSE 0 END) AS processing_orders,
       SUM(CASE WHEN status = 'shipped' THEN 1 ELSE 0 END) AS shipped_orders,
       SUM(CASE WHEN status = 'delivered' THEN 1 ELSE 0 END) AS completed_orders,
       SUM(CASE WHEN status = 'cancelled' THEN 1 ELSE 0 END) AS cancelled_orders,
       COALESCE(SUM(CASE WHEN status != 'cancelled' THEN total ELSE 0 END), 0) AS total_revenue
     FROM orders`
  );

  const [[customerStats]] = await pool.execute(
    "SELECT COUNT(*) AS total_customers FROM users WHERE role = 'customer'"
  );

  const [recentOrders] = await pool.execute(
    `SELECT o.id, o.customer_name, o.customer_phone, o.city, o.total, o.status, o.payment_method, o.created_at
     FROM orders o
     ORDER BY o.created_at DESC, o.id DESC
     LIMIT 6`
  );

  const [lowStockProducts] = await pool.execute(
    `SELECT p.id, p.name, p.price, p.stock, p.image, c.name AS category_name
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.stock <= 5
     ORDER BY p.stock ASC, p.name ASC
     LIMIT 8`
  );

  return sendSuccess(res, {
    message: 'Statistiques du tableau de bord récupérées.',
    data: {
      stats: {
        total_products: Number(productStats.total_products) || 0,
        total_orders: Number(orderStats.total_orders) || 0,
        pending_orders: Number(orderStats.pending_orders) || 0,
        confirmed_orders: Number(orderStats.confirmed_orders) || 0,
        processing_orders: Number(orderStats.processing_orders) || 0,
        shipped_orders: Number(orderStats.shipped_orders) || 0,
        completed_orders: Number(orderStats.completed_orders) || 0,
        cancelled_orders: Number(orderStats.cancelled_orders) || 0,
        total_customers: Number(customerStats.total_customers) || 0,
        total_revenue: Number(orderStats.total_revenue) || 0,
      },
      recent_orders: recentOrders,
      low_stock_products: lowStockProducts,
    },
  });
});

// =====================================================
// Products Management
// =====================================================
const getAdminProducts = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const category = req.query.category ? Number(req.query.category) : null;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 20));
  const offset = (page - 1) * limit;

  const conditions = [];
  const params = [];

  if (search) {
    conditions.push('(p.name LIKE ? OR p.description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  if (category && Number.isInteger(category) && category > 0) {
    conditions.push('p.category_id = ?');
    params.push(category);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM products p ${whereClause}`,
    params
  );
  const totalItems = countRows[0].total;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  const [products] = await pool.query(
    `SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
            p.price, p.stock, p.image, p.is_active, p.is_featured, p.created_at, p.updated_at
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ${whereClause}
     ORDER BY p.created_at DESC, p.id DESC
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return sendSuccess(res, {
    message: 'Produits administrateur récupérés.',
    data: {
      products,
      pagination: { page, limit, totalItems, totalPages },
    },
  });
});

const createProduct = asyncHandler(async (req, res) => {
  const { name, description, price, stock, category_id, is_active, is_featured, image_url } =
    req.body;

  const [catRows] = await pool.execute('SELECT id FROM categories WHERE id = ? LIMIT 1', [
    Number(category_id),
  ]);
  if (catRows.length === 0) {
    if (req.file) {
      removeUploadedImageIfUnused(`/uploads/products/${req.file.filename}`);
    }
    throw new AppError('La catégorie sélectionnée n’existe pas.', 400);
  }

  let imagePath = null;
  if (req.file) {
    imagePath = `/uploads/products/${req.file.filename}`;
  } else if (image_url && typeof image_url === 'string' && image_url.trim()) {
    imagePath = image_url.trim();
  }

  const parsedPrice = Math.round(Number(price) * 100) / 100;
  const parsedStock = parseInt(stock, 10);
  const activeFlag = parseBooleanFlag(is_active, 1);
  const featuredFlag = parseBooleanFlag(is_featured, 0);

  const [result] = await pool.execute(
    `INSERT INTO products (category_id, name, description, price, stock, image, is_active, is_featured)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      Number(category_id),
      name,
      description,
      parsedPrice,
      parsedStock,
      imagePath,
      activeFlag,
      featuredFlag,
    ]
  );

  const [rows] = await pool.execute(
    `SELECT p.*, c.name AS category_name
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = ? LIMIT 1`,
    [result.insertId]
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Produit créé avec succès.',
    data: { product: rows[0] },
  });
});

const updateProduct = asyncHandler(async (req, res) => {
  const productId = Number(req.params.id);
  const { name, description, price, stock, category_id, is_active, is_featured, image_url } =
    req.body;

  const [existingRows] = await pool.execute(
    'SELECT * FROM products WHERE id = ? LIMIT 1',
    [productId]
  );
  if (existingRows.length === 0) {
    if (req.file) {
      removeUploadedImageIfUnused(`/uploads/products/${req.file.filename}`);
    }
    throw new AppError('Produit introuvable.', 404);
  }

  const existingProduct = existingRows[0];

  const [catRows] = await pool.execute('SELECT id FROM categories WHERE id = ? LIMIT 1', [
    Number(category_id),
  ]);
  if (catRows.length === 0) {
    if (req.file) {
      removeUploadedImageIfUnused(`/uploads/products/${req.file.filename}`);
    }
    throw new AppError('La catégorie sélectionnée n’existe pas.', 400);
  }

  let imagePath = existingProduct.image;
  if (req.file) {
    imagePath = `/uploads/products/${req.file.filename}`;
  } else if (image_url !== undefined) {
    imagePath = image_url && image_url.trim() ? image_url.trim() : existingProduct.image;
  }

  const parsedPrice = Math.round(Number(price) * 100) / 100;
  const parsedStock = parseInt(stock, 10);
  const activeFlag = parseBooleanFlag(is_active, existingProduct.is_active);
  const featuredFlag = parseBooleanFlag(is_featured, existingProduct.is_featured);

  await pool.execute(
    `UPDATE products
     SET category_id = ?, name = ?, description = ?, price = ?, stock = ?, image = ?, is_active = ?, is_featured = ?
     WHERE id = ?`,
    [
      Number(category_id),
      name,
      description,
      parsedPrice,
      parsedStock,
      imagePath,
      activeFlag,
      featuredFlag,
      productId,
    ]
  );

  // Clean up old replaced runtime upload if it is not referenced in order history
  if (req.file && existingProduct.image && existingProduct.image !== imagePath) {
    const [refRows] = await pool.execute(
      'SELECT COUNT(*) AS cnt FROM order_items WHERE product_image = ?',
      [existingProduct.image]
    );
    if (refRows[0].cnt === 0) {
      removeUploadedImageIfUnused(existingProduct.image);
    }
  }

  const [rows] = await pool.execute(
    `SELECT p.*, c.name AS category_name
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = ? LIMIT 1`,
    [productId]
  );

  return sendSuccess(res, {
    message: 'Produit mis à jour avec succès.',
    data: { product: rows[0] },
  });
});

const deleteProduct = asyncHandler(async (req, res) => {
  const productId = Number(req.params.id);

  const [existingRows] = await pool.execute(
    'SELECT id, image FROM products WHERE id = ? LIMIT 1',
    [productId]
  );
  if (existingRows.length === 0) {
    throw new AppError('Produit introuvable.', 404);
  }

  const existingImage = existingRows[0].image;

  // order_items.product_id uses ON DELETE SET NULL, preserving order_items snapshot fields
  await pool.execute('DELETE FROM products WHERE id = ?', [productId]);

  if (existingImage) {
    const [refRows] = await pool.execute(
      'SELECT COUNT(*) AS cnt FROM order_items WHERE product_image = ?',
      [existingImage]
    );
    if (refRows[0].cnt === 0) {
      removeUploadedImageIfUnused(existingImage);
    }
  }

  return sendSuccess(res, {
    message: 'Produit supprimé avec succès (historique des commandes préservé).',
  });
});

// =====================================================
// Categories Management
// =====================================================
const createCategory = asyncHandler(async (req, res) => {
  const { name, description } = req.body;

  const [existing] = await pool.execute(
    'SELECT id FROM categories WHERE LOWER(name) = LOWER(?) LIMIT 1',
    [name]
  );
  if (existing.length > 0) {
    throw new AppError('Une catégorie portant ce nom existe déjà.', 409);
  }

  const [result] = await pool.execute(
    'INSERT INTO categories (name, description) VALUES (?, ?)',
    [name, description || null]
  );

  const [rows] = await pool.execute(
    'SELECT id, name, description, created_at, 0 AS product_count FROM categories WHERE id = ? LIMIT 1',
    [result.insertId]
  );

  return sendSuccess(res, {
    statusCode: 201,
    message: 'Catégorie créée avec succès.',
    data: { category: rows[0] },
  });
});

const updateCategory = asyncHandler(async (req, res) => {
  const categoryId = Number(req.params.id);
  const { name, description } = req.body;

  const [existingRows] = await pool.execute(
    'SELECT id FROM categories WHERE id = ? LIMIT 1',
    [categoryId]
  );
  if (existingRows.length === 0) {
    throw new AppError('Catégorie introuvable.', 404);
  }

  const [duplicate] = await pool.execute(
    'SELECT id FROM categories WHERE LOWER(name) = LOWER(?) AND id != ? LIMIT 1',
    [name, categoryId]
  );
  if (duplicate.length > 0) {
    throw new AppError('Une autre catégorie porte déjà ce nom.', 409);
  }

  await pool.execute('UPDATE categories SET name = ?, description = ? WHERE id = ?', [
    name,
    description || null,
    categoryId,
  ]);

  const [rows] = await pool.execute(
    `SELECT c.id, c.name, c.description, c.created_at,
            COUNT(p.id) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     WHERE c.id = ?
     GROUP BY c.id
     LIMIT 1`,
    [categoryId]
  );

  return sendSuccess(res, {
    message: 'Catégorie mise à jour avec succès.',
    data: { category: rows[0] },
  });
});

const deleteCategory = asyncHandler(async (req, res) => {
  const categoryId = Number(req.params.id);

  const [existingRows] = await pool.execute(
    'SELECT id FROM categories WHERE id = ? LIMIT 1',
    [categoryId]
  );
  if (existingRows.length === 0) {
    throw new AppError('Catégorie introuvable.', 404);
  }

  const [[linked]] = await pool.execute(
    'SELECT COUNT(*) AS count FROM products WHERE category_id = ?',
    [categoryId]
  );

  if (linked.count > 0) {
    throw new AppError(
      `Impossible de supprimer cette catégorie : ${linked.count} produit(s) y sont encore associés. Réaffectez ou supprimez ces produits d’abord.`,
      409
    );
  }

  await pool.execute('DELETE FROM categories WHERE id = ?', [categoryId]);

  return sendSuccess(res, {
    message: 'Catégorie supprimée avec succès.',
  });
});

// =====================================================
// Orders Management
// =====================================================
const getAdminOrders = asyncHandler(async (req, res) => {
  const status = (req.query.status || '').trim();
  const search = (req.query.search || '').trim();

  const conditions = [];
  const params = [];

  if (status) {
    conditions.push('o.status = ?');
    params.push(status);
  }

  if (search) {
    conditions.push('(o.customer_name LIKE ? OR o.customer_phone LIKE ? OR CAST(o.id AS CHAR) = ?)');
    params.push(`%${search}%`, `%${search}%`, search);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const [orders] = await pool.execute(
    `SELECT o.*,
            u.email AS user_email,
            (SELECT COALESCE(SUM(oi.quantity), 0) FROM order_items oi WHERE oi.order_id = o.id) AS items_count
     FROM orders o
     LEFT JOIN users u ON u.id = o.user_id
     ${whereClause}
     ORDER BY o.created_at DESC, o.id DESC`,
    params
  );

  return sendSuccess(res, {
    message: 'Commandes récupérées avec succès.',
    data: { orders },
  });
});

const getAdminOrderById = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const order = await orderService.getOrderById(orderId);

  if (!order) {
    throw new AppError('Commande introuvable.', 404);
  }

  return sendSuccess(res, {
    message: 'Détails de la commande récupérés.',
    data: { order },
  });
});

const updateAdminOrderStatus = asyncHandler(async (req, res) => {
  const orderId = Number(req.params.id);
  const { status } = req.body;

  const updatedOrder = await orderService.updateOrderStatus(orderId, status);

  return sendSuccess(res, {
    message: 'Statut de la commande mis à jour avec succès.',
    data: { order: updatedOrder },
  });
});

// =====================================================
// Customers Management
// =====================================================
const getAdminCustomers = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const conditions = ["u.role = 'customer'"];
  const params = [];

  if (search) {
    conditions.push('(u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  const [customers] = await pool.execute(
    `SELECT u.id, u.name, u.email, u.phone, u.role, u.created_at,
            COUNT(o.id) AS orders_count,
            COALESCE(SUM(CASE WHEN o.status != 'cancelled' THEN o.total ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     ${whereClause}
     GROUP BY u.id
     ORDER BY u.created_at DESC`,
    params
  );

  return sendSuccess(res, {
    message: 'Clients récupérés avec succès.',
    data: { customers },
  });
});

const getAdminCustomerById = asyncHandler(async (req, res) => {
  const customerId = Number(req.params.id);

  const [rows] = await pool.execute(
    "SELECT id, name, email, phone, role, created_at FROM users WHERE id = ? AND role = 'customer' LIMIT 1",
    [customerId]
  );

  if (rows.length === 0) {
    throw new AppError('Client introuvable.', 404);
  }

  const [orders] = await pool.execute(
    `SELECT id, customer_name, city, total, status, payment_method, created_at
     FROM orders
     WHERE user_id = ?
     ORDER BY created_at DESC, id DESC`,
    [customerId]
  );

  return sendSuccess(res, {
    message: 'Détails du client récupérés.',
    data: {
      customer: rows[0],
      orders,
    },
  });
});

module.exports = {
  getStats,
  getAdminProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  createCategory,
  updateCategory,
  deleteCategory,
  getAdminOrders,
  getAdminOrderById,
  updateAdminOrderStatus,
  getAdminCustomers,
  getAdminCustomerById,
};
