const mongoose = require('mongoose');

// Teacher Schema
const teacherSchema = new mongoose.Schema({
    // Basic Details
    profileImage: {
        type: String,
        default: null
    },
    teacherName: {
        type: String,
        required: [true, 'Teacher name is required'],
        trim: true,
        maxlength: [100, 'Teacher name cannot exceed 100 characters']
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

    // Medical & Physical Details
    height: {
        type: String,
        trim: true,
        default: null
    },
    weight: {
        type: String,
        trim: true,
        default: null
    },
    bloodGroup: {
        type: String,
        trim: true,
        default: null
    },
    allergies: {
        type: String,
        trim: true,
        default: null
    },
    medicalReport: {
        type: String,
        default: null
    },

    // Professional Details
    teacherId: {
        type: String,
        unique: true,
        trim: true,
        sparse: true
    },
    designation: {
        type: String,
        trim: true,
        default: null
    },
    department: {
        type: String,
        trim: true,
        default: null
    },
    subjectsAssigned: {
        type: [String],
        default: []
    },
    assignedClasses: {
        type: [String],
        default: []
    },
    classIncharge: {
        type: String,
        trim: true,
        default: null
    },
    employeeType: {
        type: String,
        enum: ['Part Time', 'Full Time', 'Contract', 'Temporary'],
        default: null
    },
    joiningDate: {
        type: Date,
        default: null
    },

    // Salary & Bank Details
    salaryDetails: {
        basicSalary: {
            type: String,
            trim: true,
            default: null
        },
        accountHolderName: {
            type: String,
            trim: true,
            default: null
        },
        accountNo: {
            type: String,
            trim: true,
            default: null
        },
        bankName: {
            type: String,
            trim: true,
            default: null
        },
        ifscCode: {
            type: String,
            trim: true,
            default: null
        },
        panNo: {
            type: String,
            trim: true,
            default: null
        }
    },

    // Background Information
    backgroundInfo: {
        aboutBio: {
            type: String,
            trim: true,
            default: null
        },
        education: {
            type: String,
            trim: true,
            default: null
        },
        experience: {
            type: String,
            trim: true,
            default: null
        }
    },

    // Documents
    documents: {
        // Personal and Identify Documents
        aadharCard: {
            type: String,
            default: null
        },
        birthCertificate: {
            type: String,
            default: null
        },
        // Educational Documents
        tenthDMC: {
            type: String,
            default: null
        },
        twelfthDMC: {
            type: String,
            default: null
        },
        graduationResult: {
            type: String,
            default: null
        },
        // Professional Documents
        msc: {
            type: String,
            default: null
        },
        bed: {
            type: String,
            default: null
        },
        // Experience Proof
        previousSchoolExperienceLetter: {
            type: String,
            default: null
        },
        characterCertificate: {
            type: String,
            default: null
        }
    },

    // Status
    status: {
        type: String,
        enum: ['active', 'inactive', 'resigned', 'retired'],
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
teacherSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Indexes for better query performance
teacherSchema.index({ email: 1 });
teacherSchema.index({ teacherId: 1 });
teacherSchema.index({ phoneNumber: 1 });
teacherSchema.index({ createdBy: 1 });
teacherSchema.index({ status: 1 });
teacherSchema.index({ department: 1 });
teacherSchema.index({ employeeType: 1 });

// Ensure virtuals are included in JSON output
teacherSchema.set('toJSON', { virtuals: true });
teacherSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Teacher', teacherSchema);

