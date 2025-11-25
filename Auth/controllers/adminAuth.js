const Admin = require('../models/adminModel');
const { generateToken } = require('../../utils/tokenUtils');
const { successResponse, errorResponse } = require('../../utils/responseFormat');

// Admin Signup
const signupAdmin = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        // Validate input
        if (!name || !email || !password) {
            return res.status(400).json(errorResponse('Name, email, and password are required', 400));
        }

        // Validate email format
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json(errorResponse('Please provide a valid email address', 400));
        }

        // Validate password length
        if (password.length < 6) {
            return res.status(400).json(errorResponse('Password must be at least 6 characters', 400));
        }

        // Check if admin already exists
        const existingAdmin = await Admin.findOne({ email: email.toLowerCase() });

        if (existingAdmin) {
            return res.status(400).json(errorResponse('Admin with this email already exists', 400));
        }

        // Create new admin
        const admin = await Admin.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password: password,
            role: 'admin',
            isVerified: true
        });

        // Generate token
        const token = generateToken(admin);

        // Return admin data (without password)
        const adminData = {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
            isVerified: admin.isVerified,
            createdAt: admin.createdAt
        };

        res.status(201).json(successResponse({
            token,
            user: adminData
        }, 'Admin created successfully', 201));

    } catch (error) {
        console.error('Admin Signup Error:', error);

        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(400).json(errorResponse('Admin with this email already exists', 400));
        }

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json(errorResponse(messages.join(', '), 400));
        }

        next(error);
    }
};

// Admin Login
const loginAdmin = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json(errorResponse('Email and password are required', 400));
        }

        // Find admin by email and include password
        const admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password');

        if (!admin) {
            return res.status(401).json(errorResponse('Invalid credentials', 401));
        }

        // Check password
        const isPasswordValid = await admin.comparePassword(password);

        if (!isPasswordValid) {
            return res.status(401).json(errorResponse('Invalid credentials', 401));
        }

        // Generate token
        const token = generateToken(admin);

        // Return admin data (without password)
        const adminData = {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
            isVerified: admin.isVerified,
            createdAt: admin.createdAt
        };

        res.status(200).json(successResponse({
            token,
            user: adminData
        }, 'Admin logged in successfully', 200));

    } catch (error) {
        console.error('Admin Login Error:', error);
        next(error);
    }
};

// Get Admin profile
const getAdminProfile = async (req, res, next) => {
    try {
        const admin = await Admin.findById(req.user._id);

        if (!admin) {
            return res.status(404).json(errorResponse('Admin not found', 404));
        }

        const adminData = {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
            isVerified: admin.isVerified,
            createdAt: admin.createdAt,
            updatedAt: admin.updatedAt
        };

        res.status(200).json(successResponse(adminData, 'Admin profile retrieved successfully', 200));

    } catch (error) {
        next(error);
    }
};

module.exports = {
    signupAdmin,
    loginAdmin,
    getAdminProfile
};
