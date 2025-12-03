const { sequelize } = require('./config/sqlite');
const logger = require('./config/logger');

const migrateDatabase = async () => {
    try {
        logger.info('Starting database migration...');
        
        // Check if stockQuantity column exists
        const [results] = await sequelize.query(`PRAGMA table_info(items);`);
        const hasStockQuantity = results.some(col => col.name === 'stockQuantity');
        
        if (!hasStockQuantity) {
            logger.info('Adding stockQuantity column...');
            
            // Add the new column
            await sequelize.query(`
                ALTER TABLE items 
                ADD COLUMN stockQuantity INTEGER DEFAULT 0 NOT NULL;
            `);
            
            // Update existing records - set stock based on current inStock field
            await sequelize.query(`
                UPDATE items 
                SET stockQuantity = CASE 
                    WHEN inStock = 1 THEN 10 
                    ELSE 0 
                END;
            `);
            
            logger.info('stockQuantity column added successfully');
        } else {
            logger.info('stockQuantity column already exists');
        }
        
        // Check if we need to remove inStock column
        const hasInStock = results.some(col => col.name === 'inStock');
        if (hasInStock) {
            logger.info('Removing old inStock column...');
            
            // SQLite doesn't support DROP COLUMN directly, so we need to recreate the table
            await sequelize.query(`
                CREATE TABLE items_new (
                    id TEXT PRIMARY KEY,
                    name VARCHAR(255) NOT NULL,
                    description TEXT,
                    price DECIMAL(10,2) NOT NULL,
                    category VARCHAR(255),
                    stockQuantity INTEGER DEFAULT 0 NOT NULL,
                    createdAt DATETIME,
                    updatedAt DATETIME
                );
            `);
            
            // Copy data from old table
            await sequelize.query(`
                INSERT INTO items_new (id, name, description, price, category, stockQuantity, createdAt, updatedAt)
                SELECT id, name, description, price, category, stockQuantity, createdAt, updatedAt
                FROM items;
            `);
            
            // Drop old table and rename new one
            await sequelize.query(`DROP TABLE items;`);
            await sequelize.query(`ALTER TABLE items_new RENAME TO items;`);
            
            // Recreate indexes
            await sequelize.query(`CREATE INDEX idx_items_name ON items(name);`);
            await sequelize.query(`CREATE INDEX idx_items_category ON items(category);`);
            await sequelize.query(`CREATE INDEX idx_items_price ON items(price);`);
            await sequelize.query(`CREATE INDEX idx_items_stockQuantity ON items(stockQuantity);`);
            
            logger.info('inStock column removed and table restructured');
        }
        
        logger.info('Database migration completed successfully');
        process.exit(0);
        
    } catch (error) {
        logger.error('Migration failed:', error);
        process.exit(1);
    }
};

// Run migration
migrateDatabase();