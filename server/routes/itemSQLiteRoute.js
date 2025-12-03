const express = require('express');
const { 
  getAllItems, 
  createItem, 
  getItemById, 
  updateItem, 
  deleteItem, 
  getItemsStats 
} = require('../controllers/itemSQLiteController');

const router = express.Router();

// Health check for SQLite items
router.route('/health').get((req, res) => {
    res.status(200).json({
        success: true,
        message: "SQLite Items routes are healthy! 🗃️",
        database: "SQLite",
        timestamp: new Date().toISOString(),
        endpoints: {
            items: "GET /api/sqlite/items",
            create: "POST /api/sqlite/items",
            getById: "GET /api/sqlite/items/:id",
            update: "PUT /api/sqlite/items/:id",
            delete: "DELETE /api/sqlite/items/:id",
            stats: "GET /api/sqlite/items/stats"
        }
    });
});

// GET /api/sqlite/items/stats - Get items statistics (must be before /:id route)
router.route('/stats').get(getItemsStats);

// GET /api/sqlite/items - Get all items with pagination
// POST /api/sqlite/items - Create new item
router.route('/')
  .get(getAllItems)
  .post(createItem);

// GET /api/sqlite/items/:id - Get item by ID
// PUT /api/sqlite/items/:id - Update item
// DELETE /api/sqlite/items/:id - Delete item
router.route('/:id')
  .get(getItemById)
  .put(updateItem)
  .delete(deleteItem);

module.exports = router;