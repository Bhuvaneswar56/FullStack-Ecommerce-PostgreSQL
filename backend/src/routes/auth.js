const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../db')
const authMiddleware = require('../middleware/auth')

const router = express.Router()

// ─────────────────────────────────────────────
// POST /api/auth/register
// Creates a new user account
// Body: { name, email, password, phone, role? }
// ─────────────────────────────────────────────
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, phone, role } = req.body

    // 1. Validate required fields
    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.'
      })
    }

    // 2. Check if email already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    )

    if (existingUser.rows.length > 0) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists.'
      })
    }

    // 3. Hash the password
    // bcrypt.hash(password, saltRounds)
    // saltRounds = 10 means it runs the hashing algorithm 2^10 = 1024 times
    // This makes brute-force attacks very slow
    // NEVER store plain text passwords. EVER.
    const saltRounds = 10
    const hashedPassword = await bcrypt.hash(password, saltRounds)

    // 4. Determine role (only allow customer on public register)
    // To prevent anyone from self-assigning admin role via API!
    // Admins are created separately or promoted by superadmin
    const userRole = 'customer' // Always force 'customer' on public registration

    // 5. Insert user into database
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, phone, role)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id, name, email, phone, role, created_at`,
      [name, email, hashedPassword, phone || null, userRole]
    )

    const newUser = result.rows[0]

    // 6. Create JWT token so user is immediately logged in after register
    const token = jwt.sign(
      {
        userId: newUser.id,
        email: newUser.email,
        role: newUser.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' } // Token expires in 7 days
    )

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        phone: newUser.phone,
        role: newUser.role
      }
    })
  } catch (err) {
    console.error('Register error:', err)
    res.status(500).json({
      success: false,
      message: 'Registration failed. Please try again.'
    })
  }
})

// ─────────────────────────────────────────────
// POST /api/auth/login
// Authenticates user and returns JWT token
// Body: { email, password }
// ─────────────────────────────────────────────
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body

    // 1. Validate inputs
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.'
      })
    }

    // 2. Find user by email
    const result = await pool.query(
      'SELECT id, name, email, phone, role, password_hash FROM users WHERE email = $1',
      [email]
    )

    if (result.rows.length === 0) {
      // IMPORTANT: Use same message for "user not found" and "wrong password"
      // This prevents "email enumeration" attacks (hackers can't tell if email exists)
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      })
    }

    const user = result.rows[0]

    // 3. Compare provided password with stored hash
    // bcrypt.compare() hashes the plain password the same way and compares
    // This is the ONLY correct way to verify bcrypt passwords
    const isPasswordValid = await bcrypt.compare(password, user.password_hash)

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      })
    }

    // 4. Generate JWT token
    const token = jwt.sign(
      {
        userId: user.id,
        email: user.email,
        role: user.role
      },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      success: true,
      message: 'Login successful!',
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role
      }
    })
  } catch (err) {
    console.error('Login error:', err)
    res.status(500).json({
      success: false,
      message: 'Login failed. Please try again.'
    })
  }
})

// ─────────────────────────────────────────────
// GET /api/auth/me
// Returns current logged-in user's profile
// Requires: Authorization header with valid JWT
// ─────────────────────────────────────────────
router.get('/me', authMiddleware, async (req, res) => {
  try {
    // req.user was set by authMiddleware (contains userId, email, role from JWT)
    const result = await pool.query(
      'SELECT id, name, email, phone, role, created_at FROM users WHERE id = $1',
      [req.user.userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found.'
      })
    }

    res.json({
      success: true,
      user: result.rows[0]
    })
  } catch (err) {
    console.error('Get me error:', err)
    res.status(500).json({
      success: false,
      message: 'Failed to fetch user profile.'
    })
  }
})

// ─────────────────────────────────────────────
// PUT /api/auth/promote
// Promote a user to admin (superadmin only)
// Body: { userId, newRole }
// ─────────────────────────────────────────────
const roleMiddleware = require('../middleware/role')

router.put('/promote', authMiddleware, roleMiddleware('superadmin'), async (req, res) => {
  try {
    const { userId, newRole } = req.body

    const validRoles = ['customer', 'admin', 'superadmin']
    if (!validRoles.includes(newRole)) {
      return res.status(400).json({
        success: false,
        message: `Invalid role. Must be one of: ${validRoles.join(', ')}`
      })
    }

    const result = await pool.query(
      'UPDATE users SET role = $1 WHERE id = $2 RETURNING id, name, email, role',
      [newRole, userId]
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'User not found.' })
    }

    res.json({
      success: true,
      message: `User promoted to ${newRole}`,
      user: result.rows[0]
    })
  } catch (err) {
    console.error('Promote error:', err)
    res.status(500).json({ success: false, message: 'Failed to update role.' })
  }
})

module.exports = router