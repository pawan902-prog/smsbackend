const Parent = require('../models/parentModel');
const Student = require('../../studentManagement/models/studentModel');
const { successResponse, errorResponse } = require('../../utils/responseFormat');

// Create Parent (Basic Details - First Tab)
const createParent = async (req, res, next) => {
    try {
        const {
            parentId,
            parentName,
            gender,
            email,
            phoneNumber,
            age,
            occupation,
            annualIncome,
            relationToStudent,
            category,
            address,
            city,
            pinCode,
            state,
            profileImage
        } = req.body;

        // Validate required fields
        if (!parentName || !gender || !email || !phoneNumber) {
            return res.status(400).json(errorResponse('Parent name, gender, email, and phone number are required', 400));
        }

        // Validate email format
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json(errorResponse('Please provide a valid email address', 400));
        }

        // Check if parent with email already exists
        const existingParent = await Parent.findOne({ email: email.toLowerCase() });
        if (existingParent) {
            return res.status(400).json(errorResponse('Parent with this email already exists', 400));
        }

        // Create parent with basic information
        const parent = await Parent.create({
            parentId: parentId ? parentId.trim() : null,
            parentName: parentName.trim(),
            gender,
            email: email.toLowerCase().trim(),
            phoneNumber: phoneNumber.trim(),
            age: age || null,
            occupation: occupation ? occupation.trim() : null,
            annualIncome: annualIncome ? annualIncome.trim() : null,
            relationToStudent: relationToStudent || 'Father',
            category: category ? category.trim() : null,
            address: address ? address.trim() : null,
            city: city ? city.trim() : null,
            pinCode: pinCode ? pinCode.trim() : null,
            state: state ? state.trim() : null,
            profileImage: profileImage || null,
            createdBy: req.user._id
        });

        res.status(201).json(successResponse(
            { parentId: parent._id, parent },
            'Parent created successfully',
            201
        ));

    } catch (error) {
        console.error('Create Parent Error:', error);

        // Handle duplicate key error
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json(errorResponse(`Parent with this ${field} already exists`, 400));
        }

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json(errorResponse(messages.join(', '), 400));
        }

        next(error);
    }
};

// Update Parent Basic Details
const updateParentDetails = async (req, res, next) => {
    try {
        const { parentId } = req.params;
        const updateData = req.body;

        const parent = await Parent.findById(parentId);

        if (!parent) {
            return res.status(404).json(errorResponse('Parent not found', 404));
        }

        // Prepare update data (only include provided fields)
        const allowedFields = [
            'parentId', 'parentName', 'gender', 'email', 'phoneNumber',
            'age', 'occupation', 'annualIncome', 'relationToStudent',
            'category', 'address', 'city', 'pinCode', 'state', 'profileImage'
        ];

        const updateFields = {};
        allowedFields.forEach(field => {
            if (updateData[field] !== undefined) {
                if (typeof updateData[field] === 'string') {
                    updateFields[field] = updateData[field].trim();
                } else {
                    updateFields[field] = updateData[field];
                }
            }
        });

        // Handle email lowercase conversion
        if (updateFields.email) {
            updateFields.email = updateFields.email.toLowerCase();
        }

        const updatedParent = await Parent.findByIdAndUpdate(
            parentId,
            updateFields,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedParent,
            'Parent details updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Parent Details Error:', error);
        next(error);
    }
};

// Add Student with Full Details and Link to Parent (Linked Student Form)
const addStudentToParent = async (req, res, next) => {
    try {
        const { parentId } = req.params;
        const {
            studentName,
            studentApaarId,
            penNo,
            admissionNo,
            admissionDate,
            class: studentClass,
            section,
            rollNo,
            classTeacher,
            previousSchool,
            profileImage,
            // Optional: Basic details if provided
            gender,
            email,
            age,
            dob,
            phoneNumber
        } = req.body;

        // Validate required fields
        if (!studentName) {
            return res.status(400).json(errorResponse('Student name is required', 400));
        }

        const parent = await Parent.findById(parentId);
        if (!parent) {
            return res.status(404).json(errorResponse('Parent not found', 404));
        }

        // Generate email if not provided (using parent email as base)
        let studentEmail = email;
        if (!studentEmail) {
            // Generate a unique email based on parent email and student name
            const baseEmail = parent.email.split('@')[0];
            const domain = parent.email.split('@')[1];
            studentEmail = `${baseEmail}.${studentName.toLowerCase().replace(/\s+/g, '.')}@${domain}`;
        }

        // Check if student with email already exists
        let existingStudent = await Student.findOne({ email: studentEmail.toLowerCase() });

        // If student exists, check if already linked
        if (existingStudent) {
            // Check if already linked to this parent
            if (parent.linkedStudents.some(id => id.toString() === existingStudent._id.toString())) {
                return res.status(400).json(errorResponse('Student is already linked to this parent', 400));
            }

            // Update existing student with new academic info if provided
            const updateData = {};
            if (studentApaarId !== undefined) updateData.studentApaarId = studentApaarId ? studentApaarId.trim() : null;
            if (penNo !== undefined) updateData.penNo = penNo ? penNo.trim() : null;
            if (admissionNo !== undefined) updateData.admissionNo = admissionNo ? admissionNo.trim() : null;
            if (admissionDate !== undefined) updateData.admissionDate = admissionDate ? new Date(admissionDate) : null;
            if (studentClass !== undefined) updateData.class = studentClass ? studentClass.trim() : null;
            if (section !== undefined) updateData.section = section ? section.trim() : null;
            if (rollNo !== undefined) updateData.rollNo = rollNo ? rollNo.trim() : null;
            if (classTeacher !== undefined) updateData.classTeacher = classTeacher ? classTeacher.trim() : null;
            if (previousSchool !== undefined) updateData.previousSchool = previousSchool ? previousSchool.trim() : null;
            if (profileImage !== undefined) updateData.profileImage = profileImage || null;

            if (Object.keys(updateData).length > 0) {
                existingStudent = await Student.findByIdAndUpdate(
                    existingStudent._id,
                    updateData,
                    { new: true, runValidators: true }
                );
            }
        } else {
            // Create new student with provided details
            existingStudent = await Student.create({
                studentName: studentName.trim(),
                gender: gender || 'Other',
                email: studentEmail.toLowerCase().trim(),
                studentApaarId: studentApaarId ? studentApaarId.trim() : null,
                penNo: penNo ? penNo.trim() : null,
                admissionNo: admissionNo ? admissionNo.trim() : null,
                admissionDate: admissionDate ? new Date(admissionDate) : null,
                class: studentClass ? studentClass.trim() : null,
                section: section ? section.trim() : null,
                rollNo: rollNo ? rollNo.trim() : null,
                classTeacher: classTeacher ? classTeacher.trim() : null,
                previousSchool: previousSchool ? previousSchool.trim() : null,
                profileImage: profileImage || null,
                age: age || null,
                dob: dob ? new Date(dob) : null,
                phoneNumber: phoneNumber ? phoneNumber.trim() : null,
                createdBy: req.user._id
            });
        }

        // Link student to parent (avoid duplicates)
        if (!parent.linkedStudents.some(id => id.toString() === existingStudent._id.toString())) {
            parent.linkedStudents.push(existingStudent._id);
            await parent.save();
        }

        // Add parent to student's parents array (avoid duplicates)
        if (!existingStudent.parents.some(id => id.toString() === parentId)) {
            existingStudent.parents.push(parentId);
            await existingStudent.save();
        }

        // Populate linked students for response
        const updatedParent = await Parent.findById(parentId).populate(
            'linkedStudents',
            'studentName email studentApaarId penNo admissionNo class section rollNo classTeacher previousSchool profileImage'
        );

        res.status(201).json(successResponse(
            {
                student: existingStudent,
                parent: updatedParent
            },
            'Student added and linked to parent successfully',
            201
        ));

    } catch (error) {
        console.error('Add Student to Parent Error:', error);

        // Handle duplicate key error
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json(errorResponse(`Student with this ${field} already exists`, 400));
        }

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json(errorResponse(messages.join(', '), 400));
        }

        next(error);
    }
};

// Link Students to Parent
const linkStudents = async (req, res, next) => {
    try {
        const { parentId } = req.params;
        const { studentIds } = req.body;

        if (!studentIds || !Array.isArray(studentIds) || studentIds.length === 0) {
            return res.status(400).json(errorResponse('Student IDs array is required', 400));
        }

        const parent = await Parent.findById(parentId);
        if (!parent) {
            return res.status(404).json(errorResponse('Parent not found', 404));
        }

        // Validate all students exist
        const students = await Student.find({ _id: { $in: studentIds } });
        if (students.length !== studentIds.length) {
            return res.status(400).json(errorResponse('One or more students not found', 400));
        }

        // Add students to parent's linkedStudents (avoid duplicates)
        const uniqueStudentIds = [...new Set([...parent.linkedStudents.map(id => id.toString()), ...studentIds])];
        parent.linkedStudents = uniqueStudentIds;
        await parent.save();

        // Add parent to students' parents array (avoid duplicates)
        await Student.updateMany(
            { _id: { $in: studentIds } },
            { $addToSet: { parents: parentId } }
        );

        // Populate linked students for response
        const updatedParent = await Parent.findById(parentId).populate('linkedStudents', 'studentName email class section rollNo');

        res.status(200).json(successResponse(
            updatedParent,
            'Students linked to parent successfully',
            200
        ));

    } catch (error) {
        console.error('Link Students Error:', error);
        next(error);
    }
};

// Unlink Student from Parent
const unlinkStudent = async (req, res, next) => {
    try {
        const { parentId, studentId } = req.params;

        const parent = await Parent.findById(parentId);
        if (!parent) {
            return res.status(404).json(errorResponse('Parent not found', 404));
        }

        const student = await Student.findById(studentId);
        if (!student) {
            return res.status(404).json(errorResponse('Student not found', 404));
        }

        // Remove student from parent's linkedStudents
        parent.linkedStudents = parent.linkedStudents.filter(
            id => id.toString() !== studentId
        );
        await parent.save();

        // Remove parent from student's parents array
        student.parents = student.parents.filter(
            id => id.toString() !== parentId
        );
        await student.save();

        const updatedParent = await Parent.findById(parentId).populate('linkedStudents', 'studentName email class section rollNo');

        res.status(200).json(successResponse(
            updatedParent,
            'Student unlinked from parent successfully',
            200
        ));

    } catch (error) {
        console.error('Unlink Student Error:', error);
        next(error);
    }
};

// Update Parent Documents
const updateParentDocuments = async (req, res, next) => {
    try {
        const { parentId } = req.params;
        const {
            aadharCard,
            birthCertificate,
            incomeCertificate
        } = req.body;

        const parent = await Parent.findById(parentId);

        if (!parent) {
            return res.status(404).json(errorResponse('Parent not found', 404));
        }

        // Update documents
        const updateData = {
            documents: {
                aadharCard: aadharCard !== undefined ? (aadharCard || null) : parent.documents?.aadharCard || null,
                birthCertificate: birthCertificate !== undefined ? (birthCertificate || null) : parent.documents?.birthCertificate || null,
                incomeCertificate: incomeCertificate !== undefined ? (incomeCertificate || null) : parent.documents?.incomeCertificate || null
            }
        };

        const updatedParent = await Parent.findByIdAndUpdate(
            parentId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedParent,
            'Parent documents updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Parent Documents Error:', error);
        next(error);
    }
};

// Get Parent by ID (with linked students)
const getParentById = async (req, res, next) => {
    try {
        const { parentId } = req.params;

        const parent = await Parent.findById(parentId)
            .populate('linkedStudents', 'studentName email studentApaarId penNo admissionNo class section rollNo classTeacher previousSchool')
            .populate('createdBy', 'name email');

        if (!parent) {
            return res.status(404).json(errorResponse('Parent not found', 404));
        }

        res.status(200).json(successResponse(
            parent,
            'Parent retrieved successfully',
            200
        ));

    } catch (error) {
        console.error('Get Parent Error:', error);
        next(error);
    }
};

// Get All Parents (with pagination and filters)
const getAllParents = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            relationToStudent,
            search
        } = req.query;

        const query = {};

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Filter by relation
        if (relationToStudent) {
            query.relationToStudent = relationToStudent;
        }

        // Search by name, email, phone, or parent ID
        if (search) {
            query.$or = [
                { parentName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phoneNumber: { $regex: search, $options: 'i' } },
                { parentId: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const parents = await Parent.find(query)
            .populate('linkedStudents', 'studentName email class section')
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Parent.countDocuments(query);

        res.status(200).json(successResponse(
            {
                parents,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / parseInt(limit)),
                    totalParents: total,
                    limit: parseInt(limit)
                }
            },
            'Parents retrieved successfully',
            200
        ));

    } catch (error) {
        console.error('Get All Parents Error:', error);
        next(error);
    }
};

// Get Students Linked to Parent
const getLinkedStudents = async (req, res, next) => {
    try {
        const { parentId } = req.params;

        const parent = await Parent.findById(parentId).populate(
            'linkedStudents',
            'studentName email studentApaarId penNo admissionNo class section rollNo classTeacher previousSchool profileImage'
        );

        if (!parent) {
            return res.status(404).json(errorResponse('Parent not found', 404));
        }

        res.status(200).json(successResponse(
            {
                parentId: parent._id,
                parentName: parent.parentName,
                linkedStudents: parent.linkedStudents || []
            },
            'Linked students retrieved successfully',
            200
        ));

    } catch (error) {
        console.error('Get Linked Students Error:', error);
        next(error);
    }
};

// Delete Parent
const deleteParent = async (req, res, next) => {
    try {
        const { parentId } = req.params;

        const parent = await Parent.findById(parentId);

        if (!parent) {
            return res.status(404).json(errorResponse('Parent not found', 404));
        }

        // Remove parent reference from all linked students
        await Student.updateMany(
            { parents: parentId },
            { $pull: { parents: parentId } }
        );

        // Delete parent
        await Parent.findByIdAndDelete(parentId);

        res.status(200).json(successResponse(
            null,
            'Parent deleted successfully',
            200
        ));

    } catch (error) {
        console.error('Delete Parent Error:', error);
        next(error);
    }
};

module.exports = {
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
};

