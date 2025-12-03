const logger = require('../../config/logger');

module.exports = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch((err) => {
        // Add request ID to error for tracking
        if (req.requestId) {
            err.requestId = req.requestId;
        }
        
        // Log async errors
        logger.error(`[${req.requestId || 'unknown'}] Async Error in ${req.originalUrl}:`, {
            requestId: req.requestId,
            error: err.message,
            stack: err.stack,
            url: req.originalUrl,
            method: req.method
        });
        
        next(err);
    });
};