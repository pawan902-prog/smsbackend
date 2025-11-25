const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../../middleware/auth');
const {
    createParent,
    updateParentDetails,
    addStudentToParent,
    linkStudents,
    unlinkStudent,
    updateParentDocuments,
    getParentById,
    getAllParents,
    getLinkedStudents,
    deleteParent
} = require('../controllers/parentController');

// All routes are protected and require admin role
router.use(protect);
router.use(authorize('admin'));

// Create parent (Basic Details - First Tab)
router.post('/', createParent);

// Get all parents with pagination and filters
router.get('/', getAllParents);

// Get parent by ID
router.get('/:parentId', getParentById);

// Get linked students for a parent
router.get('/:parentId/students', getLinkedStudents);

// Update parent basic details
router.patch('/:parentId', updateParentDetails);

// Update parent documents
router.patch('/:parentId/documents', updateParentDocuments);

// Add student with full details and link to parent (Linked Student Form)
router.post('/:parentId/add-student', addStudentToParent);

// Link existing students to parent
router.post('/:parentId/link-students', linkStudents);

// Unlink student from parent
router.delete('/:parentId/unlink-student/:studentId', unlinkStudent);

// Delete parent
router.delete('/:parentId', deleteParent);

module.exports = router;

