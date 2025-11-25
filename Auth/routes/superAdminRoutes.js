const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../middleware/auth');
const {
    loginSuperAdmin,
    getSuperAdminProfile,
    loginAsClubAdmin
} = require('../controllers/superAdminAuth');

// Public routes
router.post('/login', loginSuperAdmin);

// Protected routes (SuperAdmin only)
router.get('/profile', protect, authorize('superadmin'), getSuperAdminProfile);
router.post('/login-as-club-admin/:clubId', protect, authorize('superadmin'), loginAsClubAdmin);

module.exports = router;
