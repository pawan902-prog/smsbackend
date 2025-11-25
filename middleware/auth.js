const { verifyToken } = require('../utils/tokenUtils');
const Admin = require('../Auth/models/adminModel');
const { errorResponse } = require('../utils/responseFormat');

// Protect routes - Verify JWT token
const protect = async (req, res, next) => {
    try {
        let token;

        // Get token from header
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json(errorResponse('Not authorized, no token provided', 401));
        }

        // Verify token
        const tokenResult = verifyToken(token);

        if (!tokenResult.success) {
            return res.status(401).json(errorResponse('Not authorized, invalid token', 401));
        }

        // Get admin from token
        const admin = await Admin.findById(tokenResult.data.id).select('-password');

        if (!admin) {
            return res.status(401).json(errorResponse('Admin not found', 401));
        }

        // Attach admin to request
        req.user = admin;
        req.userType = tokenResult.data.userType;

        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        return res.status(401).json(errorResponse('Not authorized', 401));
    }
};

// Authorize by role
const authorize = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json(errorResponse('Not authorized', 401));
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json(errorResponse('Access denied. Insufficient permissions', 403));
        }

        next();
    };
};

module.exports = {
    protect,
    authorize
};

