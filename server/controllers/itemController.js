const Item = require('../models/Item');
const asyncErrorHandler = require('../middlewares/helpers/asyncErrorHandler');
const ErrorHandler = require('../utils/errorHandler');

// Get All Items with Pagination
// GET /api/items?page=1&limit=10
exports.getAllItems = asyncErrorHandler(async (req, res, next) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  
  const skip = (page - 1) * limit;
  
  if (page < 1 || limit < 1 || limit > 100) {
    return next(new ErrorHandler('Invalid pagination parameters. Page must be >= 1, limit must be 1-100', 400));
  }
  
  const totalItems = await Item.countDocuments();
  const totalPages = Math.ceil(totalItems / limit);
  
  const items = await Item.find()
    .skip(skip)
    .limit(limit)
    .sort({ createdAt: -1 }); 
  
  res.status(200).json({
    success: true,
    data: {
      items,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems,
        itemsPerPage: limit,
        hasNext: page < totalPages,
        hasPrev: page > 1
      }
    }
  });
});

// Create New Item
// POST /api/items
exports.createItem = asyncErrorHandler(async (req, res, next) => {
  const { name, price } = req.body;
  
  // Create new item
  const item = await Item.create({
    name,
    price
  });
  
  res.status(201).json({
    success: true,
    message: 'Item created successfully',
    data: {
      item
    }
  });
});

// Get Single Item by ID
// GET /api/items/:id
exports.getItemById = asyncErrorHandler(async (req, res, next) => {
  const { id } = req.params;
  
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return next(new ErrorHandler('Invalid item ID format', 400));
  }
  
  const item = await Item.findById(id);
  
  if (!item) {
    return next(new ErrorHandler('Item not found', 404));
  }
  
  res.status(200).json({
    success: true,
    data: {
      item
    }
  });
});

// Update Item by ID
// PUT /api/items/:id
exports.updateItem = asyncErrorHandler(async (req, res, next) => {
  const { id } = req.params;
  const { name, price } = req.body;
  
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return next(new ErrorHandler('Invalid item ID format', 400));
  }
  
  if (!name && price === undefined) {
    return next(new ErrorHandler('Please provide at least one field to update (name or price)', 400));
  }
  
  const updateFields = {};
  if (name) updateFields.name = name;
  if (price !== undefined) updateFields.price = price;
  
  const item = await Item.findByIdAndUpdate(
    id,
    updateFields,
    {
      new: true, 
      runValidators: true 
    }
  );
  
  if (!item) {
    return next(new ErrorHandler('Item not found', 404));
  }
  
  res.status(200).json({
    success: true,
    message: 'Item updated successfully',
    data: {
      item
    }
  });
});

// Delete Item by ID
// DELETE /api/items/:id
exports.deleteItem = asyncErrorHandler(async (req, res, next) => {
  const { id } = req.params;
  
  if (!id.match(/^[0-9a-fA-F]{24}$/)) {
    return next(new ErrorHandler('Invalid item ID format', 400));
  }
  
  const item = await Item.findByIdAndDelete(id);
  
  if (!item) {
    return next(new ErrorHandler('Item not found', 404));
  }
  
  res.status(200).json({
    success: true,
    message: 'Item deleted successfully',
    data: {
      deletedItem: item
    }
  });
});

