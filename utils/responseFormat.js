// Response Format Utility for Club APIs

/**
 * Convert date to timestamp in milliseconds
 * @param {Date|String} date - Date to convert
 * @returns {Number} Timestamp in milliseconds
 */
const toTimestamp = (date) => {
    if (!date) return null;
    return new Date(date).getTime();
};

/**
 * Success Response Format
 * @param {Object} data - Response data
 * @param {String} message - Success message
 * @param {Number} status - HTTP status code
 * @returns {Object} Formatted response
 */
const successResponse = (data = null, message = 'Success', status = 200) => {
    return {
        result: {
            success: true,
            status: status,
            message: message,
            data: data,
            timestamp: Date.now()
        }
    };
};

/**
 * Error Response Format
 * @param {String} message - Error message
 * @param {Number} status - HTTP status code
 * @param {Object} errors - Additional error details
 * @returns {Object} Formatted response
 */
const errorResponse = (message = 'Error occurred', status = 400, errors = null) => {
    return {
        result: {
            success: false,
            status: status,
            message: message,
            errors: errors,
            timestamp: Date.now()
        }
    };
};

/**
 * Validation Error Response Format
 * @param {Array} validationErrors - Array of validation errors
 * @returns {Object} Formatted response
 */
const validationErrorResponse = (validationErrors) => {
    return {
        result: {
            success: false,
            status: 400,
            message: 'Validation failed',
            errors: validationErrors,
            timestamp: Date.now()
        }
    };
};

/**
 * Pagination Response Format
 * @param {Array} data - Response data
 * @param {Object} pagination - Pagination info
 * @param {String} message - Success message
 * @returns {Object} Formatted response
 */
const paginationResponse = (data, pagination, message = 'Data retrieved successfully') => {
    return {
        result: {
            success: true,
            status: 200,
            message: message,
            data: data,
            pagination: pagination,
            timestamp: Date.now()
        }
    };
};

/**
 * Universal Creation Response Format
 * @param {Object} data - Created data
 * @param {String} message - Success message
 * @param {Number} status - HTTP status code
 * @returns {Object} Formatted response
 */
const creationResponse = (data, message = 'Created successfully', status = 201) => {
    return {
        result: {
            success: true,
            status: status,
            message: message,
            data: data,
            timestamp: Date.now()
        }
    };
};

/**
 * Club List Response Format
 * @param {Array} clubs - Array of clubs
 * @param {Object} pagination - Pagination info
 * @returns {Object} Formatted response
 */
const clubListResponse = (clubs, pagination = null) => {
    const formattedClubs = clubs.map(club => ({
        clubId: club._id,
        id: club._id, // Keep for backward compatibility
        clubName: club.clubName,
        clubCode: club.clubCode,
        clubLogo: club.clubLogo,
        clubContactPerson: club.clubContactPerson,
        clubContactNumber: club.clubContactNumber,
        clubContactCountryCode: club.clubContactCountryCode,
        emailId: club.emailId,
        district: club.district,
        membersCount: club.membersCount || club.clubMembersCount || 0,
        status: club.status,
        sponsoredClub: club.sponsoredClub,
        gsr: club.gsr,
        organisedDate: toTimestamp(club.organisedDate),
        charteredDate: toTimestamp(club.charteredDate),
        createdAt: toTimestamp(club.createdAt)
    }));

    return {
        result: {
            success: true,
            status: 200,
            message: 'Clubs retrieved successfully',
            data: formattedClubs,
            pagination: pagination,
            timestamp: Date.now()
        }
    };
};

/**
 * Club Details Response Format
 * @param {Object} club - Club data
 * @returns {Object} Formatted response
 */
const clubDetailsResponse = (club) => {
    return {
        result: {
            success: true,
            status: 200,
            message: 'Club details retrieved successfully',
            data: {
                id: club._id,
                clubName: club.clubName,
                clubCode: club.clubCode,
                clubLogo: club.clubLogo,
                clubContactPerson: club.clubContactPerson,
                clubContactNumber: club.clubContactNumber,
                clubContactCountryCode: club.clubContactCountryCode,
                emailId: club.emailId,
                district: club.district,
                sponsoredClub: club.sponsoredClub,
                gsr: club.gsr,
                organisedDate: toTimestamp(club.organisedDate),
                charteredDate: toTimestamp(club.charteredDate),
                meetingDate: toTimestamp(club.meetingDate),
                meetingTime: club.meetingTime,
                meetingVenue: club.meetingVenue,
                contacts: club.contacts,
                location: club.location,
                package: club.package,
                documents: club.documents || [],
                paymentDetails: club.paymentDetails,
                members: club.members.map(member => ({
                    memberId: member.memberId,
                    name: member.name,
                    designation: member.designation,
                    phoneNumber: member.phoneNumber,
                    email: member.email,
                    dob: toTimestamp(member.dob),
                    bloodGroup: member.bloodGroup,
                    academicDetails: member.academicDetails,
                    address: member.address,
                    bio: member.bio,
                    profileImage: member.profileImage,
                    joinedDate: toTimestamp(member.joinedDate),
                    isActive: member.isActive
                })),
                membersCount: club.clubMembersCount || club.membersCount || 0,
                maxMemberCount: club.maxMemberCount,
                status: club.status,
                createdAt: toTimestamp(club.createdAt),
                updatedAt: toTimestamp(club.updatedAt)
            },
            timestamp: Date.now()
        }
    };
};

/**
 * Member Response Format
 * @param {Object} member - Member data
 * @returns {Object} Formatted response
 */
const memberResponse = (member) => {
    return {
        result: {
            success: true,
            status: 200,
            message: 'Member data retrieved successfully',
            data: {
                memberId: member._id || member.memberId,
                name: member.name,
                clubDesignation: member.clubDesignation,
                phoneNumber: member.phoneNumber,
                countryCode: member.countryCode,
                email: member.email,
                dob: toTimestamp(member.dob),
                anniversary: toTimestamp(member.anniversary),
                childrenDOB: member.childrenDOB ? member.childrenDOB.map(dob => toTimestamp(dob)) : [],
                bloodGroup: member.bloodGroup,
                classification: member.classification,
                academicDetails: member.academicDetails,
                address: member.address,
                bio: member.bio,
                photo: member.photo,
                socialMedia: member.socialMedia || {},
                clubId: member.clubId,
                isActive: member.isActive,
                isGuest: member.isGuest,
                isVerified: member.isVerified,
                isBlocked: member.isBlocked || false,
                blockedAt: member.blockedAt ? toTimestamp(member.blockedAt) : null,
                blockedBy: member.blockedBy || null,
                blockReason: member.blockReason || null,
                followersCount: member.followersCount || 0,
                followingCount: member.followingCount || 0,
                createdAt: toTimestamp(member.createdAt),
                // New personal information fields
                fatherName: member.fatherName,
                motherName: member.motherName,
                gender: member.gender,
                nationality: member.nationality,
                placeOfBirth: member.placeOfBirth,
                nationalIdNo: member.nationalIdNo,
                maritalStatus: member.maritalStatus,
                // Family details
                familyDetails: member.familyDetails || {},
                // Professional details
                professionalDetails: member.professionalDetails || [],
                // Other memberships
                otherMemberships: member.otherMemberships || [],
                // Proposed by
                proposedBy: member.proposedBy,
                // Admin role
                isAdmin: member.isAdmin,
                // Documents
                documents: member.documents || []
            },
            timestamp: Date.now()
        }
    };
};

/**
 * Member List Response Format
 * @param {Array} members - Array of members
 * @param {Object} pagination - Pagination info
 * @returns {Object} Formatted response
 */
const memberListResponse = (members, pagination = null) => {
    const formattedMembers = members.map(member => {
        const memberObj = {
            memberId: member._id,
            name: member.name,
            clubDesignation: member.clubDesignation,
            phoneNumber: member.phoneNumber,
            countryCode: member.countryCode,
            email: member.email,
            dob: toTimestamp(member.dob),
            fatherName: member.fatherName || null,
            motherName: member.motherName || null,
            gender: member.gender || null,
            nationality: member.nationality || null,
            placeOfBirth: member.placeOfBirth || null,
            nationalIdNo: member.nationalIdNo || null,
            maritalStatus: member.maritalStatus || null,
            anniversary: toTimestamp(member.anniversary),
            childrenDOB: member.childrenDOB ? member.childrenDOB.map(dob => toTimestamp(dob)) : [],
            bloodGroup: member.bloodGroup || null,
            classification: member.classification,
            academicDetails: member.academicDetails,
            address: member.address || null,
            bio: member.bio || null,
            photo: member.photo || null,
            socialMedia: member.socialMedia || {},
            familyDetails: member.familyDetails || null,
            professionalDetails: member.professionalDetails || [],
            otherMemberships: member.otherMemberships || [],
            proposedBy: member.proposedBy ? (typeof member.proposedBy === 'object' && member.proposedBy._id ? {
                memberId: member.proposedBy._id,
                name: member.proposedBy.name,
                email: member.proposedBy.email,
                photo: member.proposedBy.photo,
                clubDesignation: member.proposedBy.clubDesignation
            } : member.proposedBy) : null,
            documents: member.documents || [],
            followersCount: member.followers ? (Array.isArray(member.followers) ? member.followers.length : 0) : 0,
            followingCount: member.following ? (Array.isArray(member.following) ? member.following.length : 0) : 0,
            followers: member.followers ? (Array.isArray(member.followers) ? member.followers.map(f => {
                if (typeof f === 'object' && f._id) {
                    return {
                        memberId: f._id,
                        name: f.name,
                        email: f.email,
                        photo: f.photo,
                        clubDesignation: f.clubDesignation
                    };
                }
                return f;
            }) : []) : [],
            following: member.following ? (Array.isArray(member.following) ? member.following.map(f => {
                if (typeof f === 'object' && f._id) {
                    return {
                        memberId: f._id,
                        name: f.name,
                        email: f.email,
                        photo: f.photo,
                        clubDesignation: f.clubDesignation
                    };
                }
                return f;
            }) : []) : [],
            isActive: member.isActive,
            isVerified: member.isVerified || false,
            isBlocked: member.isBlocked || false,
            blockedAt: member.blockedAt ? toTimestamp(member.blockedAt) : null,
            blockedBy: member.blockedBy || null,
            blockReason: member.blockReason || null,
            isGuest: member.isGuest,
            isAdmin: member.isAdmin,
            deviceInfo: member.deviceInfo || null,
            createdAt: toTimestamp(member.createdAt),
            updatedAt: toTimestamp(member.updatedAt)
        };

        // Handle populated clubId
        if (member.clubId) {
            if (typeof member.clubId === 'object' && member.clubId._id) {
                memberObj.clubId = member.clubId._id;
                memberObj.clubName = member.clubId.clubName;
                memberObj.clubEmailId = member.clubId.emailId;
            } else {
                memberObj.clubId = member.clubId;
            }
        }

        return memberObj;
    });

    return {
        result: {
            success: true,
            status: 200,
            message: 'Members retrieved successfully',
            data: formattedMembers,
            pagination: pagination,
            timestamp: Date.now()
        }
    };
};

module.exports = {
    successResponse,
    errorResponse,
    validationErrorResponse,
    paginationResponse,
    creationResponse,
    clubListResponse,
    clubDetailsResponse,
    memberResponse,
    memberListResponse
};
