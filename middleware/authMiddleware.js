const jwt = require('jsonwebtoken');

// This function runs BEFORE the actual route handler, whenever it's
// attached to a route. It checks for a valid JWT in the Authorization header.
const authenticateToken = (req, res, next) => {
    // Expected header format: "Authorization: Bearer <token>"
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // grabs the part after "Bearer "

    if (!token) {
        return res.status(401).json({ success: false, message: 'No token provided - access denied' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
        if (err) {
            // Covers both an invalid signature (tampered/fake token)
            // and an expired token
            return res.status(403).json({ success: false, message: 'Invalid or expired token' });
        }

        // Attach the decoded payload (id, email) to req.user so that
        // every route handler after this middleware can access
        // "who is making this request" via req.user.id
        req.user = decoded;
        next(); // pass control to the actual route handler
    });
};

module.exports = authenticateToken;
