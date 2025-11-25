const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../middleware/auth');
const {
    createStudent,
    updateMedicalDetails,
    updateParentsGuardianDetails,
    updateAcademicInfo,
    updateTransportDetails,
    updateDocuments,
    getStudentById,
    getAllStudents,
    deleteStudent
} = require('../controllers/studentController');

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// Create student (Basic Information - First Tab)
router.post('/', createStudent);

// Get all students with pagination and filters
router.get('/', getAllStudents);

// Get student by ID
router.get('/:studentId', getStudentById);

// Update Medical & Physical Details (Second Tab)
router.patch('/:studentId/medical', updateMedicalDetails);

// Update Parents & Guardian Details (Third Tab)
router.patch('/:studentId/parents-guardian', updateParentsGuardianDetails);

// Update Academic Information (Fourth Tab)
router.patch('/:studentId/academic', updateAcademicInfo);

// Update Transport Details (Fifth Tab)
router.patch('/:studentId/transport', updateTransportDetails);

// Update Documents (Sixth Tab)
router.patch('/:studentId/documents', updateDocuments);

// Delete student
router.delete('/:studentId', deleteStudent);

module.exports = router;

