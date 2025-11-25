// Validation Utility for Club Creation

/**
 * Validate Club Basic Information
 * @param {Object} clubData - Club data to validate
 * @returns {Object} Validation result
 */
const validateClubBasicInfo = (clubData) => {
    const errors = [];

    // Required fields validation
    if (!clubData.clubName || clubData.clubName.trim() === '') {
        errors.push({ field: 'clubName', message: 'Club name is required' });
    }

    // Club code validation
    if (!clubData.clubCode || clubData.clubCode.trim() === '') {
        errors.push({ field: 'clubCode', message: 'Club code is required' });
    } else {
        const clubCode = clubData.clubCode.trim().toUpperCase();
        if (clubCode.length < 3) {
            errors.push({ field: 'clubCode', message: 'Club code must be at least 3 characters' });
        }
        if (clubCode.length > 20) {
            errors.push({ field: 'clubCode', message: 'Club code cannot exceed 20 characters' });
        }
        if (!/^[A-Z0-9_-]+$/.test(clubCode)) {
            errors.push({ field: 'clubCode', message: 'Club code can only contain uppercase letters, numbers, hyphens, and underscores' });
        }
    }

    if (!clubData.clubContactPerson || clubData.clubContactPerson.trim() === '') {
        errors.push({ field: 'clubContactPerson', message: 'Club contact person is required' });
    }

    // Country code for club contact number
    // Convert to string if it's a number
    if (clubData.clubContactCountryCode !== undefined && clubData.clubContactCountryCode !== null) {
        clubData.clubContactCountryCode = String(clubData.clubContactCountryCode).trim();
    }

    if (!clubData.clubContactCountryCode || clubData.clubContactCountryCode === '') {
        errors.push({ field: 'clubContactCountryCode', message: 'Club contact country code is required' });
    } else {
        // Validate country code format (accepts with or without +)
        if (!/^\+?[1-9]\d{1,4}$/.test(clubData.clubContactCountryCode)) {
            errors.push({ field: 'clubContactCountryCode', message: 'Please provide a valid country code (e.g., 880, 1, 91, +880, +1, +91)' });
        }
    }


    if (!clubData.emailId || clubData.emailId.trim() === '') {
        errors.push({ field: 'emailId', message: 'Email ID is required' });
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(clubData.emailId)) {
        errors.push({ field: 'emailId', message: 'Please provide a valid email' });
    }

    if (!clubData.password || clubData.password.length < 6) {
        errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
    }

    if (!clubData.district || clubData.district.trim() === '') {
        errors.push({ field: 'district', message: 'District is required' });
    }

    if (!clubData.organisedDate) {
        errors.push({ field: 'organisedDate', message: 'Organised date is required' });
    }

    if (!clubData.charteredDate) {
        errors.push({ field: 'charteredDate', message: 'Chartered date is required' });
    }

    if (!clubData.meetingDate) {
        errors.push({ field: 'meetingDate', message: 'Meeting date is required' });
    }

    if (!clubData.meetingTime || clubData.meetingTime.trim() === '') {
        errors.push({ field: 'meetingTime', message: 'Meeting time is required' });
    }

    // Handle both old format (string) and new format (object) for backward compatibility
    if (!clubData.meetingVenue) {
        errors.push({ field: 'meetingVenue', message: 'Meeting venue is required' });
    } else if (typeof clubData.meetingVenue === 'string') {
        // Backward compatibility: if it's a string, just validate it exists
        if (clubData.meetingVenue.trim() === '') {
            errors.push({ field: 'meetingVenue', message: 'Meeting venue cannot be empty' });
        }
    } else if (typeof clubData.meetingVenue === 'object') {
        // New format: validate object structure
        if (!clubData.meetingVenue.address || clubData.meetingVenue.address.trim() === '') {
            errors.push({ field: 'meetingVenue.address', message: 'Meeting venue address is required' });
        }
        if (!clubData.meetingVenue.thana || clubData.meetingVenue.thana.trim() === '') {
            errors.push({ field: 'meetingVenue.thana', message: 'Meeting venue thana is required' });
        }
        if (!clubData.meetingVenue.district || clubData.meetingVenue.district.trim() === '') {
            errors.push({ field: 'meetingVenue.district', message: 'Meeting venue district is required' });
        }
    } else {
        errors.push({ field: 'meetingVenue', message: 'Meeting venue must be a string or object' });
    }

    if (!clubData.contacts?.name || clubData.contacts.name.trim() === '') {
        errors.push({ field: 'contacts.name', message: 'Contact name is required' });
    }

    if (!clubData.contacts?.personContact || clubData.contacts.personContact.trim() === '') {
        errors.push({ field: 'contacts.personContact', message: 'Person contact is required' });
    }

    if (!clubData.location?.address || clubData.location.address.trim() === '') {
        errors.push({ field: 'location.address', message: 'Address is required' });
    }

    if (!clubData.maxMemberCount || isNaN(clubData.maxMemberCount) || clubData.maxMemberCount < 1) {
        errors.push({ field: 'maxMemberCount', message: 'Maximum member count is required and must be at least 1' });
    }

    if (!clubData.paymentDetails?.paymentMode) {
        errors.push({ field: 'paymentDetails.paymentMode', message: 'Payment mode is required' });
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };

};

/**
 * Validate Member Information
 * @param {Object} memberData - Member data to validate
 * @returns {Object} Validation result
 */
const validateMemberInfo = (memberData) => {
    const errors = [];

    // Required fields validation
    if (!memberData.name || memberData.name.trim() === '') {
        errors.push({ field: 'name', message: 'Member name is required' });
    }

    if (!memberData.clubDesignation || memberData.clubDesignation.trim() === '') {
        errors.push({ field: 'clubDesignation', message: 'Club designation is required' });
    }

    if (!memberData.phoneNumber || memberData.phoneNumber.trim() === '') {
        errors.push({ field: 'phoneNumber', message: 'Phone number is required' });
    } else if (!/^\+?[1-9]\d{1,14}$/.test(memberData.phoneNumber)) {
        errors.push({ field: 'phoneNumber', message: 'Please provide a valid phone number' });
    }

    // Country code is required for member creation (not for guest users)
    // Convert to string if it's a number
    if (memberData.countryCode !== undefined && memberData.countryCode !== null) {
        memberData.countryCode = String(memberData.countryCode).trim();
    }

    if (!memberData.isGuest) {
        if (!memberData.countryCode || memberData.countryCode === '') {
            errors.push({ field: 'countryCode', message: 'Country code is required' });
        } else {
            // Validate country code format (accepts with or without +)
            if (!/^\+?[1-9]\d{1,4}$/.test(memberData.countryCode)) {
                errors.push({ field: 'countryCode', message: 'Please provide a valid country code (e.g., 880, 1, 91, +880, +1, +91)' });
            }
        }
    } else if (memberData.countryCode && memberData.countryCode !== '') {
        // Validate country code format if provided for guest users (accepts with or without +)
        if (!/^\+?[1-9]\d{1,4}$/.test(memberData.countryCode)) {
            errors.push({ field: 'countryCode', message: 'Please provide a valid country code (e.g., 880, 1, 91, +880, +1, +91)' });
        }
    }

    if (!memberData.email || memberData.email.trim() === '') {
        errors.push({ field: 'email', message: 'Email is required' });
    } else if (!/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(memberData.email)) {
        errors.push({ field: 'email', message: 'Please provide a valid email' });
    }

    if (!memberData.password || memberData.password.length < 6) {
        errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
    }

    if (!memberData.dob) {
        errors.push({ field: 'dob', message: 'Date of birth is required' });
    }

    if (!memberData.bloodGroup) {
        errors.push({ field: 'bloodGroup', message: 'Blood group is required' });
    } else if (!['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].includes(memberData.bloodGroup)) {
        errors.push({ field: 'bloodGroup', message: 'Invalid blood group' });
    }

    if (!memberData.classification || memberData.classification.trim() === '') {
        errors.push({ field: 'classification', message: 'Classification is required' });
    }

    if (!memberData.academicDetails || memberData.academicDetails.trim() === '') {
        errors.push({ field: 'academicDetails', message: 'Academic details are required' });
    }

    // Validate new address structure (object with details, thana, district)
    if (!memberData.address) {
        errors.push({ field: 'address', message: 'Address is required' });
    } else if (typeof memberData.address === 'object') {
        if (!memberData.address.details || memberData.address.details.trim() === '') {
            errors.push({ field: 'address.details', message: 'Address details is required' });
        }
        if (!memberData.address.thana || memberData.address.thana.trim() === '') {
            errors.push({ field: 'address.thana', message: 'Thana is required' });
        }
        if (!memberData.address.district || memberData.address.district.trim() === '') {
            errors.push({ field: 'address.district', message: 'District is required' });
        }
    } else if (typeof memberData.address === 'string') {
        // Backward compatibility - old format
        if (memberData.address.trim() === '') {
            errors.push({ field: 'address', message: 'Address cannot be empty' });
        }
    }

    if (!memberData.bio || memberData.bio.trim() === '') {
        errors.push({ field: 'bio', message: 'Bio is required' });
    } else if (memberData.bio.length > 500) {
        errors.push({ field: 'bio', message: 'Bio cannot exceed 500 characters' });
    }

    // Validate gender if provided
    if (memberData.gender && !['Male', 'Female', 'Other'].includes(memberData.gender)) {
        errors.push({ field: 'gender', message: 'Invalid gender value' });
    }

    // Validate marital status if provided
    if (memberData.maritalStatus && !['Single', 'Married', 'Divorced', 'Widowed'].includes(memberData.maritalStatus)) {
        errors.push({ field: 'maritalStatus', message: 'Invalid marital status value' });
    }

    // Validate national ID format if provided
    if (memberData.nationalIdNo && memberData.nationalIdNo.length > 50) {
        errors.push({ field: 'nationalIdNo', message: 'National ID cannot exceed 50 characters' });
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
};

/**
 * Validate Multiple Members
 * @param {Array} members - Array of member data to validate
 * @returns {Object} Validation result
 */
const validateMembers = (members) => {
    const errors = [];
    const memberErrors = [];

    if (!Array.isArray(members) || members.length === 0) {
        errors.push({ field: 'members', message: 'At least one member is required' });
        return { isValid: false, errors: errors };
    }

    members.forEach((member, index) => {
        const memberValidation = validateMemberInfo(member);
        if (!memberValidation.isValid) {
            memberErrors.push({
                memberIndex: index,
                errors: memberValidation.errors
            });
        }
    });

    if (memberErrors.length > 0) {
        errors.push({ field: 'members', message: 'Member validation failed', details: memberErrors });
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
};

/**
 * Validate Complete Club Data
 * @param {Object} clubData - Complete club data to validate
 * @returns {Object} Validation result
 */
const validateClubData = (clubData) => {
    const errors = [];

    // Validate basic club information
    const basicValidation = validateClubBasicInfo(clubData);
    if (!basicValidation.isValid) {
        errors.push(...basicValidation.errors);
    }

    // Validate members
    if (clubData.members) {
        const membersValidation = validateMembers(clubData.members);
        if (!membersValidation.isValid) {
            errors.push(...membersValidation.errors);
        }
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
};



/**
 * Validate Club Update Data
 * @param {Object} updateData - Data to update
 * @returns {Object} Validation result
 */

const validateClubUpdate = (updateData) => {
    const errors = [];

    // Check if trying to update restricted fields
    const restrictedFields = ['clubId', 'emailId', 'clubContactNumber', 'password', 'createdAt'];
    restrictedFields.forEach(field => {
        if (updateData.hasOwnProperty(field)) {
            errors.push({ field: field, message: `${field} cannot be updated` });
        }
    });

    // Validate email if provided
    if (updateData.emailId && !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(updateData.emailId)) {
        errors.push({ field: 'emailId', message: 'Please provide a valid email' });
    }

    // Validate password if provided
    if (updateData.password && updateData.password.length < 6) {
        errors.push({ field: 'password', message: 'Password must be at least 6 characters' });
    }

    // Validate maxMemberCount if provided
    if (updateData.maxMemberCount !== undefined) {
        const maxMemberCount = Number(updateData.maxMemberCount);
        if (isNaN(maxMemberCount) || maxMemberCount < 1) {
            errors.push({ field: 'maxMemberCount', message: 'Maximum member count must be a number and at least 1' });
        }
    }

    return {
        isValid: errors.length === 0,
        errors: errors
    };
};





module.exports = {
    validateClubBasicInfo,
    validateMemberInfo,
    validateMembers,
    validateClubData,
    validateClubUpdate
};
