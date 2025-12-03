const User = require('../models/UserSQLite');
const asyncErrorHandler = require('../middlewares/helpers/asyncErrorHandler');
const sendToken = require('../utils/sendToken');
const { ErrorHandler } = require('../utils/errorHandler');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');
const cloudinary = require('cloudinary');
const logger = require('../config/logger');
const { Op } = require('sequelize');

// Register User
exports.registerUser = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;

    logger.info(`[${requestId}] Starting user registration process`);

    // Validate required fields
    const { name, email, gender, password, avatar } = req.body;

    if (!name || !email || !password) {
        logger.warn(`[${requestId}] Registration failed: Missing required fields`, {
            provided: { name: !!name, email: !!email, password: !!password }
        });
        return next(new ErrorHandler("Please provide all required fields (name, email, password)", 400, requestId));
    }

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ where: { email } });
        if (existingUser) {
            logger.warn(`[${requestId}] Registration failed: Email already exists - ${email}`);
            return next(new ErrorHandler("User with this email already exists", 400, requestId));
        }

        let avatarData = null;
        
        // Handle avatar upload (optional for development)
        if (avatar && process.env.CLOUDINARY_NAME && process.env.CLOUDINARY_NAME !== 'your_cloudinary_cloud_name') {
            try {
                logger.info(`[${requestId}] Uploading avatar to Cloudinary`);
                
                const myCloud = await cloudinary.v2.uploader.upload(avatar, {
                    folder: "avatars",
                    width: 150,
                    crop: "scale",
                });

                avatarData = {
                    public_id: myCloud.public_id,
                    url: myCloud.secure_url,
                };

                logger.info(`[${requestId}] Avatar uploaded successfully: ${myCloud.public_id}`);
            } catch (cloudinaryError) {
                logger.warn(`[${requestId}] Cloudinary upload failed, using placeholder: ${cloudinaryError.message}`);
                avatarData = {
                    public_id: 'placeholder',
                    url: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=007bff&color=fff&size=150`
                };
            }
        } else {
            logger.info(`[${requestId}] Using placeholder avatar (Cloudinary not configured)`);
            avatarData = {
                public_id: 'placeholder',
                url: `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=007bff&color=fff&size=150`
            };
        }

        logger.info(`[${requestId}] Creating user in database`);
        
        const user = await User.create({
            name, 
            email,
            gender,
            password,
            avatar: avatarData,
        });

        logger.info(`[${requestId}] User created successfully: ${user.id}`);

        sendToken(user, 201, res);
        
    } catch (error) {
        logger.error(`[${requestId}] Registration error: ${error.message}`, {
            error: error.message,
            stack: error.stack
        });

        // Handle specific Cloudinary errors
        if (error.http_code) {
            return next(new ErrorHandler("Image upload failed. Please try a different image.", 400, requestId));
        }

        // Handle Sequelize validation errors
        if (error.name === 'SequelizeValidationError') {
            const message = error.errors.map(err => err.message).join(', ');
            return next(new ErrorHandler(message, 400, requestId));
        }

        // Handle unique constraint errors
        if (error.name === 'SequelizeUniqueConstraintError') {
            return next(new ErrorHandler("Email already exists", 400, requestId));
        }

        // Re-throw other errors to be handled by global error handler
        throw error;
    }
});

// Login User
exports.loginUser = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const { email, password } = req.body;

    logger.info(`[${requestId}] Login attempt for email: ${email}`);

    if(!email || !password) {
        logger.warn(`[${requestId}] Login failed: Missing credentials`);
        return next(new ErrorHandler("Please Enter Email And Password", 400, requestId));
    }

    const user = await User.findOne({ where: { email } });

    if(!user) {
        logger.warn(`[${requestId}] Login failed: User not found - ${email}`);
        return next(new ErrorHandler("Invalid Email or Password", 401, requestId));
    }

    const isPasswordMatched = await user.comparePassword(password);

    if(!isPasswordMatched) {
        logger.warn(`[${requestId}] Login failed: Invalid password - ${email}`);
        return next(new ErrorHandler("Invalid Email or Password", 401, requestId));
    }

    logger.info(`[${requestId}] Login successful for user: ${user.id}`);

    sendToken(user, 200, res);
});

// Logout User
exports.logoutUser = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    
    logger.info(`[${requestId}] User logout`);

    res.cookie("token", null, {
        expires: new Date(Date.now()),
        httpOnly: true,
    });

    res.status(200).json({
        success: true,
        message: "Logged Out",
    });
});

// Get User Details
exports.getUserDetails = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const userId = req.user.id;

    logger.info(`[${requestId}] Getting user details for: ${userId}`);

    const user = await User.findByPk(userId, {
        attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpire'] }
    });

    if (!user) {
        return next(new ErrorHandler("User not found", 404, requestId));
    }

    res.status(200).json({
        success: true,
        user,
    });
});

// Forgot Password
exports.forgotPassword = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const { email } = req.body;

    logger.info(`[${requestId}] Forgot password request for: ${email}`);

    const user = await User.findOne({ where: { email } });

    if (!user) {
        return next(new ErrorHandler("User not found", 404, requestId));
    }

    // Get ResetPassword Token
    const resetToken = user.getResetPasswordToken();

    await user.save();

    const resetPasswordUrl = `${req.protocol}://${req.get("host")}/password/reset/${resetToken}`;

    const message = `Your password reset token is :- \n\n ${resetPasswordUrl} \n\nIf you have not requested this email then, please ignore it.`;

    try {
        await sendEmail({
            email: user.email,
            subject: `BestCity Password Recovery`,
            message,
        });

        logger.info(`[${requestId}] Password reset email sent to: ${email}`);

        res.status(200).json({
            success: true,
            message: `Email sent to ${user.email} successfully`,
        });
    } catch (error) {
        user.resetPasswordToken = null;
        user.resetPasswordExpire = null;

        await user.save();

        return next(new ErrorHandler(error.message, 500, requestId));
    }
});

// Reset Password
exports.resetPassword = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;

    // Creating token hash
    const resetPasswordToken = crypto
        .createHash("sha256")
        .update(req.params.token)
        .digest("hex");

    const user = await User.findOne({
        where: {
            resetPasswordToken,
            resetPasswordExpire: { [Op.gt]: new Date() }
        }
    });

    if (!user) {
        return next(new ErrorHandler("Reset Password Token is invalid or has been expired", 400, requestId));
    }

    if (req.body.password !== req.body.confirmPassword) {
        return next(new ErrorHandler("Password does not match", 400, requestId));
    }

    user.password = req.body.password;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;

    await user.save();

    logger.info(`[${requestId}] Password reset successful for user: ${user.id}`);

    sendToken(user, 200, res);
});

// Update User password
exports.updatePassword = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const userId = req.user.id;

    const user = await User.findByPk(userId);

    const isPasswordMatched = await user.comparePassword(req.body.oldPassword);

    if (!isPasswordMatched) {
        return next(new ErrorHandler("Old password is incorrect", 400, requestId));
    }

    if (req.body.newPassword !== req.body.confirmPassword) {
        return next(new ErrorHandler("Password does not match", 400, requestId));
    }

    user.password = req.body.newPassword;

    await user.save();

    logger.info(`[${requestId}] Password updated for user: ${userId}`);

    sendToken(user, 200, res);
});

// Update User Profile
exports.updateProfile = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const userId = req.user.id;

    const newUserData = {
        name: req.body.name,
        email: req.body.email,
    };

    if (req.body.avatar !== "") {
        const user = await User.findByPk(userId);

        if (user.avatar && user.avatar.public_id) {
            await cloudinary.v2.uploader.destroy(user.avatar.public_id);
        }

        const myCloud = await cloudinary.v2.uploader.upload(req.body.avatar, {
            folder: "avatars",
            width: 150,
            crop: "scale",
        });

        newUserData.avatar = {
            public_id: myCloud.public_id,
            url: myCloud.secure_url,
        };
    }

    const user = await User.update(newUserData, {
        where: { id: userId },
        returning: true
    });

    logger.info(`[${requestId}] Profile updated for user: ${userId}`);

    res.status(200).json({
        success: true,
    });
});

// Get all users (Admin)
exports.getAllUsers = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;

    const users = await User.findAll({
        attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpire'] }
    });

    logger.info(`[${requestId}] Admin fetched all users, count: ${users.length}`);

    res.status(200).json({
        success: true,
        users,
    });
});

// Get single user (Admin)
exports.getSingleUser = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const { id } = req.params;

    const user = await User.findByPk(id, {
        attributes: { exclude: ['password', 'resetPasswordToken', 'resetPasswordExpire'] }
    });

    if (!user) {
        return next(new ErrorHandler(`User does not exist with Id: ${id}`, 400, requestId));
    }

    res.status(200).json({
        success: true,
        user,
    });
});

// Update User Role (Admin)
exports.updateUserRole = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const { id } = req.params;

    const newUserData = {
        name: req.body.name,
        email: req.body.email,
        role: req.body.role,
    };

    await User.update(newUserData, {
        where: { id }
    });

    logger.info(`[${requestId}] Admin updated user role: ${id}`);

    res.status(200).json({
        success: true,
    });
});

// Delete User (Admin)
exports.deleteUser = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const { id } = req.params;

    const user = await User.findByPk(id);

    if (!user) {
        return next(new ErrorHandler(`User does not exist with Id: ${id}`, 400, requestId));
    }

    if (user.avatar && user.avatar.public_id) {
        await cloudinary.v2.uploader.destroy(user.avatar.public_id);
    }

    await user.destroy();

    logger.info(`[${requestId}] Admin deleted user: ${id}`);

    res.status(200).json({
        success: true,
        message: "User Deleted Successfully",
    });
});