// Role middleware is a FACTORY FUNCTION — it returns a middleware function
// This lets us specify WHICH roles are allowed when we define the route
//
// Usage in routes:
//   router.get('/admin/orders', authMiddleware, roleMiddleware('admin', 'superadmin'), handler)
//   router.delete('/users/:id', authMiddleware, roleMiddleware('superadmin'), handler)

const roleMiddleware = (...allowedRoles) => {
  // Returns the actual middleware function
  return (req, res, next) => {
    // authMiddleware must run first — it sets req.user
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required.'
      })
    }

    const userRole = req.user.role

    // Check if user's role is in the allowed roles list
    // allowedRoles could be ['admin', 'superadmin'] or just ['superadmin']
    if (!allowedRoles.includes(userRole)) {
      return res.status(403).json({
        success: false,
        message: `Access denied. Required role: ${allowedRoles.join(' or ')}. Your role: ${userRole}`
      })
    }

    // Role is allowed — continue to route handler
    next()
  }
}

module.exports = roleMiddleware

// ─────────────────────────────────────────────
// ROLE HIERARCHY for Country Chicken Co:
//
//  superadmin → can do EVERYTHING
//    ├── create/delete stores
//    ├── promote users to admin
//    ├── view all analytics
//    └── everything admin can do
//
//  admin → manages day-to-day operations
//    ├── manage products & inventory
//    ├── view & update all orders
//    ├── manage time slots
//    └── everything customer can do
//
//  customer → regular user
//    ├── browse products
//    ├── place orders
//    └── view their own orders only
// ─────────────────────────────────────────────