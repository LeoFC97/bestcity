const Item = require('../models/ItemSQLite');
const asyncErrorHandler = require('../middlewares/helpers/asyncErrorHandler');
const { ErrorHandler } = require('../utils/errorHandler');
const logger = require('../config/logger');
const { Op } = require('sequelize');

exports.getAllItems = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    
    if (page < 1) {
        return next(new ErrorHandler("Page must be a positive integer (default: 1)", 400, requestId));
    }
    
    if (limit < 1 || limit > 100) {
        return next(new ErrorHandler("Limit must be between 1 and 100 (default: 10)", 400, requestId));
    }
    const offset = (page - 1) * limit;

    const where = {};
    
    if (req.query.category) {
        where.category = { [Op.like]: `%${req.query.category}%` };
    }
    
    if (req.query.name) {
        where.name = { [Op.like]: `%${req.query.name}%` };
    }
    
    if (req.query.inStock !== undefined) {
        if (req.query.inStock === 'true') {
            where.stockQuantity = { [Op.gt]: 0 };
        } else {
            where.stockQuantity = 0;
        }
    }
    
    if (req.query.minStock !== undefined) {
        where.stockQuantity = { 
            ...where.stockQuantity, 
            [Op.gte]: parseInt(req.query.minStock) 
        };
    }

    if (req.query.minPrice || req.query.maxPrice) {
        where.price = {};
        if (req.query.minPrice) {
            where.price[Op.gte] = parseFloat(req.query.minPrice);
        }
        if (req.query.maxPrice) {
            where.price[Op.lte] = parseFloat(req.query.maxPrice);
        }
    }

    try {
        const { count, rows } = await Item.findAndCountAll({
            where,
            limit,
            offset,
            order: [['createdAt', 'DESC']]
        });

        const totalPages = Math.ceil(count / limit);

        logger.info(`[${requestId}] Retrieved ${rows.length} items (page ${page}/${totalPages})`);

        res.status(200).json({
            success: true,
            data: rows,
            pagination: {
                currentPage: page,
                totalPages,
                totalItems: count,
                hasNext: page < totalPages,
                hasPrev: page > 1,
                limit
            }
        });
    } catch (error) {
        logger.error(`[${requestId}] Error retrieving items: ${error.message}`);
        return next(new ErrorHandler("Error retrieving items", 500, requestId));
    }
});

exports.createItem = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const { name, description, price, category, stockQuantity } = req.body;

    logger.info(`[${requestId}] Creating new item: ${name}`);

    try {
        const item = await Item.create({
            name,
            description,
            price,
            category,
            stockQuantity: stockQuantity !== undefined ? stockQuantity : 0
        });

        logger.info(`[${requestId}] Item created successfully: ${item.id}`);

        const itemWithVirtuals = {
            ...item.toJSON(),
            inStock: item.isInStock(),
            stockStatus: item.getStockStatus()
        };

        res.status(201).json({
            success: true,
            message: "Item created successfully",
            data: itemWithVirtuals
        });
    } catch (error) {
        logger.error(`[${requestId}] Error creating item: ${error.message}`);

        if (error.name === 'SequelizeValidationError') {
            const message = error.errors.map(err => err.message).join(', ');
            return next(new ErrorHandler(message, 400, requestId));
        }

        return next(new ErrorHandler("Error creating item", 500, requestId));
    }
});

exports.getItemById = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const { id } = req.params;

    logger.info(`[${requestId}] Retrieving item: ${id}`);

    try {
        const item = await Item.findByPk(id);

        if (!item) {
            logger.warn(`[${requestId}] Item not found: ${id}`);
            return next(new ErrorHandler("Item not found", 404, requestId));
        }

        logger.info(`[${requestId}] Item retrieved successfully: ${id}`);

        const itemWithVirtuals = {
            ...item.toJSON(),
            inStock: item.isInStock(),
            stockStatus: item.getStockStatus()
        };

        res.status(200).json({
            success: true,
            data: itemWithVirtuals
        });
    } catch (error) {
        logger.error(`[${requestId}] Error retrieving item: ${error.message}`);
        return next(new ErrorHandler("Error retrieving item", 500, requestId));
    }
});

exports.updateItem = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const { id } = req.params;
    const { name, description, price, category, stockQuantity } = req.body;

    logger.info(`[${requestId}] Updating item: ${id}`);

    try {
        const item = await Item.findByPk(id);

        if (!item) {
            logger.warn(`[${requestId}] Item not found for update: ${id}`);
            return next(new ErrorHandler("Item not found", 404, requestId));
        }

        const updateData = {};
        if (name !== undefined) updateData.name = name;
        if (description !== undefined) updateData.description = description;
        if (price !== undefined) updateData.price = price;
        if (category !== undefined) updateData.category = category;
        if (stockQuantity !== undefined) updateData.stockQuantity = stockQuantity;

        await item.update(updateData);

        logger.info(`[${requestId}] Item updated successfully: ${id}`);

        const itemWithVirtuals = {
            ...item.toJSON(),
            inStock: item.isInStock(),
            stockStatus: item.getStockStatus()
        };

        res.status(200).json({
            success: true,
            message: "Item updated successfully",
            data: itemWithVirtuals
        });
    } catch (error) {
        logger.error(`[${requestId}] Error updating item: ${error.message}`);

        // Handle Sequelize validation errors
        if (error.name === 'SequelizeValidationError') {
            const message = error.errors.map(err => err.message).join(', ');
            return next(new ErrorHandler(message, 400, requestId));
        }

        return next(new ErrorHandler("Error updating item", 500, requestId));
    }
});

exports.deleteItem = asyncErrorHandler(async (req, res, next) => {
    const requestId = req.requestId;
    const { id } = req.params;

    logger.info(`[${requestId}] Deleting item: ${id}`);

    try {
        const item = await Item.findByPk(id);

        if (!item) {
            logger.warn(`[${requestId}] Item not found for deletion: ${id}`);
            return next(new ErrorHandler("Item not found", 404, requestId));
        }

        await item.destroy();

        logger.info(`[${requestId}] Item deleted successfully: ${id}`);

        res.status(200).json({
            success: true,
            message: "Item deleted successfully"
        });
    } catch (error) {
        logger.error(`[${requestId}] Error deleting item: ${error.message}`);
        return next(new ErrorHandler("Error deleting item", 500, requestId));
    }
});

