const Thana = require('../models/thanaModel');
const District = require('../../districtCreation/models/districtModel');
const { successResponse, errorResponse, creationResponse, paginationResponse } = require('../../utils/responseFormat');

/**
 * Create a new thana
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const createThana = async (req, res, next) => {
    try {
        const { districtId, name } = req.body;
        // Validate required fields
        if (!districtId) {
            return res.status(400).json(errorResponse('District ID is required', 400));
        }
        if (!name || name.trim().length === 0) {
            return res.status(400).json(errorResponse('Thana name is required', 400));
        }

        // Verify district exists and is active
        const district = await District.findById(districtId);
        if (!district) {
            return res.status(404).json(errorResponse('District not found', 404));
        }
        if (!district.isActive) {
            return res.status(400).json(errorResponse('Cannot create thana for inactive district', 400));
        }

        // Check if thana name already exists in this district
        const existingThana = await Thana.findOne({
            districtId: districtId,
            name: name.trim()
        });
        if (existingThana) {
            return res.status(400).json(errorResponse('Thana with this name already exists in this district', 400));
        }

        // Create new thana
        const thanaData = {
            districtId: districtId,
            name: name.trim(),
            isActive: true
        };

        const newThana = new Thana(thanaData);
        await newThana.save();
        await newThana.populate('districtId', 'name');

        // Format response data
        const districtIdValue = newThana.districtId?._id || newThana.districtId || districtId;
        const districtName = newThana.districtId?.name || district.name;

        const responseData = {
            id: newThana._id,
            districtId: districtIdValue,
            districtName: districtName,
            name: newThana.name,
            isActive: newThana.isActive,
            createdAt: newThana.createdAt.getTime(),
            updatedAt: newThana.updatedAt.getTime()
        };

        res.status(201).json(creationResponse(responseData, 'Thana created successfully'));

    } catch (error) {
        console.error('Create Thana Error:', error);

        // Handle MongoDB duplicate key errors
        if (error.code === 11000) {
            return res.status(400).json(errorResponse('Thana with this name already exists in this district', 400));
        }

        if (error.name === 'CastError') {
            return res.status(400).json(errorResponse('Invalid district ID', 400));
        }

        next(error);
    }
};

/**
 * Get all thanas with pagination and filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getAllThanas = async (req, res, next) => {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const districtId = req.query.districtId;
        const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;
        const search = req.query.search ? req.query.search.trim() : '';

        // Build query
        const query = {};
        if (districtId) {
            query.districtId = districtId;
        }
        if (isActive !== undefined) {
            query.isActive = isActive;
        }
        if (search) {
            query.name = { $regex: search, $options: 'i' };
        }

        // Get total count
        const total = await Thana.countDocuments(query);

        // Get thanas with district population
        const thanas = await Thana.find(query)
            .populate('districtId', 'name')
            .sort({ name: 1 })
            .skip(skip)
            .limit(limit)
            .lean();

        // Format response data
        const formattedThanas = thanas.map(thana => {
            // Handle populated districtId (can be object or ObjectId)
            const districtIdValue = thana.districtId?._id || thana.districtId;
            const districtName = thana.districtId?.name || null;

            return {
                id: thana._id,
                districtId: districtIdValue,
                districtName: districtName,
                name: thana.name,
                isActive: thana.isActive,
                createdAt: thana.createdAt.getTime(),
                updatedAt: thana.updatedAt.getTime()
            };
        });

        // Pagination info
        const pagination = {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: limit,
            hasNextPage: page < Math.ceil(total / limit),
            hasPreviousPage: page > 1
        };

        res.status(200).json(paginationResponse(formattedThanas, pagination, 'Thanas retrieved successfully'));

    } catch (error) {
        console.error('Get All Thanas Error:', error);
        if (error.name === 'CastError' && error.path === 'districtId') {
            return res.status(400).json(errorResponse('Invalid district ID', 400));
        }
        next(error);
    }
};

/**
 * Get thana by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getThanaById = async (req, res, next) => {
    try {
        const { thanaId } = req.params;

        const thana = await Thana.findById(thanaId).populate('districtId', 'name');

        if (!thana) {
            return res.status(404).json(errorResponse('Thana not found', 404));
        }

        // Format response data
        const districtIdValue = thana.districtId?._id || thana.districtId;
        const districtName = thana.districtId?.name || null;

        const responseData = {
            id: thana._id,
            districtId: districtIdValue,
            districtName: districtName,
            name: thana.name,
            isActive: thana.isActive,
            createdAt: thana.createdAt.getTime(),
            updatedAt: thana.updatedAt.getTime()
        };

        res.status(200).json(successResponse(responseData, 'Thana retrieved successfully', 200));

    } catch (error) {
        console.error('Get Thana By ID Error:', error);
        if (error.name === 'CastError') {
            return res.status(400).json(errorResponse('Invalid thana ID', 400));
        }
        next(error);
    }
};

/**
 * Get thanas by district ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const getThanasByDistrict = async (req, res, next) => {
    try {
        const { districtId } = req.params;
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const isActive = req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined;

        // Verify district exists
        const district = await District.findById(districtId);
        if (!district) {
            return res.status(404).json(errorResponse('District not found', 404));
        }

        // Build query
        const query = { districtId: districtId };
        if (isActive !== undefined) {
            query.isActive = isActive;
        }

        // Get total count
        const total = await Thana.countDocuments(query);

        // Get thanas
        const thanas = await Thana.find(query)
            .populate('districtId', 'name')
            .sort({ name: 1 })
            .skip(skip)
            .limit(limit)
            .lean();

        // Format response data
        const formattedThanas = thanas.map(thana => {
            // Handle populated districtId (can be object or ObjectId)
            const districtIdValue = thana.districtId?._id || thana.districtId;
            const districtName = thana.districtId?.name || null;

            return {
                id: thana._id,
                districtId: districtIdValue,
                districtName: districtName,
                name: thana.name,
                isActive: thana.isActive,
                createdAt: thana.createdAt.getTime(),
                updatedAt: thana.updatedAt.getTime()
            };
        });

        // Pagination info
        const pagination = {
            currentPage: page,
            totalPages: Math.ceil(total / limit),
            totalItems: total,
            itemsPerPage: limit,
            hasNextPage: page < Math.ceil(total / limit),
            hasPreviousPage: page > 1
        };

        res.status(200).json(paginationResponse(formattedThanas, pagination, 'Thanas retrieved successfully'));

    } catch (error) {
        console.error('Get Thanas By District Error:', error);
        if (error.name === 'CastError') {
            return res.status(400).json(errorResponse('Invalid district ID', 400));
        }
        next(error);
    }
};

/**
 * Update thana
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const updateThana = async (req, res, next) => {
    try {
        const { thanaId } = req.params;
        const { districtId, name, isActive } = req.body;

        const thana = await Thana.findById(thanaId);

        if (!thana) {
            return res.status(404).json(errorResponse('Thana not found', 404));
        }

        // If districtId is being updated, verify new district exists
        if (districtId && districtId.toString() !== thana.districtId.toString()) {
            const district = await District.findById(districtId);
            if (!district) {
                return res.status(404).json(errorResponse('District not found', 404));
            }
            if (!district.isActive) {
                return res.status(400).json(errorResponse('Cannot move thana to inactive district', 400));
            }
            thana.districtId = districtId;
        }

        // Check if name is being updated and if it already exists in the district
        if (name && name.trim() !== thana.name) {
            const targetDistrictId = districtId ? districtId : thana.districtId;
            const existingThana = await Thana.findOne({
                districtId: targetDistrictId,
                name: name.trim(),
                _id: { $ne: thanaId }
            });
            if (existingThana) {
                return res.status(400).json(errorResponse('Thana with this name already exists in this district', 400));
            }
            thana.name = name.trim();
        }

        // Update other fields
        if (isActive !== undefined) {
            thana.isActive = isActive;
        }

        thana.updatedAt = new Date();
        await thana.save();
        await thana.populate('districtId', 'name');

        // Format response data
        const districtIdValue = thana.districtId?._id || thana.districtId;
        const districtName = thana.districtId?.name || null;

        const responseData = {
            id: thana._id,
            districtId: districtIdValue,
            districtName: districtName,
            name: thana.name,
            isActive: thana.isActive,
            createdAt: thana.createdAt.getTime(),
            updatedAt: thana.updatedAt.getTime()
        };

        res.status(200).json(successResponse(responseData, 'Thana updated successfully', 200));

    } catch (error) {
        console.error('Update Thana Error:', error);
        if (error.name === 'CastError') {
            return res.status(400).json(errorResponse('Invalid thana ID or district ID', 400));
        }
        if (error.code === 11000) {
            return res.status(400).json(errorResponse('Thana with this name already exists in this district', 400));
        }
        next(error);
    }
};

/**
 * Delete thana (soft delete by setting isActive to false)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 */
const deleteThana = async (req, res, next) => {
    try {
        const { thanaId } = req.params;

        const thana = await Thana.findById(thanaId);

        if (!thana) {
            return res.status(404).json(errorResponse('Thana not found', 404));
        }

        // Soft delete by setting isActive to false
        thana.isActive = false;
        thana.updatedAt = new Date();
        await thana.save();

        res.status(200).json(successResponse(null, 'Thana deleted successfully', 200));

    } catch (error) {
        console.error('Delete Thana Error:', error);
        if (error.name === 'CastError') {
            return res.status(400).json(errorResponse('Invalid thana ID', 400));
        }
        next(error);
    }
};

module.exports = {
    createThana,
    getAllThanas,
    getThanaById,
    getThanasByDistrict,
    updateThana,
    deleteThana
};

