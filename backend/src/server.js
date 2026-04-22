const express = require('express')
const cors = require('cors')
require('dotenv').config()

const app = express()

// Middleware
app.use(cors())
app.use(express.json())

// Routes
app.use('/api/auth', require('./routes/auth'))           // ← NEW: auth routes
app.use('/api/products', require('./routes/products'))
app.use('/api/orders', require('./routes/orders'))
app.use('/api/stores', require('./routes/stores'))

// Health check
app.get('/', (req, res) => {
  res.json({ message: '🍗 Country Chicken Co API is running!' })
})

// Global error handler (catches any unhandled errors)
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err)
  res.status(500).json({ success: false, message: 'Internal server error' })
})

const PORT = process.env.PORT || 8000
app.listen(PORT, () => {
  console.log(`✅ Server running on http://localhost:${PORT}`)
})