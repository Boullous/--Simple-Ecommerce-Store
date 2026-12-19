const { pool } = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const { sendSuccess } = require('../utils/apiResponse');

const DEFAULT_SETTINGS = {
  store_name: 'ShopNow',
  shipping_fee: 30,
  currency: 'MAD',
  contact_email: 'contact@shopnow.ma',
  contact_phone: '+212 5 22 45 67 89',
  contact_address: "120 Boulevard d'Anfa, Casablanca, Maroc",
};

const getPublicSettings = asyncHandler(async (_req, res) => {
  const [rows] = await pool.execute(
    'SELECT store_name, shipping_fee, currency, contact_email, contact_phone, contact_address FROM store_settings WHERE id = 1 LIMIT 1'
  );

  const settings = rows.length > 0 ? rows[0] : DEFAULT_SETTINGS;

  return sendSuccess(res, {
    message: 'Paramètres de la boutique récupérés.',
    data: { settings },
  });
});

const updateSettings = asyncHandler(async (req, res) => {
  const { store_name, shipping_fee, contact_email, contact_phone, contact_address } = req.body;
  const parsedShippingFee = Math.round(Number(shipping_fee) * 100) / 100;

  await pool.execute(
    `INSERT INTO store_settings (id, store_name, shipping_fee, currency, contact_email, contact_phone, contact_address)
     VALUES (1, ?, ?, 'MAD', ?, ?, ?)
     ON DUPLICATE KEY UPDATE
       store_name = VALUES(store_name),
       shipping_fee = VALUES(shipping_fee),
       contact_email = VALUES(contact_email),
       contact_phone = VALUES(contact_phone),
       contact_address = VALUES(contact_address)`,
    [store_name, parsedShippingFee, contact_email, contact_phone, contact_address]
  );

  const [rows] = await pool.execute(
    'SELECT store_name, shipping_fee, currency, contact_email, contact_phone, contact_address FROM store_settings WHERE id = 1 LIMIT 1'
  );

  return sendSuccess(res, {
    message: 'Paramètres de la boutique mis à jour.',
    data: { settings: rows[0] },
  });
});

module.exports = {
  getPublicSettings,
  updateSettings,
};
