const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../middleware/auth');
const {
    createTeacher,
    updateMedicalDetails,
    updateProfessionalDetails,
    updateSalaryBankDetails,
    updateBackgroundInfo,
    updateDocuments,
    getTeacherById,
    getAllTeachers,
    deleteTeacher
} = require('../controllers/teacherController');

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// Create teacher (Basic Details & Medical - First Tab)
router.post('/', createTeacher);

// Get all teachers with pagination and filters
router.get('/', getAllTeachers);

// Get teacher by ID
router.get('/:teacherId', getTeacherById);

// Update Medical & Physical Details
router.patch('/:teacherId/medical', updateMedicalDetails);

// Update Professional Details (Second Tab)
router.patch('/:teacherId/professional', updateProfessionalDetails);

// Update Salary & Bank Details (Third Tab)
router.patch('/:teacherId/salary-bank', updateSalaryBankDetails);

// Update Background Information (Fourth Tab)
router.patch('/:teacherId/background', updateBackgroundInfo);

// Update Documents (Fifth Tab)
router.patch('/:teacherId/documents', updateDocuments);

// Delete teacher
router.delete('/:teacherId', deleteTeacher);

module.exports = router;

