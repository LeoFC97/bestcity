const User = require('../models/userModel');
const asyncErrorHandler = require('../middlewares/helpers/asyncErrorHandler');
const sendToken = require('../utils/sendToken');
const { ErrorHandler } = require('../utils/errorHandler');
const sendEmail = require('../utils/sendEmail');
const crypto = require('crypto');
const cloudinary = require('cloudinary');
const logger = require('../config/logger');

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

    if (!avatar) {
        logger.warn(`[${requestId}] Registration failed: Missing avatar`);
        return next(new ErrorHandler("Please provide an avatar image", 400, requestId));
    }

    try {
        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            logger.warn(`[${requestId}] Registration failed: Email already exists - ${email}`);
            return next(new ErrorHandler("User with this email already exists", 400, requestId));
        }

        logger.info(`[${requestId}] Uploading avatar to Cloudinary`);
        
        const myCloud = await cloudinary.v2.uploader.upload(avatar, {
            folder: "avatars",
            width: 150,
            crop: "scale",
        });

        logger.info(`[${requestId}] Avatar uploaded successfully: ${myCloud.public_id}`);

        logger.info(`[${requestId}] Creating user in database`);
        
        const user = await User.create({
            name, 
            email,
            gender,
            password,
            avatar: {
                public_id: myCloud.public_id,
                url: myCloud.secure_url,
            },
        });

        logger.info(`[${requestId}] User created successfully: ${user._id}`);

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

    const user = await User.findOne({ email}).select("+password");

    if(!user) {
        logger.warn(`[${requestId}] Login failed: User not found - ${email}`);
        return next(new ErrorHandler("Invalid Email or Password", 401, requestId));
    }

    const isPasswordMatched = await user.comparePassword(password);

    if(!isPasswordMatched) {
        logger.warn(`[${requestId}] Login failed: Invalid password - ${email}`);
        return next(new ErrorHandler("Invalid Email or Password", 401, requestId));
    }

    logger.info(`[${requestId}] Login successful for user: ${user._id}`);

    sendToken(user, 200, res);
});

// Logout User
exports.logoutUser = asyncErrorHandler(async (req, res, next) => {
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
    
    const user = await User.findById(req.user.id);

    res.status(200).json({
        success: true,
        user,
    });
});

// Forgot Password
exports.forgotPassword = asyncErrorHandler(async (req, res, next) => {
    
    const user = await User.findOne({email: req.body.email});

    if(!user) {
        return next(new ErrorHandler("User Not Found", 404));
    }

    const resetToken = await user.getResetPasswordToken();

    await user.save({ validateBeforeSave: false });

    // const resetPasswordUrl = `${req.protocol}://${req.get("host")}/password/reset/${resetToken}`;
    const resetPasswordUrl = `https://${req.get("host")}/password/reset/${resetToken}`;

    // const message = `Your password reset token is : \n\n ${resetPasswordUrl}`;

    try {
        await sendEmail({
            email: user.email,
            templateId: process.env.SENDGRID_RESET_TEMPLATEID,
            data: {
                reset_url: resetPasswordUrl
            }
        });

        res.status(200).json({
            success: true,
            message: `Email sent to ${user.email} successfully`,
        });

    } catch (error) {
        user.resetPasswordToken = undefined;
        user.resetPasswordExpire = undefined;

        await user.save({ validateBeforeSave: false });
        return next(new ErrorHandler(error.message, 500))
    }
});

// Reset Password
exports.resetPassword = asyncErrorHandler(async (req, res, next) => {

    // create hash token
    const resetPasswordToken = crypto.createHash("sha256").update(req.params.token).digest("hex");

    const user = await User.findOne({ 
        resetPasswordToken,
        resetPasswordExpire: { $gt: Date.now() }
    });

    if(!user) {
        return next(new ErrorHandler("Invalid reset password token", 404));
    }

    user.password = req.body.password;
    user.resetPasswordToken = undefined;
    user.resetPasswordExpire = undefined;

    await user.save();
    sendToken(user, 200, res);
});

// Update Password
exports.updatePassword = asyncErrorHandler(async (req, res, next) => {

    const user = await User.findById(req.user.id).select("+password");

    const isPasswordMatched = await user.comparePassword(req.body.oldPassword);

    if(!isPasswordMatched) {
        return next(new ErrorHandler("Old Password is Invalid", 400));
    }

    user.password = req.body.newPassword;
    await user.save();
    sendToken(user, 201, res);
});

// Update User Profile
exports.updateProfile = asyncErrorHandler(async (req, res, next) => {

    const newUserData = {
        name: req.body.name,
        email: req.body.email,
    }

    if(req.body.avatar !== "") {
        const user = await User.findById(req.user.id);

        const imageId = user.avatar.public_id;

        await cloudinary.v2.uploader.destroy(imageId);

        const myCloud = await cloudinary.v2.uploader.upload(req.body.avatar, {
            folder: "avatars",
            width: 150,
            crop: "scale",
        });

        newUserData.avatar = {
            public_id: myCloud.public_id,
            url: myCloud.secure_url,
        }
    }

    await User.findByIdAndUpdate(req.user.id, newUserData, {
        new: true,
        runValidators: true,
        useFindAndModify: true,
    });

    res.status(200).json({
        success: true,
    });
});

// ADMIN DASHBOARD

// Get All Users --ADMIN
exports.getAllUsers = asyncErrorHandler(async (req, res, next) => {

    const users = await User.find();

    res.status(200).json({
        success: true,
        users,
    });
});

// Get Single User Details --ADMIN
exports.getSingleUser = asyncErrorHandler(async (req, res, next) => {

    const user = await User.findById(req.params.id);

    if(!user) {
        return next(new ErrorHandler(`User doesn't exist with id: ${req.params.id}`, 404));
    }

    res.status(200).json({
        success: true,
        user,
    });
});

// Update User Role --ADMIN
exports.updateUserRole = asyncErrorHandler(async (req, res, next) => {

    const newUserData = {
        name: req.body.name,
        email: req.body.email,
        gender: req.body.gender,
        role: req.body.role,
    }

    await User.findByIdAndUpdate(req.params.id, newUserData, {
        new: true,
        runValidators: true,
        useFindAndModify: false,
    });

    res.status(200).json({
        success: true,
    });
});

// Delete Role --ADMIN
exports.deleteUser = asyncErrorHandler(async (req, res, next) => {

    const user = await User.findById(req.params.id);

    if(!user) {
        return next(new ErrorHandler(`User doesn't exist with id: ${req.params.id}`, 404));
    }

    await user.remove();

    res.status(200).json({
        success: true
    });
});