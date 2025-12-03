// Simple validation middleware for items
const validateItem = (req, res, next) => {
    const { name, price } = req.body;
    const errors = [];

    // Validate name - REQUIRED field
    if (!name || typeof name !== 'string' || name.trim().length < 2) {
        errors.push('Name is required and must be at least 2 characters long');
    }

    // Validate price - REQUIRED field
    if (!price || isNaN(price) || parseFloat(price) <= 0) {
        errors.push('Price is required and must be a positive number');
    }

    // Optional: validate category
    if (req.body.category && typeof req.body.category !== 'string') {
        errors.push('Category must be a string');
    }

    // Optional: validate stockQuantity
    if (req.body.stockQuantity !== undefined) {
        const stock = parseInt(req.body.stockQuantity);
        if (isNaN(stock) || stock < 0) {
            errors.push('Stock quantity must be a non-negative integer');
        }
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            error: {
                message: 'Validation failed',
                details: errors,
                requestId: req.requestId,
                timestamp: new Date().toISOString()
            }
        });
    }

    next();
};

const validateItemUpdate = (req, res, next) => {
    const { name, price, category, stockQuantity } = req.body;
    const errors = [];

    // Check if body is empty for PUT requests
    if (Object.keys(req.body).length === 0) {
        errors.push('At least one field (name or price) must be provided for update');
    }

    // For updates, fields are optional but must be valid if provided
    if (name !== undefined) {
        if (typeof name !== 'string' || name.trim().length < 2) {
            errors.push('Name must be at least 2 characters long if provided');
        }
    }

    if (price !== undefined) {
        if (isNaN(price) || parseFloat(price) <= 0) {
            errors.push('Price must be a positive number if provided');
        }
    }

    if (category !== undefined) {
        if (typeof category !== 'string') {
            errors.push('Category must be a string if provided');
        }
    }

    if (stockQuantity !== undefined) {
        const stock = parseInt(stockQuantity);
        if (isNaN(stock) || stock < 0) {
            errors.push('Stock quantity must be a non-negative integer if provided');
        }
    }

    if (errors.length > 0) {
        return res.status(400).json({
            success: false,
            error: {
                message: 'Validation failed',
                details: errors,
                requestId: req.requestId,
                timestamp: new Date().toISOString()
            }
        });
    }

    next();
};

module.exports = {
    validateItem,
    validateItemUpdate
};