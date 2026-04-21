const express = require('express')
const cors    = require('cors')
require('dotenv').config()

// Import db (runs connection test on startup)
const db = require('./db/index')

// Import routes
const productRoutes = require('./routes/products')
const orderRoutes   = require('./routes/orders')
const storeRoutes   = require('./routes/stores')

const app  = express()
const PORT = process.env.PORT || 5000

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/products', productRoutes)
app.use('/api/orders',   orderRoutes)
app.use('/api/stores',   storeRoutes)

// Health check
app.get('/', (req, res) => {
  res.json({ message: '🍗 Country Chicken Co API is running' })
})

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})