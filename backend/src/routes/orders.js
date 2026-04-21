const express = require('express')
const router  = express.Router()
const db      = require('../db/index')

// GET /api/orders
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        o.id,
        o.status,
        o.total,
        o.payment_method,
        o.delivery_type,
        o.created_at,
        u.name  AS customer_name,
        u.phone AS customer_phone,
        st.name AS store_name
      FROM orders o
      JOIN users  u  ON u.id  = o.user_id
      JOIN stores st ON st.id = o.store_id
      ORDER BY o.created_at DESC
    `)
    res.json({ success: true, data: result.rows })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

module.exports = router