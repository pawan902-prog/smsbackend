const Post = require('../models/postModel');
const Club = require('../../clubCreation/models/clubModel');
const Member = require('../../memberCreation/models/memberModel');
const Comment = require('../../commentCreation/models/commentModel');
const {
    successResponse,
    errorResponse,
    validationErrorResponse,
    creationResponse,
    paginationResponse
} = require('../../utils/responseFormat');

/**
 * Create a new post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const createPost = async (req, res, next) => {
    try {
        const postData = req.body;
        let clubId;
        let createdBy;

        // Only members can create posts (not guests, not admins directly)
        if (req.userType !== 'member') {
            return res.status(403).json(errorResponse('Only members can create posts', 403));
        }

        // Fetch member from DB to get clubId and check if guest
        const member = await Member.findById(req.user._id).select('clubId isGuest');
        if (!member) {
            return res.status(404).json(errorResponse('Member not found', 404));
        }

        // Block guests from creating posts
        if (member.isGuest) {
            return res.status(403).json(errorResponse('Guest users cannot create posts', 403));
        }

        // Use member's clubId
        clubId = member.clubId;
        createdBy = req.user._id; // Store member's ID as creator

        // Validate required fields
        // Description is optional - posts can be created with just images
        if (!postData.privacy) {
            return res.status(400).json(errorResponse('Privacy setting is required', 400));
        }
        // Privacy validation: 
        // "my_club" = Share with My Club only
        // "all_clubs" = Share with All Clubs (all club members/admins, but NOT guests/public)
        // "all" = Share with All (includes guests, my club, and all clubs)
        if (!['my_club', 'all_clubs', 'all'].includes(postData.privacy)) {
            return res.status(400).json(errorResponse('Privacy must be one of: my_club, all_clubs, all', 400));
        }

        // Check if club exists
        const club = await Club.findById(clubId);
        if (!club) {
            return res.status(404).json(errorResponse('Club not found', 404));
        }

        // Handle images from request body (array of objects with fileName and fileUrl)
        const images = [];
        if (postData.images && Array.isArray(postData.images)) {
            postData.images.forEach(image => {
                if (image.fileName && image.fileUrl) {
                    images.push({
                        fileName: image.fileName,
                        fileUrl: image.fileUrl,
                        fileType: image.fileType || 'image/jpeg', // Default file type
                        uploadDate: new Date()
                    });
                }
            });
        }

        // Validate that post has either description or images
        const description = postData.description ? postData.description.trim() : '';
        if (!description && (!images || images.length === 0)) {
            return res.status(400).json(errorResponse('Post must have either a description or at least one image', 400));
        }

        // Create new post
        const newPost = new Post({
            description: description || '', // Allow empty description
            privacy: postData.privacy,
            images: images,
            clubId: clubId,
            createdBy: createdBy,
            isHidden: false,
            isActive: true
        });

        await newPost.save();

        // Populate club and creator info for response
        await newPost.populate('clubId', 'clubName clubCode');
        await newPost.populate('createdBy', 'name email photo');

        // Extract member data safely to avoid virtual getter errors
        const createdByMember = newPost.createdBy?.toObject ? newPost.createdBy.toObject({ virtuals: false }) : newPost.createdBy;

        // Format response data
        const responseData = {
            id: newPost._id,
            description: newPost.description,
            privacy: newPost.privacy,
            images: newPost.images,
            clubId: newPost.clubId?._id || newPost.clubId,
            clubName: newPost.clubId?.clubName,
            createdBy: createdByMember?._id || createdByMember,
            createdByName: createdByMember?.name,
            createdByEmail: createdByMember?.email,
            createdByPhoto: createdByMember?.photo,
            likeCount: 0,
            isLiked: false,
            isHidden: newPost.isHidden,
            isActive: newPost.isActive,
            createdAt: newPost.createdAt.getTime()
        };

        res.status(201).json(creationResponse(responseData, 'Post created successfully'));

    } catch (error) {
        console.error('Create Post Error:', error);
        next(error);
    }
};

/**
 * Get posts with privacy filtering
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const getPosts = async (req, res, next) => {
    try {
        const { page = 1, limit = 10, privacy, clubId, search } = req.query; // search: search by description
        const userType = req.userType; // 'admin', 'member', 'guest', 'superadmin'
        const userClubId = req.user?._id; // Club ID for admin, Member ID for member
        const memberId = req.user?._id; // For members

        // Build filter based on privacy and user type
        // Exclude posts with empty descriptions (null, undefined, empty string, or only whitespace)
        const baseFilter = {
            isActive: true,
            isHidden: false,
            description: {
                $exists: true,
                $ne: null,
                $ne: '',
                $regex: /[^\s]/,  // Has at least one non-whitespace character
                $options: 'i'
            }
        };

        // Add search filter by description (case-insensitive) - this will override the description filter
        if (search && search.trim()) {
            baseFilter.description = { $regex: search.trim(), $options: 'i' }; // Case-insensitive search
            console.log(`🔍 Searching posts with description containing: "${search.trim()}"`);
        }

        const filter = baseFilter;

        // If user is a member, get their club (but check if they're a guest)
        let memberClubId = null;
        let isGuestUser = false;
        if (userType === 'member') {
            // Member token passed - fetch member to get their clubId
            const member = await Member.findById(memberId).select('clubId isGuest name email');
            if (member) {
                isGuestUser = member.isGuest || false;
                if (member.clubId) {
                    memberClubId = member.clubId.toString();
                    console.log(`✅ Member authenticated: ${member.name} (ID: ${memberId}), Club ID: ${memberClubId}, Is Guest: ${isGuestUser}`);
                } else {
                    console.log(`⚠️ Member ${memberId} found but has no clubId assigned`);
                }
            } else {
                console.log(`⚠️ Member not found with ID: ${memberId}`);
            }
        } else if (userType === 'admin' || userType === 'superadmin') {
            // For admin/superadmin, their _id is the club ID
            memberClubId = userClubId ? userClubId.toString() : null;
            console.log(`✅ Admin/Superadmin authenticated, Club ID: ${memberClubId}`);
        } else if (!userType) {
            console.log('ℹ️ No authentication - showing only public posts (privacy="all")');
        }

        // Automatic privacy filtering based on user type and club membership
        // Privacy Rules (Automatic - No manual filters needed):
        // 1. "my_club" - Only visible to members/admins of the creating club
        // 2. "all_clubs" - Visible to all club members/admins (NOT guests/public)
        // 3. "all" - Visible to EVERYONE (guests, public, all clubs, my club)

        // Apply privacy filters - need to combine with description filter using $and
        let privacyFilter = {};
        if (userType === 'admin' || userType === 'superadmin') {
            // Admin/Superadmin can see:
            // - "my_club" posts from their own club
            // - "all_clubs" posts (all clubs can see)
            // - "all" posts (public posts)
            if (memberClubId) {
                privacyFilter.$or = [
                    { privacy: 'my_club', clubId: memberClubId }, // Their club's private posts
                    { privacy: 'all_clubs' },                      // All club posts
                    { privacy: 'all' }                             // Public posts
                ];
            } else {
                // If no club ID, show all_clubs and all
                privacyFilter.$or = [
                    { privacy: 'all_clubs' },
                    { privacy: 'all' }
                ];
            }
        } else if (userType === 'member' && memberClubId && !isGuestUser) {
            // Regular members (NOT guests) - AUTOMATIC filtering based on their club:
            // - "my_club" posts from their own club (automatic - only their club's posts)
            // - "all_clubs" posts (all club members can see)
            // - "all" posts (public posts - everyone can see including guests)
            console.log(`📋 Member authenticated - Auto-filtering posts for Club ID=${memberClubId}`);
            console.log(`   Showing: my_club (clubId=${memberClubId}) + all_clubs + all`);
            privacyFilter.$or = [
                { privacy: 'my_club', clubId: memberClubId }, // Their club's private posts ONLY
                { privacy: 'all_clubs' },                      // All club posts (no club filter)
                { privacy: 'all' }                             // Public posts (no club filter)
            ];
        } else if (userType === 'member' && isGuestUser) {
            // Guest members can ONLY see: "all" (public posts)
            console.log(`📋 Guest member detected - showing only public posts (privacy="all")`);
            privacyFilter.privacy = 'all';
        } else if (userType === 'member' && !memberClubId) {
            // Member without club assigned - show only public posts
            console.log(`⚠️ Member authenticated but no club assigned - showing only public posts`);
            privacyFilter.privacy = 'all';
        } else {
            // Public (no auth) can ONLY see: "all" (public posts)
            // They CANNOT see "my_club" or "all_clubs" posts
            console.log('ℹ️ No authentication or invalid token - showing only public posts (privacy="all")');
            privacyFilter.privacy = 'all';
        }

        // Combine description filter with privacy filter using $and
        filter.$and = [
            baseFilter,
            privacyFilter
        ];

        // Optional: Manual privacy filter override (for admin/testing purposes only)
        // Note: For regular members, this is ignored - they get automatic filtering above
        if (privacy && (userType === 'admin' || userType === 'superadmin')) {
            console.log(`⚠️ Manual privacy filter requested: ${privacy} (Admin override)`);
            // Update the privacy filter in $and
            const privacyIndex = filter.$and.findIndex(item => item.privacy || item.$or);
            if (privacyIndex !== -1) {
                filter.$and[privacyIndex] = { privacy: privacy };
                if (privacy === 'my_club' && memberClubId) {
                    filter.$and[privacyIndex].clubId = memberClubId;
                }
            }
        }

        // Filter by specific club if provided
        if (clubId) {
            // Add clubId to the privacy filter in $and
            const privacyIndex = filter.$and.findIndex(item => item.privacy || item.$or);
            if (privacyIndex !== -1) {
                if (filter.$and[privacyIndex].$or) {
                    // If using $or, add clubId to each condition
                    filter.$and[privacyIndex].$or = filter.$and[privacyIndex].$or.map(condition => ({
                        ...condition,
                        clubId: clubId
                    }));
                } else {
                    filter.$and[privacyIndex].clubId = clubId;
                }
            }
        }

        // Log the final filter being applied
        console.log('🔍 Post filter applied:', JSON.stringify(filter, null, 2));

        // Calculate pagination
        const skip = (parseInt(page) - 1) * parseInt(limit);
        const totalPosts = await Post.countDocuments(filter);
        const totalPages = Math.ceil(totalPosts / parseInt(limit));

        console.log(`📊 Found ${totalPosts} posts matching filter (Page ${page}/${totalPages})`);

        // Get posts with pagination
        const posts = await Post.find(filter)
            .populate('clubId', 'clubName clubCode')
            .populate('createdBy', 'name email photo')
            .sort({ createdAt: -1 }) // Sort by creation date descending (newest first)
            .skip(skip)
            .limit(parseInt(limit));

        // Get comment counts for all posts in one query (only if there are posts)
        const commentCountMap = {};
        if (posts.length > 0) {
            const postIds = posts.map(post => post._id);
            const commentCounts = await Comment.aggregate([
                {
                    $match: {
                        postId: { $in: postIds },
                        isActive: true,
                        isDeleted: false
                    }
                },
                {
                    $group: {
                        _id: '$postId',
                        count: { $sum: 1 }
                    }
                }
            ]);

            // Create a map of postId -> commentCount for quick lookup
            commentCounts.forEach(item => {
                commentCountMap[item._id.toString()] = item.count;
            });
        }

        // Format response data
        const formattedPosts = posts.map(post => {
            // Extract member data safely to avoid virtual getter errors
            const createdByMember = post.createdBy?.toObject ? post.createdBy.toObject({ virtuals: false }) : post.createdBy;

            // Check if current user has liked this post
            let isLiked = false;
            if (userType === 'member' && memberId && post.likes) {
                isLiked = post.likes.some(like => like.memberId.toString() === memberId.toString());
            }

            // Get comment count for this post
            const commentCount = commentCountMap[post._id.toString()] || 0;

            return {
                id: post._id,
                description: post.description,
                privacy: post.privacy,
                images: post.images,
                clubId: post.clubId?._id || post.clubId,
                clubName: post.clubId?.clubName,
                createdBy: createdByMember?._id || createdByMember,
                createdByName: createdByMember?.name,
                createdByEmail: createdByMember?.email,
                createdByPhoto: createdByMember?.photo,
                likeCount: post.likes ? post.likes.length : 0,
                commentCount: commentCount,
                isLiked: isLiked,
                isHidden: post.isHidden,
                isActive: post.isActive,
                createdAt: post.createdAt.getTime(),
                updatedAt: post.updatedAt.getTime()
            };
        });

        const pagination = {
            currentPage: parseInt(page),
            totalPages,
            totalPosts,
            hasNext: parseInt(page) < totalPages,
            hasPrev: parseInt(page) > 1
        };

        res.status(200).json(paginationResponse(formattedPosts, pagination, 'Posts retrieved successfully'));

    } catch (error) {
        console.error('Get Posts Error:', error);
        next(error);
    }
};

/**
 * Get post by ID
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const getPostById = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const userType = req.userType;
        const userClubId = req.user?._id;
        const memberId = req.user?._id;

        // Find post
        let post = await Post.findById(postId)
            .populate('clubId', 'clubName clubCode')
            .populate('createdBy', 'name email photo');

        if (!post) {
            return res.status(404).json(errorResponse('Post not found', 404));
        }

        // Check if post is hidden or inactive
        if (!post.isActive || post.isHidden) {
            return res.status(404).json(errorResponse('Post not found', 404));
        }

        // Check privacy access
        let hasAccess = false;
        let memberClubId = null;
        let isGuestUser = false;

        if (userType === 'admin' || userType === 'superadmin') {
            memberClubId = userClubId ? userClubId.toString() : null;
        } else if (userType === 'member') {
            const member = await Member.findById(memberId);
            if (member) {
                isGuestUser = member.isGuest || false;
                if (member.clubId) {
                    memberClubId = member.clubId.toString();
                }
            }
        }

        // Check privacy access
        if (post.privacy === 'all') {
            hasAccess = true;
        } else if (post.privacy === 'all_clubs') {
            hasAccess = (userType === 'admin' || userType === 'superadmin' || (userType === 'member' && !isGuestUser));
        } else if (post.privacy === 'my_club') {
            hasAccess = memberClubId && post.clubId.toString() === memberClubId;
        } else {
            hasAccess = false;
        }

        // If no auth, only "all" privacy posts are accessible
        if (!userType && post.privacy !== 'all') {
            hasAccess = false;
        }

        if (!hasAccess) {
            return res.status(403).json(errorResponse('Access denied. You do not have permission to view this post', 403));
        }

        // Extract member data safely to avoid virtual getter errors
        const createdByMember = post.createdBy?.toObject ? post.createdBy.toObject({ virtuals: false }) : post.createdBy;

        // Check if current user has liked this post
        let isLiked = false;
        if (userType === 'member' && memberId && post.likes) {
            isLiked = post.likes.some(like => like.memberId.toString() === memberId.toString());
        }

        // Format response data
        const responseData = {
            id: post._id,
            description: post.description,
            privacy: post.privacy,
            images: post.images,
            clubId: post.clubId?._id || post.clubId,
            clubName: post.clubId?.clubName,
            createdBy: createdByMember?._id || createdByMember,
            createdByName: createdByMember?.name,
            createdByEmail: createdByMember?.email,
            createdByPhoto: createdByMember?.photo,
            likeCount: post.likes ? post.likes.length : 0,
            isLiked: isLiked,
            isHidden: post.isHidden,
            isActive: post.isActive,
            createdAt: post.createdAt.getTime(),
            updatedAt: post.updatedAt.getTime()
        };

        res.status(200).json(successResponse(responseData, 'Post retrieved successfully', 200));

    } catch (error) {
        console.error('Get Post By ID Error:', error);
        next(error);
    }
};

/**
 * Update post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const updatePost = async (req, res, next) => {
    try {
        const { postId } = req.params;
        const updateData = req.body;
        let userId;
        let userClubId;

        // Only members can update posts
        if (req.userType !== 'member') {
            return res.status(403).json(errorResponse('Only members can update posts', 403));
        }

        // Fetch member to check if guest and get clubId
        const member = await Member.findById(req.user._id).select('clubId isGuest');
        if (!member) {
            return res.status(404).json(errorResponse('Member not found', 404));
        }

        // Block guests from updating posts
        if (member.isGuest) {
            return res.status(403).json(errorResponse('Guest users cannot update posts', 403));
        }

        userId = req.user._id;
        userClubId = member.clubId;

        // Find post
        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json(errorResponse('Post not found', 404));
        }

        // Check ownership: Member can only update posts they created
        const isOwner = post.createdBy.toString() === userId.toString();

        if (!isOwner) {
            return res.status(403).json(errorResponse('Access denied. You can only update posts you created', 403));
        }

        // Validate privacy if provided
        if (updateData.privacy && !['my_club', 'all_clubs', 'all'].includes(updateData.privacy)) {
            return res.status(400).json(errorResponse('Privacy must be one of: my_club, all_clubs, all', 400));
        }

        // Handle images from request body (array of objects with fileName and fileUrl)
        if (updateData.images && Array.isArray(updateData.images)) {
            const newImages = updateData.images.map(image => {
                if (image.fileName && image.fileUrl) {
                    return {
                        fileName: image.fileName,
                        fileUrl: image.fileUrl,
                        fileType: image.fileType || 'image/jpeg',
                        uploadDate: new Date()
                    };
                }
                return null;
            }).filter(img => img !== null);

            // If images are being updated, either replace or append based on request
            if (updateData.replaceImages === 'true') {
                updateData.images = newImages;
            } else {
                updateData.images = [...(post.images || []), ...newImages];
            }
            delete updateData.replaceImages;
        }

        // Update post
        Object.keys(updateData).forEach(key => {
            if (updateData[key] !== undefined) {
                post[key] = updateData[key];
            }
        });

        await post.save();

        // Populate for response
        await post.populate('clubId', 'clubName clubCode');
        await post.populate('createdBy', 'name email photo');

        // Extract member data safely to avoid virtual getter errors
        const createdByMember = post.createdBy?.toObject ? post.createdBy.toObject({ virtuals: false }) : post.createdBy;

        // Check if current user has liked this post
        let isLiked = false;
        if (req.userType === 'member' && userId && post.likes) {
            isLiked = post.likes.some(like => like.memberId.toString() === userId.toString());
        }

        // Format response data
        const responseData = {
            id: post._id,
            description: post.description,
            privacy: post.privacy,
            images: post.images,
            clubId: post.clubId?._id || post.clubId,
            clubName: post.clubId?.clubName,
            createdBy: createdByMember?._id || createdByMember,
            createdByName: createdByMember?.name,
            createdByEmail: createdByMember?.email,
            createdByPhoto: createdByMember?.photo,
            likeCount: post.likes ? post.likes.length : 0,
            isLiked: isLiked,
            isHidden: post.isHidden,
            isActive: post.isActive,
            createdAt: post.createdAt.getTime(),
            updatedAt: post.updatedAt.getTime()
        };

        res.status(200).json(successResponse(responseData, 'Post updated successfully', 200));

    } catch (error) {
        console.error('Update Post Error:', error);
        next(error);
    }
};

/**
 * Delete post (soft delete - sets isActive to false)
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const deletePost = async (req, res, next) => {
    try {
        const { postId } = req.params;
        let userId;
        let userClubId;

        // Only members can delete posts
        if (req.userType !== 'member') {
            return res.status(403).json(errorResponse('Only members can delete posts', 403));
        }

        const member = await Member.findById(req.user._id).select('clubId isGuest');
        if (!member) {
            return res.status(404).json(errorResponse('Member not found', 404));
        }

        if (member.isGuest) {
            return res.status(403).json(errorResponse('Guest users cannot delete posts', 403));
        }

        userId = req.user._id;
        userClubId = member.clubId;

        // Find post
        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json(errorResponse('Post not found', 404));
        }

        // Check ownership: Member can only delete posts they created
        const isOwner = post.createdBy.toString() === userId.toString();

        if (!isOwner) {
            return res.status(403).json(errorResponse('Access denied. You can only delete posts you created', 403));
        }

        // Soft delete - set isActive to false
        post.isActive = false;
        await post.save();

        res.status(200).json(successResponse({
            id: post._id,
            description: post.description.substring(0, 50) + '...',
            deleted: true
        }, 'Post deleted successfully', 200));

    } catch (error) {
        console.error('Delete Post Error:', error);
        next(error);
    }
};

/**
 * Toggle like/unlike on a post
 * @param {Object} req - Express request object
 * @param {Object} res - Express response object
 * @param {Function} next - Express next function
 */
const toggleLike = async (req, res, next) => {
    try {
        const { postId } = req.params;
        let memberId;

        // Only members can like posts (not guests)
        if (req.userType !== 'member') {
            return res.status(403).json(errorResponse('Only members can like posts', 403));
        }

        memberId = req.user._id;

        // Fetch member to verify they exist and check if they're a guest
        const member = await Member.findById(memberId).select('isGuest');
        if (!member) {
            return res.status(404).json(errorResponse('Member not found', 404));
        }

        // Block guests from liking posts
        if (member.isGuest) {
            return res.status(403).json(errorResponse('Guest users cannot like posts', 403));
        }

        // Find post
        const post = await Post.findById(postId);

        if (!post) {
            return res.status(404).json(errorResponse('Post not found', 404));
        }

        // Check if post is active and not hidden
        if (!post.isActive || post.isHidden) {
            return res.status(404).json(errorResponse('Post not found or not available', 404));
        }

        // Check if member already liked the post
        const existingLikeIndex = post.likes.findIndex(
            like => like.memberId.toString() === memberId.toString()
        );

        let action;
        if (existingLikeIndex !== -1) {
            // Unlike: Remove the like
            post.likes.splice(existingLikeIndex, 1);
            action = 'unliked';
        } else {
            // Like: Add the like
            post.likes.push({
                memberId: memberId,
                likedAt: new Date()
            });
            action = 'liked';
        }

        await post.save();

        // Populate post for response
        await post.populate('clubId', 'clubName clubCode');
        await post.populate('createdBy', 'name email photo');
        await post.populate('likes.memberId', 'name email photo');

        // Extract member data safely to avoid virtual getter errors
        const createdByMember = post.createdBy?.toObject ? post.createdBy.toObject({ virtuals: false }) : post.createdBy;

        // Format response data
        const responseData = {
            id: post._id,
            description: post.description,
            privacy: post.privacy,
            images: post.images,
            clubId: post.clubId?._id || post.clubId,
            clubName: post.clubId?.clubName,
            createdBy: createdByMember?._id || createdByMember,
            createdByName: createdByMember?.name,
            likeCount: post.likes.length,
            isLiked: action === 'liked',
            action: action,
            isHidden: post.isHidden,
            isActive: post.isActive,
            createdAt: post.createdAt.getTime(),
            updatedAt: post.updatedAt.getTime()
        };

        res.status(200).json(successResponse(responseData, `Post ${action} successfully`, 200));

    } catch (error) {
        console.error('Toggle Like Error:', error);
        next(error);
    }
};

module.exports = {
    createPost,
    getPosts,
    getPostById,
    updatePost,
    deletePost,
    toggleLike
};

