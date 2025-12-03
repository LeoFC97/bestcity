// Load environment variables first
if (process.env.NODE_ENV !== 'production') {
    require('dotenv').config({ path: '.env' });
}

const app = require('./app');
const { connectDatabase } = require('./config/sqlite');
const cloudinary = require('cloudinary');
const logger = require('./config/logger');
const PORT = process.env.PORT || 4000;

process.on('uncaughtException', (err) => {
    console.log(`Error: ${err.message}`);
    process.exit(1);
});

// SQLite database connection
connectDatabase().then(() => {
    logger.info('SQLite database initialized successfully');
}).catch((error) => {
    logger.error('Failed to initialize SQLite database:', error);
    process.exit(1);
});

cloudinary.config({
    cloud_name: process.env.CLOUDINARY_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

const server = app.listen(PORT, () => {
    console.log(`Server running on port: ${PORT}`);
    logger.info(`BestCity API Server started on port ${PORT}`);
    logger.info('Database: SQLite (primary)');
    logger.info('API endpoints available at /api/v1/* and /api/items/*');
});

process.on('unhandledRejection', (err) => {
    console.log(`Error: ${err.message}`);
    server.close(() => {
        process.exit(1);
    });
});
