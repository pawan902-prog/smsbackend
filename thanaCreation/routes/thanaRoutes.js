const express = require('express');
const router = express.Router();
const {
    createThana,
    getAllThanas,
    getThanaById,
    getThanasByDistrict,
    updateThana,
    deleteThana
} = require('../controllers/thanaController');

// Thana Routes - All Public Access

// Create thana
router.post('/', createThana);

// Get all thanas
router.get('/', getAllThanas);

// Get thanas by district ID
router.get('/district/:districtId', getThanasByDistrict);

// Get thana by ID
router.get('/:thanaId', getThanaById);

// Update thana
router.put('/:thanaId', updateThana);

// Delete thana
router.delete('/:thanaId', deleteThana);

module.exports = router;

