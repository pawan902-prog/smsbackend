const mongoose = require('mongoose');

// Student Schema
const studentSchema = new mongoose.Schema({
    // Basic Details
    profileImage: {
        type: String,
        default: null
    },
    studentName: {
        type: String,
        required: [true, 'Student name is required'],
        trim: true,
        maxlength: [100, 'Student name cannot exceed 100 characters']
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
    category: {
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
    age: {
        type: Number,
        min: [0, 'Age cannot be negative'],
        default: null
    },
    dob: {
        type: Date,
        default: null
    },
    phoneNumber: {
        type: String,
        trim: true,
        default: null
    },
    address: {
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
    lastMedicalCheckupDate: {
        type: Date,
        default: null
    },
    medicalReport: {
        type: String,
        default: null
    },
    allergies: {
        type: String,
        trim: true,
        default: null
    },
    doctorRemarks: {
        type: String,
        trim: true,
        default: null
    },

    // Parents & Guardian Details
    fatherDetails: {
        loginId: {
            type: String,
            trim: true,
            default: null
        },
        name: {
            type: String,
            trim: true,
            default: null
        },
        occupation: {
            type: String,
            trim: true,
            default: null
        },
        contactNo: {
            type: String,
            trim: true,
            default: null
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: null
        },
        parentIncome: {
            type: String,
            trim: true,
            default: null
        }
    },
    motherDetails: {
        loginId: {
            type: String,
            trim: true,
            default: null
        },
        name: {
            type: String,
            trim: true,
            default: null
        },
        occupation: {
            type: String,
            trim: true,
            default: null
        },
        contactNo: {
            type: String,
            trim: true,
            default: null
        },
        email: {
            type: String,
            trim: true,
            lowercase: true,
            default: null
        }
    },
    guardianDetails: {
        name: {
            type: String,
            trim: true,
            default: null
        },
        relation: {
            type: String,
            trim: true,
            default: null
        }
    },

    // Academic Information
    studentApaarId: {
        type: String,
        trim: true,
        default: null
    },
    penNo: {
        type: String,
        trim: true,
        default: null
    },
    admissionNo: {
        type: String,
        trim: true,
        default: null
    },
    admissionDate: {
        type: Date,
        default: null
    },
    class: {
        type: String,
        trim: true,
        default: null
    },
    section: {
        type: String,
        trim: true,
        default: null
    },
    rollNo: {
        type: String,
        trim: true,
        default: null
    },
    classTeacher: {
        type: String,
        trim: true,
        default: null
    },
    previousSchool: {
        type: String,
        trim: true,
        default: null
    },

    // Transport Management
    transportDetails: {
        busNo: {
            type: String,
            trim: true,
            default: null
        },
        routeName: {
            type: String,
            trim: true,
            default: null
        },
        departureTime: {
            type: String,
            trim: true,
            default: null
        },
        arrivalTime: {
            type: String,
            trim: true,
            default: null
        },
        driverName: {
            type: String,
            trim: true,
            default: null
        },
        hostelFacilities: {
            type: Boolean,
            default: false
        }
    },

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
        previousSchoolTC: {
            type: String,
            default: null
        },
        previousReportCard: {
            type: String,
            default: null
        },
        admissionForm: {
            type: String,
            default: null
        },
        feesReceipt: {
            type: String,
            default: null
        },
        transportIdBusPass: {
            type: String,
            default: null
        },
        hostelBoardingForm: {
            type: String,
            default: null
        }
    },

    // Parent Reference (Many-to-Many: Students can have multiple parents)
    parents: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Parent'
    }],

    // Status
    status: {
        type: String,
        enum: ['active', 'inactive', 'graduated', 'transferred'],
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
studentSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Indexes for better query performance
studentSchema.index({ email: 1 });
studentSchema.index({ studentApaarId: 1 });
studentSchema.index({ admissionNo: 1 });
studentSchema.index({ createdBy: 1 });
studentSchema.index({ status: 1 });
studentSchema.index({ parents: 1 });

// Ensure virtuals are included in JSON output
studentSchema.set('toJSON', { virtuals: true });
studentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Student', studentSchema);

