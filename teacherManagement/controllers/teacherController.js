const Teacher = require('../models/teacherModel');
const { successResponse, errorResponse } = require('../../utils/responseFormat');

// Create Teacher (Basic Details & Medical - First Tab)
const createTeacher = async (req, res, next) => {
    try {
        const {
            teacherName,
            gender,
            email,
            phoneNumber,
            age,
            category,
            address,
            city,
            pinCode,
            state,
            profileImage,
            // Medical & Physical Details
            height,
            weight,
            bloodGroup,
            allergies,
            medicalReport
        } = req.body;

        // Validate required fields
        if (!teacherName || !gender || !email || !phoneNumber) {
            return res.status(400).json(errorResponse('Teacher name, gender, email, and phone number are required', 400));
        }

        // Validate email format
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json(errorResponse('Please provide a valid email address', 400));
        }

        // Check if teacher with email already exists
        const existingTeacher = await Teacher.findOne({ email: email.toLowerCase() });
        if (existingTeacher) {
            return res.status(400).json(errorResponse('Teacher with this email already exists', 400));
        }

        // Create teacher with basic and medical information
        const teacher = await Teacher.create({
            teacherName: teacherName.trim(),
            gender,
            email: email.toLowerCase().trim(),
            phoneNumber: phoneNumber.trim(),
            age: age || null,
            category: category ? category.trim() : null,
            address: address ? address.trim() : null,
            city: city ? city.trim() : null,
            pinCode: pinCode ? pinCode.trim() : null,
            state: state ? state.trim() : null,
            profileImage: profileImage || null,
            height: height ? height.trim() : null,
            weight: weight ? weight.trim() : null,
            bloodGroup: bloodGroup ? bloodGroup.trim() : null,
            allergies: allergies ? allergies.trim() : null,
            medicalReport: medicalReport || null,
            createdBy: req.user._id
        });

        res.status(201).json(successResponse(
            { teacherId: teacher._id, teacher },
            'Teacher created successfully',
            201
        ));

    } catch (error) {
        console.error('Create Teacher Error:', error);

        // Handle duplicate key error
        if (error.code === 11000) {
            const field = Object.keys(error.keyPattern)[0];
            return res.status(400).json(errorResponse(`Teacher with this ${field} already exists`, 400));
        }

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json(errorResponse(messages.join(', '), 400));
        }

        next(error);
    }
};

// Update Teacher Medical & Physical Details
const updateMedicalDetails = async (req, res, next) => {
    try {
        const { teacherId } = req.params;
        const {
            height,
            weight,
            bloodGroup,
            allergies,
            medicalReport
        } = req.body;

        const teacher = await Teacher.findById(teacherId);

        if (!teacher) {
            return res.status(404).json(errorResponse('Teacher not found', 404));
        }

        // Update medical details
        const updateData = {};
        if (height !== undefined) updateData.height = height ? height.trim() : null;
        if (weight !== undefined) updateData.weight = weight ? weight.trim() : null;
        if (bloodGroup !== undefined) updateData.bloodGroup = bloodGroup ? bloodGroup.trim() : null;
        if (allergies !== undefined) updateData.allergies = allergies ? allergies.trim() : null;
        if (medicalReport !== undefined) updateData.medicalReport = medicalReport || null;

        const updatedTeacher = await Teacher.findByIdAndUpdate(
            teacherId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedTeacher,
            'Medical details updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Medical Details Error:', error);
        next(error);
    }
};

// Update Teacher Professional Details (Second Tab)
const updateProfessionalDetails = async (req, res, next) => {
    try {
        const { teacherId } = req.params;
        const {
            teacherId: newTeacherId,
            designation,
            department,
            subjectsAssigned,
            assignedClasses,
            classIncharge,
            employeeType,
            joiningDate
        } = req.body;

        const teacher = await Teacher.findById(teacherId);

        if (!teacher) {
            return res.status(404).json(errorResponse('Teacher not found', 404));
        }

        // Update professional details
        const updateData = {};
        if (newTeacherId !== undefined) updateData.teacherId = newTeacherId ? newTeacherId.trim() : null;
        if (designation !== undefined) updateData.designation = designation ? designation.trim() : null;
        if (department !== undefined) updateData.department = department ? department.trim() : null;
        if (subjectsAssigned !== undefined) updateData.subjectsAssigned = Array.isArray(subjectsAssigned) ? subjectsAssigned : [];
        if (assignedClasses !== undefined) updateData.assignedClasses = Array.isArray(assignedClasses) ? assignedClasses : [];
        if (classIncharge !== undefined) updateData.classIncharge = classIncharge ? classIncharge.trim() : null;
        if (employeeType !== undefined) updateData.employeeType = employeeType || null;
        if (joiningDate !== undefined) updateData.joiningDate = joiningDate ? new Date(joiningDate) : null;

        const updatedTeacher = await Teacher.findByIdAndUpdate(
            teacherId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedTeacher,
            'Professional details updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Professional Details Error:', error);
        next(error);
    }
};

// Update Teacher Salary & Bank Details (Third Tab)
const updateSalaryBankDetails = async (req, res, next) => {
    try {
        const { teacherId } = req.params;
        const {
            basicSalary,
            accountHolderName,
            accountNo,
            bankName,
            ifscCode,
            panNo
        } = req.body;

        const teacher = await Teacher.findById(teacherId);

        if (!teacher) {
            return res.status(404).json(errorResponse('Teacher not found', 404));
        }

        // Update salary and bank details
        const updateData = {
            salaryDetails: {
                basicSalary: basicSalary !== undefined ? (basicSalary ? basicSalary.trim() : null) : teacher.salaryDetails?.basicSalary || null,
                accountHolderName: accountHolderName !== undefined ? (accountHolderName ? accountHolderName.trim() : null) : teacher.salaryDetails?.accountHolderName || null,
                accountNo: accountNo !== undefined ? (accountNo ? accountNo.trim() : null) : teacher.salaryDetails?.accountNo || null,
                bankName: bankName !== undefined ? (bankName ? bankName.trim() : null) : teacher.salaryDetails?.bankName || null,
                ifscCode: ifscCode !== undefined ? (ifscCode ? ifscCode.trim() : null) : teacher.salaryDetails?.ifscCode || null,
                panNo: panNo !== undefined ? (panNo ? panNo.trim() : null) : teacher.salaryDetails?.panNo || null
            }
        };

        const updatedTeacher = await Teacher.findByIdAndUpdate(
            teacherId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedTeacher,
            'Salary & Bank details updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Salary & Bank Details Error:', error);
        next(error);
    }
};

// Update Teacher Background Information (Fourth Tab)
const updateBackgroundInfo = async (req, res, next) => {
    try {
        const { teacherId } = req.params;
        const {
            aboutBio,
            education,
            experience
        } = req.body;

        const teacher = await Teacher.findById(teacherId);

        if (!teacher) {
            return res.status(404).json(errorResponse('Teacher not found', 404));
        }

        // Update background information
        const updateData = {
            backgroundInfo: {
                aboutBio: aboutBio !== undefined ? (aboutBio ? aboutBio.trim() : null) : teacher.backgroundInfo?.aboutBio || null,
                education: education !== undefined ? (education ? education.trim() : null) : teacher.backgroundInfo?.education || null,
                experience: experience !== undefined ? (experience ? experience.trim() : null) : teacher.backgroundInfo?.experience || null
            }
        };

        const updatedTeacher = await Teacher.findByIdAndUpdate(
            teacherId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedTeacher,
            'Background information updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Background Info Error:', error);
        next(error);
    }
};

// Update Teacher Documents (Fifth Tab)
const updateDocuments = async (req, res, next) => {
    try {
        const { teacherId } = req.params;
        const {
            aadharCard,
            birthCertificate,
            tenthDMC,
            twelfthDMC,
            graduationResult,
            msc,
            bed,
            previousSchoolExperienceLetter,
            characterCertificate
        } = req.body;

        const teacher = await Teacher.findById(teacherId);

        if (!teacher) {
            return res.status(404).json(errorResponse('Teacher not found', 404));
        }

        // Update documents
        const updateData = {
            documents: {
                aadharCard: aadharCard !== undefined ? (aadharCard || null) : teacher.documents?.aadharCard || null,
                birthCertificate: birthCertificate !== undefined ? (birthCertificate || null) : teacher.documents?.birthCertificate || null,
                tenthDMC: tenthDMC !== undefined ? (tenthDMC || null) : teacher.documents?.tenthDMC || null,
                twelfthDMC: twelfthDMC !== undefined ? (twelfthDMC || null) : teacher.documents?.twelfthDMC || null,
                graduationResult: graduationResult !== undefined ? (graduationResult || null) : teacher.documents?.graduationResult || null,
                msc: msc !== undefined ? (msc || null) : teacher.documents?.msc || null,
                bed: bed !== undefined ? (bed || null) : teacher.documents?.bed || null,
                previousSchoolExperienceLetter: previousSchoolExperienceLetter !== undefined ? (previousSchoolExperienceLetter || null) : teacher.documents?.previousSchoolExperienceLetter || null,
                characterCertificate: characterCertificate !== undefined ? (characterCertificate || null) : teacher.documents?.characterCertificate || null
            }
        };

        const updatedTeacher = await Teacher.findByIdAndUpdate(
            teacherId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedTeacher,
            'Documents updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Documents Error:', error);
        next(error);
    }
};

// Get Teacher by ID
const getTeacherById = async (req, res, next) => {
    try {
        const { teacherId } = req.params;

        const teacher = await Teacher.findById(teacherId).populate('createdBy', 'name email');

        if (!teacher) {
            return res.status(404).json(errorResponse('Teacher not found', 404));
        }

        res.status(200).json(successResponse(
            teacher,
            'Teacher retrieved successfully',
            200
        ));

    } catch (error) {
        console.error('Get Teacher Error:', error);
        next(error);
    }
};

// Get All Teachers (with pagination and filters)
const getAllTeachers = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            department,
            employeeType,
            search
        } = req.query;

        const query = {};

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Filter by department
        if (department) {
            query.department = department;
        }

        // Filter by employee type
        if (employeeType) {
            query.employeeType = employeeType;
        }

        // Search by name, email, phone, or teacher ID
        if (search) {
            query.$or = [
                { teacherName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { phoneNumber: { $regex: search, $options: 'i' } },
                { teacherId: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const teachers = await Teacher.find(query)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Teacher.countDocuments(query);

        res.status(200).json(successResponse(
            {
                teachers,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / parseInt(limit)),
                    totalTeachers: total,
                    limit: parseInt(limit)
                }
            },
            'Teachers retrieved successfully',
            200
        ));

    } catch (error) {
        console.error('Get All Teachers Error:', error);
        next(error);
    }
};

// Delete Teacher
const deleteTeacher = async (req, res, next) => {
    try {
        const { teacherId } = req.params;

        const teacher = await Teacher.findById(teacherId);

        if (!teacher) {
            return res.status(404).json(errorResponse('Teacher not found', 404));
        }

        await Teacher.findByIdAndDelete(teacherId);

        res.status(200).json(successResponse(
            null,
            'Teacher deleted successfully',
            200
        ));

    } catch (error) {
        console.error('Delete Teacher Error:', error);
        next(error);
    }
};

module.exports = {
    createTeacher,
    updateMedicalDetails,
    updateProfessionalDetails,
    updateSalaryBankDetails,
    updateBackgroundInfo,
    updateDocuments,
    getTeacherById,
    getAllTeachers,
    deleteTeacher
};

