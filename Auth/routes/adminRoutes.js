const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../middleware/auth');
const {
    signupAdmin,
    loginAdmin,
    getAdminProfile
} = require('../controllers/adminAuth');

// Public routes
router.post('/signup', signupAdmin);
router.post('/login', loginAdmin);

// Protected routes (Admin only)
router.get('/profile', protect, authorize('admin'), getAdminProfile);

module.exports = router;
