const express = require('express')
const router  = express.Router()
const db      = require('../db/index')

// GET /api/stores
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT id, name, address, lat, lng, delivery_radius
      FROM stores
      WHERE is_active = true
      ORDER BY name
    `)
    res.json({ success: true, data: result.rows })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

module.exports = router