const mongoose = require('mongoose');

// Parent Schema
const parentSchema = new mongoose.Schema({
    // Basic Details
    profileImage: {
        type: String,
        default: null
    },
    parentId: {
        type: String,
        unique: true,
        trim: true,
        sparse: true
    },
    parentName: {
        type: String,
        required: [true, 'Parent name is required'],
        trim: true,
        maxlength: [100, 'Parent name cannot exceed 100 characters']
    },
    gender: {
        type: String,
        enum: ['Male', 'Female', 'Other'],
        required: [true, 'Gender is required']
    },
    email: {
        type: String,
        required: [true, 'Email is required'],
        unique: true,
        lowercase: true,
        trim: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address']
    },
    phoneNumber: {
        type: String,
        required: [true, 'Phone number is required'],
        trim: true
    },
    age: {
        type: Number,
        min: [0, 'Age cannot be negative'],
        default: null
    },
    occupation: {
        type: String,
        trim: true,
        default: null
    },
    annualIncome: {
        type: String,
        trim: true,
        default: null
    },
    relationToStudent: {
        type: String,
        enum: ['Father', 'Mother', 'Guardian', 'Other'],
        default: 'Father'
    },
    category: {
        type: String,
        trim: true,
        default: null
    },
    address: {
        type: String,
        trim: true,
        default: null
    },
    city: {
        type: String,
        trim: true,
        default: null
    },
    pinCode: {
        type: String,
        trim: true,
        default: null
    },
    state: {
        type: String,
        trim: true,
        default: null
    },

    // Linked Students (Array of student references)
    linkedStudents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Student'
    }],

    // Documents
    documents: {
        aadharCard: {
            type: String,
            default: null
        },
        birthCertificate: {
            type: String,
            default: null
        },
        incomeCertificate: {
            type: String,
            default: null
        }
    },

    // Status
    status: {
        type: String,
        enum: ['active', 'inactive'],
        default: 'active'
    },

    // Created by admin
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Admin',
        required: true
    },

    // Timestamps
    createdAt: {
        type: Date,
        default: Date.now
    },
    updatedAt: {
        type: Date,
        default: Date.now
    }
});

// Update updatedAt before saving
parentSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Indexes for better query performance
parentSchema.index({ email: 1 });
parentSchema.index({ parentId: 1 });
parentSchema.index({ phoneNumber: 1 });
parentSchema.index({ createdBy: 1 });
parentSchema.index({ status: 1 });
parentSchema.index({ linkedStudents: 1 });

// Ensure virtuals are included in JSON output
parentSchema.set('toJSON', { virtuals: true });
parentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Parent', parentSchema);

