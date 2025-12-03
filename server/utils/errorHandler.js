const logger = require('../config/logger');

class ErrorHandler extends Error {
    constructor(message, statusCode, requestId = null) {
        super(message);
        this.statusCode = statusCode;
        this.requestId = requestId;
        this.isOperational = true;

        Error.captureStackTrace(this, this.constructor);
    }
}

// Enhanced error handler middleware
const handleError = (err, req, res, next) => {
    const requestId = req.requestId || 'unknown';
    
    // Default error values
    let error = { ...err };
    error.message = err.message;

    // Log the error with full context
    logger.error(`[${requestId}] Error: ${err.message}`, {
        requestId,
        error: err.message,
        stack: err.stack,
        url: req.originalUrl,
        method: req.method,
        ip: req.ip || req.connection.remoteAddress,
        userAgent: req.get('User-Agent'),
        body: req.body,
        params: req.params,
        query: req.query
    });

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        const message = `Resource not found. Invalid: ${err.path}`;
        error = new ErrorHandler(message, 404, requestId);
    }

    // Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        const message = `Duplicate field value: ${field}. Please use another value!`;
        error = new ErrorHandler(message, 400, requestId);
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const message = Object.values(err.errors).map(val => val.message).join(', ');
        error = new ErrorHandler(message, 400, requestId);
    }

    // JWT error
    if (err.name === 'JsonWebTokenError') {
        const message = 'JSON Web Token is invalid. Try again!';
        error = new ErrorHandler(message, 401, requestId);
    }

    // JWT expired error
    if (err.name === 'TokenExpiredError') {
        const message = 'JSON Web Token is expired. Try again!';
        error = new ErrorHandler(message, 401, requestId);
    }

    // Multer file upload error
    if (err.code === 'LIMIT_FILE_SIZE') {
        const message = 'File too large. Maximum size is 5MB';
        error = new ErrorHandler(message, 400, requestId);
    }

    // Database connection error
    if (err.name === 'MongoNetworkError') {
        const message = 'Database connection failed. Please try again later.';
        error = new ErrorHandler(message, 503, requestId);
    }

    // Return structured error response
    const errorResponse = {
        success: false,
        error: {
            message: error.message || 'Internal Server Error',
            requestId: requestId,
            timestamp: new Date().toISOString()
        }
    };

    // Include stack trace in development
    if (process.env.NODE_ENV === 'development') {
        errorResponse.error.stack = error.stack;
    }

    res.status(error.statusCode || 500).json(errorResponse);
};

module.exports = { ErrorHandler, handleError };