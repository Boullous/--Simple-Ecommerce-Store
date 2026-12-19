const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess, AppError } = require('../utils/apiResponse');

const getCategories = asyncHandler(async (_req, res) => {
  const [categories] = await pool.execute(
    `SELECT c.id, c.name, c.description, c.created_at,
            COUNT(CASE WHEN p.is_active = 1 THEN 1 END) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     GROUP BY c.id
     ORDER BY c.name ASC`
  );

  return sendSuccess(res, {
    message: 'Catégories récupérées avec succès.',
    data: { categories },
  });
});

const getCategoryById = asyncHandler(async (req, res) => {
  const categoryId = Number(req.params.id);

  const [rows] = await pool.execute(
    `SELECT c.id, c.name, c.description, c.created_at,
            COUNT(CASE WHEN p.is_active = 1 THEN 1 END) AS product_count
     FROM categories c
     LEFT JOIN products p ON p.category_id = c.id
     WHERE c.id = ?
     GROUP BY c.id
     LIMIT 1`,
    [categoryId]
  );

  if (rows.length === 0) {
    throw new AppError('Catégorie introuvable.', 404);
  }

  return sendSuccess(res, {
    message: 'Catégorie récupérée avec succès.',
    data: { category: rows[0] },
  });
});

module.exports = {
  getCategories,
  getCategoryById,
};
