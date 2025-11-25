const mongoose = require('mongoose');

// Thana Schema
const thanaSchema = new mongoose.Schema({
    // District Reference (Required)
    districtId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'District',
        required: [true, 'District ID is required'],
        index: true
    },

    // Thana Name
    name: {
        type: String,
        required: [true, 'Thana name is required'],
        trim: true,
        maxlength: [100, 'Thana name cannot exceed 100 characters']
    },

    // Status
    isActive: {
        type: Boolean,
        default: true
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

// Compound index to ensure unique thana name per district
thanaSchema.index({ districtId: 1, name: 1 }, { unique: true });
thanaSchema.index({ name: 1 });
thanaSchema.index({ isActive: 1 });

// Update the updatedAt field before saving
thanaSchema.pre('save', function (next) {
    this.updatedAt = Date.now();
    next();
});

// Ensure virtuals are included in JSON output
thanaSchema.set('toJSON', { virtuals: true });
thanaSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Thana', thanaSchema);

