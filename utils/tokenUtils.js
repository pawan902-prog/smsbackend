const jwt = require('jsonwebtoken');

// Generate JWT Token for Admin
const generateToken = (admin) => {
    const jwtSecret = process.env.JWT_SECRET || 'demo_jwt_secret_key_for_testing_only';

    // Debug: Log secret being used (first 10 chars only)
    if (process.env.NODE_ENV === 'development') {
        console.log('🔐 Token Generation - Secret used:', jwtSecret.substring(0, 10) + '...');
    }

    // Token payload for admin
    const payload = {
        id: admin._id,
        email: admin.email,
        name: admin.name,
        userType: 'admin',
        role: 'admin',
        isVerified: admin.isVerified || true,
        type: 'admin'
    };

    return jwt.sign(payload, jwtSecret, { expiresIn: '7d' });
};

// Verify token and extract user info
const verifyToken = (token) => {
    try {
        const jwtSecret = process.env.JWT_SECRET || 'demo_jwt_secret_key_for_testing_only';

        // Debug logging
        if (process.env.NODE_ENV === 'development') {
            console.log('🔐 Verifying token with secret:', jwtSecret.substring(0, 10) + '...');
            console.log('🔐 Token length:', token ? token.length : 0);
        }

        const decoded = jwt.verify(token, jwtSecret);

        if (process.env.NODE_ENV === 'development') {
            console.log('✅ Token verified successfully:', {
                id: decoded.id,
                type: decoded.type,
                userType: decoded.userType,
                exp: decoded.exp ? new Date(decoded.exp * 1000).toISOString() : 'No expiration'
            });
        }

        return {
            success: true,
            data: decoded
        };
    } catch (error) {
        console.error('❌ Token verification error:', {
            name: error.name,
            message: error.message,
            expired: error.name === 'TokenExpiredError',
            invalid: error.name === 'JsonWebTokenError'
        });

        return {
            success: false,
            error: error.message,
            errorName: error.name
        };
    }
};



module.exports = {
    generateToken,
    verifyToken
};
