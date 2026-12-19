const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, AppError } = require('../utils/apiResponse');

const getProducts = asyncHandler(async (req, res) => {
  const search = (req.query.search || '').trim();
  const category = req.query.category ? Number(req.query.category) : null;
  const featured = req.query.featured === 'true' || req.query.featured === '1';
  const sort = req.query.sort || 'newest';
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));
  const offset = (page - 1) * limit;

  const conditions = ['p.is_active = 1'];
  const params = [];

  if (search) {
    conditions.push('(p.name LIKE ? OR p.description LIKE ?)');
    params.push(`%${search}%`, `%${search}%`);
  }

  if (category && Number.isInteger(category) && category > 0) {
    conditions.push('p.category_id = ?');
    params.push(category);
  }

  if (featured) {
    conditions.push('p.is_featured = 1');
  }

  const whereClause = `WHERE ${conditions.join(' AND ')}`;

  let orderBy = 'p.created_at DESC, p.id DESC';
  if (sort === 'price_asc') {
    orderBy = 'p.price ASC, p.id DESC';
  } else if (sort === 'price_desc') {
    orderBy = 'p.price DESC, p.id DESC';
  } else if (sort === 'name_asc') {
    orderBy = 'p.name ASC';
  }

  const [countRows] = await pool.execute(
    `SELECT COUNT(*) AS total FROM products p ${whereClause}`,
    params
  );
  const totalItems = countRows[0].total;
  const totalPages = Math.max(1, Math.ceil(totalItems / limit));

  const [products] = await pool.query(
    `SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
            p.price, p.stock, p.image, p.is_active, p.is_featured, p.created_at
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     ${whereClause}
     ORDER BY ${orderBy}
     LIMIT ? OFFSET ?`,
    [...params, limit, offset]
  );

  return sendSuccess(res, {
    message: 'Produits récupérés avec succès.',
    data: {
      products,
      pagination: {
        page,
        limit,
        totalItems,
        totalPages,
      },
    },
  });
});

const getProductById = asyncHandler(async (req, res) => {
  const productId = Number(req.params.id);

  const [rows] = await pool.execute(
    `SELECT p.id, p.category_id, c.name AS category_name, p.name, p.description,
            p.price, p.stock, p.image, p.is_active, p.is_featured, p.created_at
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.id = ? AND p.is_active = 1
     LIMIT 1`,
    [productId]
  );

  if (rows.length === 0) {
    throw new AppError('Produit introuvable ou indisponible.', 404);
  }

  const product = rows[0];

  const [relatedProducts] = await pool.execute(
    `SELECT p.id, p.category_id, c.name AS category_name, p.name, p.price, p.stock, p.image, p.is_featured
     FROM products p
     INNER JOIN categories c ON c.id = p.category_id
     WHERE p.category_id = ? AND p.id != ? AND p.is_active = 1
     ORDER BY p.created_at DESC
     LIMIT 4`,
    [product.category_id, product.id]
  );

  return sendSuccess(res, {
    message: 'Détails du produit récupérés.',
    data: {
      product,
      relatedProducts,
    },
  });
});

module.exports = {
  getProducts,
  getProductById,
};
