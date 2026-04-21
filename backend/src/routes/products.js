const express = require('express')
const router  = express.Router()
const db      = require('../db/index')

// GET /api/products
// Returns all active products with their variants
router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT
        p.id,
        p.name,
        p.description,
        p.image_url,
        c.name        AS category,
        json_agg(
          json_build_object(
            'id',           pv.id,
            'sku',          pv.sku,
            'weight',       pv.weight,
            'weight_value', pv.weight_value,
            'price',        pv.price,
            'compare_price',pv.compare_price
          ) ORDER BY pv.sort_order
        ) AS variants
      FROM products p
      JOIN categories c        ON c.id = p.category_id
      JOIN product_variants pv ON pv.product_id = p.id
      WHERE p.is_active = true
        AND pv.is_active = true
        AND pv.visible_to_customer = true
      GROUP BY p.id, p.name, p.description, p.image_url, c.name
    `)

    res.json({ success: true, data: result.rows })
  } catch (err) {
    console.error(err)
    res.status(500).json({ success: false, error: err.message })
  }
})

// GET /api/products/:id
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params

    const result = await db.query(`
      SELECT
        p.id,
        p.name,
        p.description,
        p.image_url,
        c.name AS category,
        json_agg(
          json_build_object(
            'id',     pv.id,
            'sku',    pv.sku,
            'weight', pv.weight,
            'price',  pv.price
          ) ORDER BY pv.sort_order
        ) AS variants
      FROM products p
      JOIN categories c        ON c.id = p.category_id
      JOIN product_variants pv ON pv.product_id = p.id
      WHERE p.id = $1
      GROUP BY p.id, p.name, p.description, p.image_url, c.name
    `, [id])

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, error: 'Product not found' })
    }

    res.json({ success: true, data: result.rows[0] })
  } catch (err) {
    res.status(500).json({ success: false, error: err.message })
  }
})

module.exports = router