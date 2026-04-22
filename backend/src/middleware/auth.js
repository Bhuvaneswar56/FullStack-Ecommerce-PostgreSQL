const jwt = require('jsonwebtoken')

// This middleware runs BEFORE the route handler
// It checks: "Is there a valid JWT token? Who is this person?"
const authMiddleware = (req, res, next) => {
  // 1. Get the token from the request header
  // Frontend sends: Authorization: Bearer eyJhbGci...
  const authHeader = req.headers['authorization']

  if (!authHeader) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. No token provided.'
    })
  }

  // 2. Extract the token (remove "Bearer " prefix)
  // "Bearer eyJhbGci..." → "eyJhbGci..."
  const token = authHeader.split(' ')[1]

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Access denied. Invalid token format.'
    })
  }

  // 3. Verify the token using our secret key
  // jwt.verify() will throw an error if:
  //   - token was tampered with
  //   - token has expired
  //   - token was signed with a different secret
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET)

    // 4. Attach the decoded user info to req.user
    // Now every route after this can access req.user.userId, req.user.role
    req.user = decoded

    // 5. Call next() to pass control to the next middleware or route handler
    next()
  } catch (err) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired token. Please login again.'
    })
  }
}

module.exports = authMiddleware