const Student = require('../models/studentModel');
const { successResponse, errorResponse } = require('../../utils/responseFormat');

// Create Student (Basic Information - First Tab)
const createStudent = async (req, res, next) => {
    try {
        const {
            studentName,
            gender,
            email,
            category,
            city,
            pinCode,
            age,
            dob,
            phoneNumber,
            address,
            state,
            profileImage
        } = req.body;

        // Validate required fields
        if (!studentName || !gender || !email) {
            return res.status(400).json(errorResponse('Student name, gender, and email are required', 400));
        }

        // Validate email format
        const emailRegex = /^\S+@\S+\.\S+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json(errorResponse('Please provide a valid email address', 400));
        }

        // Check if student with email already exists
        const existingStudent = await Student.findOne({ email: email.toLowerCase() });
        if (existingStudent) {
            return res.status(400).json(errorResponse('Student with this email already exists', 400));
        }

        // Create student with basic information
        const student = await Student.create({
            studentName: studentName.trim(),
            gender,
            email: email.toLowerCase().trim(),
            category: category ? category.trim() : null,
            city: city ? city.trim() : null,
            pinCode: pinCode ? pinCode.trim() : null,
            age: age || null,
            dob: dob ? new Date(dob) : null,
            phoneNumber: phoneNumber ? phoneNumber.trim() : null,
            address: address ? address.trim() : null,
            state: state ? state.trim() : null,
            profileImage: profileImage || null,
            createdBy: req.user._id
        });

        res.status(201).json(successResponse(
            { studentId: student._id, student },
            'Student created successfully',
            201
        ));

    } catch (error) {
        console.error('Create Student Error:', error);

        // Handle duplicate key error
        if (error.code === 11000) {
            return res.status(400).json(errorResponse('Student with this email already exists', 400));
        }

        // Handle validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map(err => err.message);
            return res.status(400).json(errorResponse(messages.join(', '), 400));
        }

        next(error);
    }
};

// Update Student Medical & Physical Details (Second Tab)
const updateMedicalDetails = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const {
            height,
            weight,
            bloodGroup,
            lastMedicalCheckupDate,
            medicalReport,
            allergies,
            doctorRemarks
        } = req.body;

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json(errorResponse('Student not found', 404));
        }

        // Update medical details
        const updateData = {};
        if (height !== undefined) updateData.height = height ? height.trim() : null;
        if (weight !== undefined) updateData.weight = weight ? weight.trim() : null;
        if (bloodGroup !== undefined) updateData.bloodGroup = bloodGroup ? bloodGroup.trim() : null;
        if (lastMedicalCheckupDate !== undefined) updateData.lastMedicalCheckupDate = lastMedicalCheckupDate ? new Date(lastMedicalCheckupDate) : null;
        if (medicalReport !== undefined) updateData.medicalReport = medicalReport || null;
        if (allergies !== undefined) updateData.allergies = allergies ? allergies.trim() : null;
        if (doctorRemarks !== undefined) updateData.doctorRemarks = doctorRemarks ? doctorRemarks.trim() : null;

        const updatedStudent = await Student.findByIdAndUpdate(
            studentId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedStudent,
            'Medical details updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Medical Details Error:', error);
        next(error);
    }
};

// Update Student Parents & Guardian Details (Third Tab)
const updateParentsGuardianDetails = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const {
            fatherDetails,
            motherDetails,
            guardianDetails
        } = req.body;

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json(errorResponse('Student not found', 404));
        }

        // Update parents and guardian details
        const updateData = {};

        if (fatherDetails) {
            updateData.fatherDetails = {
                loginId: fatherDetails.loginId ? fatherDetails.loginId.trim() : student.fatherDetails?.loginId || null,
                name: fatherDetails.name ? fatherDetails.name.trim() : student.fatherDetails?.name || null,
                occupation: fatherDetails.occupation ? fatherDetails.occupation.trim() : student.fatherDetails?.occupation || null,
                contactNo: fatherDetails.contactNo ? fatherDetails.contactNo.trim() : student.fatherDetails?.contactNo || null,
                email: fatherDetails.email ? fatherDetails.email.toLowerCase().trim() : student.fatherDetails?.email || null,
                parentIncome: fatherDetails.parentIncome ? fatherDetails.parentIncome.trim() : student.fatherDetails?.parentIncome || null
            };
        }

        if (motherDetails) {
            updateData.motherDetails = {
                loginId: motherDetails.loginId ? motherDetails.loginId.trim() : student.motherDetails?.loginId || null,
                name: motherDetails.name ? motherDetails.name.trim() : student.motherDetails?.name || null,
                occupation: motherDetails.occupation ? motherDetails.occupation.trim() : student.motherDetails?.occupation || null,
                contactNo: motherDetails.contactNo ? motherDetails.contactNo.trim() : student.motherDetails?.contactNo || null,
                email: motherDetails.email ? motherDetails.email.toLowerCase().trim() : student.motherDetails?.email || null
            };
        }

        if (guardianDetails) {
            updateData.guardianDetails = {
                name: guardianDetails.name ? guardianDetails.name.trim() : student.guardianDetails?.name || null,
                relation: guardianDetails.relation ? guardianDetails.relation.trim() : student.guardianDetails?.relation || null
            };
        }

        const updatedStudent = await Student.findByIdAndUpdate(
            studentId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedStudent,
            'Parents & Guardian details updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Parents & Guardian Details Error:', error);
        next(error);
    }
};

// Update Student Academic Information (Fourth Tab)
const updateAcademicInfo = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const {
            studentApaarId,
            penNo,
            admissionNo,
            admissionDate,
            class: studentClass,
            section,
            rollNo,
            classTeacher,
            previousSchool
        } = req.body;

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json(errorResponse('Student not found', 404));
        }

        // Update academic information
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

        const updatedStudent = await Student.findByIdAndUpdate(
            studentId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedStudent,
            'Academic information updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Academic Info Error:', error);
        next(error);
    }
};

// Update Student Transport Details (Fifth Tab)
const updateTransportDetails = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const {
            busNo,
            routeName,
            departureTime,
            arrivalTime,
            driverName,
            hostelFacilities
        } = req.body;

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json(errorResponse('Student not found', 404));
        }

        // Update transport details
        const updateData = {
            transportDetails: {
                busNo: busNo !== undefined ? (busNo ? busNo.trim() : null) : student.transportDetails?.busNo || null,
                routeName: routeName !== undefined ? (routeName ? routeName.trim() : null) : student.transportDetails?.routeName || null,
                departureTime: departureTime !== undefined ? (departureTime ? departureTime.trim() : null) : student.transportDetails?.departureTime || null,
                arrivalTime: arrivalTime !== undefined ? (arrivalTime ? arrivalTime.trim() : null) : student.transportDetails?.arrivalTime || null,
                driverName: driverName !== undefined ? (driverName ? driverName.trim() : null) : student.transportDetails?.driverName || null,
                hostelFacilities: hostelFacilities !== undefined ? hostelFacilities : (student.transportDetails?.hostelFacilities || false)
            }
        };

        const updatedStudent = await Student.findByIdAndUpdate(
            studentId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedStudent,
            'Transport details updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Transport Details Error:', error);
        next(error);
    }
};

// Update Student Documents (Sixth Tab)
const updateDocuments = async (req, res, next) => {
    try {
        const { studentId } = req.params;
        const {
            aadharCard,
            birthCertificate,
            previousSchoolTC,
            previousReportCard,
            admissionForm,
            feesReceipt,
            transportIdBusPass,
            hostelBoardingForm
        } = req.body;

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json(errorResponse('Student not found', 404));
        }

        // Update documents
        const updateData = {
            documents: {
                aadharCard: aadharCard !== undefined ? (aadharCard || null) : student.documents?.aadharCard || null,
                birthCertificate: birthCertificate !== undefined ? (birthCertificate || null) : student.documents?.birthCertificate || null,
                previousSchoolTC: previousSchoolTC !== undefined ? (previousSchoolTC || null) : student.documents?.previousSchoolTC || null,
                previousReportCard: previousReportCard !== undefined ? (previousReportCard || null) : student.documents?.previousReportCard || null,
                admissionForm: admissionForm !== undefined ? (admissionForm || null) : student.documents?.admissionForm || null,
                feesReceipt: feesReceipt !== undefined ? (feesReceipt || null) : student.documents?.feesReceipt || null,
                transportIdBusPass: transportIdBusPass !== undefined ? (transportIdBusPass || null) : student.documents?.transportIdBusPass || null,
                hostelBoardingForm: hostelBoardingForm !== undefined ? (hostelBoardingForm || null) : student.documents?.hostelBoardingForm || null
            }
        };

        const updatedStudent = await Student.findByIdAndUpdate(
            studentId,
            updateData,
            { new: true, runValidators: true }
        );

        res.status(200).json(successResponse(
            updatedStudent,
            'Documents updated successfully',
            200
        ));

    } catch (error) {
        console.error('Update Documents Error:', error);
        next(error);
    }
};

// Get Student by ID
const getStudentById = async (req, res, next) => {
    try {
        const { studentId } = req.params;

        const student = await Student.findById(studentId).populate('createdBy', 'name email');

        if (!student) {
            return res.status(404).json(errorResponse('Student not found', 404));
        }

        res.status(200).json(successResponse(
            student,
            'Student retrieved successfully',
            200
        ));

    } catch (error) {
        console.error('Get Student Error:', error);
        next(error);
    }
};

// Get All Students (with pagination and filters)
const getAllStudents = async (req, res, next) => {
    try {
        const {
            page = 1,
            limit = 10,
            status,
            class: studentClass,
            search
        } = req.query;

        const query = {};

        // Filter by status
        if (status) {
            query.status = status;
        }

        // Filter by class
        if (studentClass) {
            query.class = studentClass;
        }

        // Search by name, email, or admission number
        if (search) {
            query.$or = [
                { studentName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { admissionNo: { $regex: search, $options: 'i' } },
                { studentApaarId: { $regex: search, $options: 'i' } }
            ];
        }

        const skip = (parseInt(page) - 1) * parseInt(limit);

        const students = await Student.find(query)
            .populate('createdBy', 'name email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Student.countDocuments(query);

        res.status(200).json(successResponse(
            {
                students,
                pagination: {
                    currentPage: parseInt(page),
                    totalPages: Math.ceil(total / parseInt(limit)),
                    totalStudents: total,
                    limit: parseInt(limit)
                }
            },
            'Students retrieved successfully',
            200
        ));

    } catch (error) {
        console.error('Get All Students Error:', error);
        next(error);
    }
};

// Delete Student
const deleteStudent = async (req, res, next) => {
    try {
        const { studentId } = req.params;

        const student = await Student.findById(studentId);

        if (!student) {
            return res.status(404).json(errorResponse('Student not found', 404));
        }

        await Student.findByIdAndDelete(studentId);

        res.status(200).json(successResponse(
            null,
            'Student deleted successfully',
            200
        ));

    } catch (error) {
        console.error('Delete Student Error:', error);
        next(error);
    }
};

module.exports = {
    createStudent,
    updateMedicalDetails,
    updateParentsGuardianDetails,
    updateAcademicInfo,
    updateTransportDetails,
    updateDocuments,
    getStudentById,
    getAllStudents,
    deleteStudent
};

